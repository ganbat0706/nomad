// Package order is the admin side of a placed order: reading it, moving
// its status along the allowed path, and cancelling it (which gives the
// stock the order holds back). Orders are placed in the shop, never here.
package order

import (
	"errors"
	"strings"
	"time"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/i18n"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/service/inventory"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Order statuses (core_order.status).
const (
	StatusPending   = "pending"
	StatusConfirmed = "confirmed"
	StatusPacked    = "packed"
	StatusShipped   = "shipped"
	StatusDelivered = "delivered"
	StatusCancelled = "cancelled"
	StatusRefunded  = "refunded"
)

// Payment statuses (core_order.payment_status).
const (
	PaymentStatusUnpaid   = "unpaid"
	PaymentStatusPending  = "pending"
	PaymentStatusPaid     = "paid"
	PaymentStatusFailed   = "failed"
	PaymentStatusRefunded = "refunded"
)

// allowedTransitions is the only path an order may take:
// pending → confirmed → packed → shipped → delivered, cancelled from any
// stage that is still open, and refunded after delivery.
var allowedTransitions = map[string][]string{
	StatusPending:   {StatusConfirmed, StatusCancelled},
	StatusConfirmed: {StatusPacked, StatusCancelled},
	StatusPacked:    {StatusShipped, StatusCancelled},
	StatusShipped:   {StatusDelivered, StatusCancelled},
	StatusDelivered: {StatusRefunded},
	StatusCancelled: {},
	StatusRefunded:  {},
}

var (
	ErrOrderChanged  = i18n.T("Someone else changed this order. Please reload it", "其他用户已修改此订单，请重新加载")
	ErrAlreadyClosed = i18n.T("This order is closed and can no longer be cancelled", "此订单已结束，无法取消")
)

// CanTransition says whether an order may move from one status to another.
func CanTransition(from, to string) bool {
	for _, s := range allowedTransitions[from] {
		if s == to {
			return true
		}
	}
	return false
}

// GetCoreOrderList lists orders with their customer and lines. Status,
// payment status, date and customer are filtered through the ListRequest.
func GetCoreOrderList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreOrder
	base := util.ApplyListFilters(database.DB.Model(&models.CoreOrder{}), input, &models.CoreOrder{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreOrder{})
	q = util.ApplyListPagination(q, input)
	if err := q.Preload("Customer").Preload("Items").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreOrderById returns one order with everything hanging off it.
func GetCoreOrderById(c *fiber.Ctx) error {
	var item models.CoreOrder
	if err := database.DB.
		Preload("Customer").
		Preload("Items").
		Preload("Items.Variant").
		Preload("StatusHistory", func(db *gorm.DB) *gorm.DB { return db.Order("created_at") }).
		Preload("Payments", func(db *gorm.DB) *gorm.DB { return db.Order("created_at") }).
		Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// UpdateCoreOrderStatus moves an order to the next status and writes the
// change into core_order_status_history. Moving to cancelled goes through
// the same path as CancelCoreOrder, so the held stock is given back.
func UpdateCoreOrderStatus(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreOrderStatusUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	to := strings.ToLower(strings.TrimSpace(input.Status))
	note := strings.TrimSpace(input.Note)
	if to == "" {
		return util.DoErrorResponse(c, false, i18n.T("status is required", "status 为必填项"))
	}

	var item models.CoreOrder
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item
	if !CanTransition(item.Status, to) {
		return util.DoErrorResponse(c, false, i18n.Tf(
			"An order cannot move from %s to %s", "订单不能从 %s 变更为 %s", item.Status, to))
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	userId := userIdPtr(uid)
	actor := ActorFromCtx(c)

	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if to == StatusCancelled {
			return cancelInTx(tx, &old, actor, note, userId)
		}
		upd := map[string]any{"status": to}
		if to == StatusConfirmed && old.ConfirmedAt == nil {
			now := time.Now()
			upd["confirmed_at"] = now
		}
		if userId != nil {
			upd["updated_user_id"] = *userId
		}
		// The old status rides along in the WHERE, so two staff members
		// moving the same order at once cannot both win.
		res := tx.Model(&models.CoreOrder{}).Where("id = ? AND status = ?", old.Id, old.Status).Updates(upd)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return ErrOrderChanged
		}
		return WriteStatusHistory(tx, old.Id, old.Status, to, actor, note, userId)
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
	util.WriteModuleLog(c, "order", util.ModuleLogActionUpdate, item.Id, item.OrderNumber, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// CancelCoreOrder cancels an order and releases the stock it holds. Stock
// of an order that was already paid for is gone from the shelf, so there
// is nothing to release there.
func CancelCoreOrder(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreOrderCancelInput)
	_ = c.BodyParser(input) // the note is optional

	var item models.CoreOrder
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item
	if !CanTransition(item.Status, StatusCancelled) {
		return util.DoErrorResponse(c, false, ErrAlreadyClosed)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	userId := userIdPtr(uid)
	actor := ActorFromCtx(c)
	note := strings.TrimSpace(input.Note)

	err := database.DB.Transaction(func(tx *gorm.DB) error {
		return cancelInTx(tx, &old, actor, note, userId)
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
	util.WriteModuleLog(c, "order", util.ModuleLogActionDelete, item.Id, item.OrderNumber, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// cancelInTx releases the stock an unpaid order holds, sets the order to
// cancelled and writes the status history row.
func cancelInTx(tx *gorm.DB, item *models.CoreOrder, actor, note string, userId *string) error {
	if item.PaymentStatus != PaymentStatusPaid {
		if err := ReleaseOrderStock(tx, item); err != nil {
			return err
		}
	}
	upd := map[string]any{"status": StatusCancelled, "cancelled_at": time.Now()}
	if userId != nil {
		upd["updated_user_id"] = *userId
	}
	res := tx.Model(&models.CoreOrder{}).Where("id = ? AND status = ?", item.Id, item.Status).Updates(upd)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return ErrOrderChanged
	}
	return WriteStatusHistory(tx, item.Id, item.Status, StatusCancelled, actor, note, userId)
}

// ReleaseOrderStock gives back the hold every line of the order has in the
// default warehouse.
func ReleaseOrderStock(tx *gorm.DB, item *models.CoreOrder) error {
	return walkOrderStock(tx, item, inventory.ReleaseStock)
}

// CommitOrderStock turns the hold of every line into a sale; it runs once
// the order is paid for.
func CommitOrderStock(tx *gorm.DB, item *models.CoreOrder) error {
	return walkOrderStock(tx, item, inventory.CommitStock)
}

// walkOrderStock runs move over every line of the order that still points
// at a variant. The warehouse is the default one, which is where the shop
// held the stock.
func walkOrderStock(tx *gorm.DB, item *models.CoreOrder,
	move func(tx *gorm.DB, variantId, warehouseId string, qty int, referenceId ...string) error) error {
	var items []models.CoreOrderItem
	if err := tx.Where("order_id = ?", item.Id).Find(&items).Error; err != nil {
		return err
	}
	var warehouseId string
	for _, line := range items {
		if line.VariantId == nil || line.Quantity <= 0 {
			continue
		}
		if warehouseId == "" {
			id, err := inventory.DefaultWarehouseId(tx)
			if err != nil {
				return err
			}
			warehouseId = id
		}
		if err := move(tx, *line.VariantId, warehouseId, line.Quantity, item.Id); err != nil {
			return err
		}
	}
	return nil
}

// WriteStatusHistory records one status change of an order.
func WriteStatusHistory(tx *gorm.DB, orderId, from, to, actor, note string, userId *string) error {
	return tx.Create(&models.CoreOrderStatusHistory{
		Id: uuid.NewString(), OrderId: orderId, FromStatus: from, ToStatus: to,
		Actor: actor, Note: note, CreatedUserId: userId,
	}).Error
}

// ActorFromCtx is who the request is acting as, for the status history.
func ActorFromCtx(c *fiber.Ctx) string {
	if claims := util.ClaimFromCtx(c); claims != nil {
		if claims.Email != "" {
			return claims.Email
		}
		if claims.Username != "" {
			return claims.Username
		}
	}
	return "staff"
}

func userIdPtr(uid string) *string {
	if uid == "" {
		return nil
	}
	return &uid
}
