// Package payment is the admin side of the money: reading payment
// attempts and confirming by hand the ones no provider can confirm for us
// — a bank transfer that landed, or cash taken at delivery.
package payment

import (
	"errors"
	"strings"
	"time"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/i18n"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/service/order"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// Payment providers (core_payment.provider).
const (
	ProviderQPay         = "qpay"
	ProviderBankTransfer = "bank_transfer"
	ProviderCOD          = "cod"
)

// Payment statuses (core_payment.status).
const (
	StatusPending  = "pending"
	StatusPaid     = "paid"
	StatusFailed   = "failed"
	StatusRefunded = "refunded"
)

var (
	ErrAlreadyPaid     = i18n.T("This payment is already confirmed", "此付款已确认")
	ErrNotConfirmable  = i18n.T("Only a payment that is waiting can be confirmed", "只有待确认的付款才能确认")
	ErrQPayManual      = i18n.T("A QPay payment is confirmed by the provider, not by hand", "QPay 付款由渠道确认，不能手动确认")
	ErrOrderNotFound   = i18n.T("The order of this payment was not found", "未找到此付款对应的订单")
	ErrOrderClosed     = i18n.T("The order is cancelled or refunded, so its payment cannot be confirmed", "订单已取消或已退款，无法确认付款")
	ErrPaymentChanged  = i18n.T("Someone else changed this payment. Please reload it", "其他用户已修改此付款，请重新加载")
	MessageAlreadyPaid = i18n.T("This payment was already confirmed", "此付款此前已确认")
)

// GetCorePaymentList lists payment attempts.
func GetCorePaymentList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CorePayment
	base := util.ApplyListFilters(database.DB.Model(&models.CorePayment{}), input, &models.CorePayment{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CorePayment{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCorePaymentById returns one payment attempt.
func GetCorePaymentById(c *fiber.Ctx) error {
	var item models.CorePayment
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// ConfirmCorePayment marks a bank transfer or a cash payment as received.
// In one transaction it sets the payment to paid, sets the order to paid
// and confirmed, and turns the stock the order holds into a sale. A
// payment that is already paid is answered as a success without being
// processed again, so clicking twice changes nothing.
func ConfirmCorePayment(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CorePaymentConfirmInput)
	_ = c.BodyParser(input) // the note is optional

	var item models.CorePayment
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	if item.Status == StatusPaid {
		return util.DoSuccessResponse(c, true, MessageAlreadyPaid, item, 1)
	}
	if item.Status != StatusPending {
		return util.DoErrorResponse(c, false, ErrNotConfirmable)
	}
	if item.Provider == ProviderQPay {
		return util.DoErrorResponse(c, false, ErrQPayManual)
	}
	old := item

	var ord models.CoreOrder
	if err := database.DB.Where("id = ?", item.OrderId).First(&ord).Error; err != nil {
		return util.DoErrorResponse(c, false, ErrOrderNotFound)
	}
	if ord.Status == order.StatusCancelled || ord.Status == order.StatusRefunded {
		return util.DoErrorResponse(c, false, ErrOrderClosed)
	}
	oldOrder := ord

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	var userId *string
	if uid != "" {
		userId = &uid
	}
	actor := order.ActorFromCtx(c)
	note := strings.TrimSpace(input.Note)

	err := database.DB.Transaction(func(tx *gorm.DB) error {
		now := time.Now()
		// The old status rides along in the WHERE: if another request
		// confirmed this payment first, this one does nothing.
		payUpd := map[string]any{"status": StatusPaid, "paid_at": now}
		if userId != nil {
			payUpd["updated_user_id"] = *userId
		}
		res := tx.Model(&models.CorePayment{}).
			Where("id = ? AND status = ?", old.Id, old.Status).Updates(payUpd)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return ErrPaymentChanged
		}

		// The stock the order holds becomes a sale — once, because the
		// order's payment status guards it.
		if oldOrder.PaymentStatus != order.PaymentStatusPaid {
			if err := order.CommitOrderStock(tx, &oldOrder); err != nil {
				return err
			}
		}

		ordUpd := map[string]any{"payment_status": order.PaymentStatusPaid}
		toStatus := ""
		if oldOrder.Status == order.StatusPending {
			toStatus = order.StatusConfirmed
			ordUpd["status"] = toStatus
			if oldOrder.ConfirmedAt == nil {
				ordUpd["confirmed_at"] = now
			}
		}
		if userId != nil {
			ordUpd["updated_user_id"] = *userId
		}
		res = tx.Model(&models.CoreOrder{}).
			Where("id = ? AND payment_status = ?", oldOrder.Id, oldOrder.PaymentStatus).Updates(ordUpd)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return order.ErrOrderChanged
		}
		if toStatus == "" {
			return nil
		}
		return order.WriteStatusHistory(tx, oldOrder.Id, oldOrder.Status, toStatus, actor, note, userId)
	})
	if err != nil {
		var text i18n.Text
		if errors.As(err, &text) {
			return util.DoErrorResponse(c, false, text)
		}
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}

	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	_ = database.DB.Where("id = ?", oldOrder.Id).First(&ord).Error
	util.WriteModuleLog(c, "payment", util.ModuleLogActionUpdate, item.Id, item.ProviderInvoiceId, old, item)
	util.WriteModuleLog(c, "order", util.ModuleLogActionUpdate, ord.Id, ord.OrderNumber, oldOrder, ord)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}
