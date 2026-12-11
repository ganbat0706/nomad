// Package inventory keeps stock: what is on the shelf (quantity), what
// unpaid orders hold (reserved_quantity) and the movement behind every
// change. ReserveStock, ReleaseStock and CommitStock take a *gorm.DB, so
// the shop API can call them inside its own checkout transaction.
package inventory

import (
	"errors"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/i18n"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Movement reasons (core_inventory_movement.reason).
const (
	ReasonPurchase = "purchase"
	ReasonAdjust   = "adjust"
	ReasonReserve  = "reserve"
	ReasonRelease  = "release"
	ReasonSale     = "sale"
	ReasonReturn   = "return"
	ReasonCancel   = "cancel"
)

// adjustReasons are the reasons staff may pick on a manual adjustment;
// reserve, release and sale are written by the stock flow itself.
var adjustReasons = []string{ReasonPurchase, ReasonAdjust, ReasonReturn, ReasonCancel}

// Errors of the stock functions. They are i18n.Text, so a service can hand
// one straight to util.DoErrorResponse.
var (
	ErrInvalidQuantity    = i18n.T("Quantity must be greater than zero", "数量必须大于零")
	ErrNoInventoryRow     = i18n.T("This variant has no stock record in that warehouse", "该仓库没有此款式的库存记录")
	ErrNotEnoughAvailable = i18n.T("Not enough stock available", "可用库存不足")
	ErrNotEnoughReserved  = i18n.T("The stock held is less than the quantity asked for", "预留库存少于所需数量")
	ErrNoDefaultWarehouse = i18n.T("No default warehouse is set", "未设置默认仓库")
	ErrVariantNotFound    = i18n.T("Variant not found", "未找到款式")
	ErrWarehouseNotFound  = i18n.T("Warehouse not found", "未找到仓库")
	ErrNegativeStock      = i18n.T("Stock cannot go below zero", "库存不能小于零")
	ErrZeroDelta          = i18n.T("The change cannot be zero", "变动数量不能为零")
	ErrUnknownReason      = i18n.T("Reason must be purchase, adjust, return or cancel", "原因必须为 purchase、adjust、return 或 cancel")
)

// DefaultWarehouseId returns the warehouse the shop sells from.
func DefaultWarehouseId(tx *gorm.DB) (string, error) {
	var ids []string
	if err := tx.Model(&models.CoreWarehouse{}).Where("is_default = true").
		Order("created_at").Limit(1).Pluck("id", &ids).Error; err != nil {
		return "", err
	}
	if len(ids) == 0 {
		return "", ErrNoDefaultWarehouse
	}
	return ids[0], nil
}

// ReserveStock holds qty of a variant for an unpaid order: available stock
// (quantity - reserved_quantity) must cover it and only reserved_quantity
// moves. The UPDATE carries the check, so two checkouts racing for the last
// item cannot both win. referenceId is the order the hold belongs to.
func ReserveStock(tx *gorm.DB, variantId, warehouseId string, qty int, referenceId ...string) error {
	if qty <= 0 {
		return ErrInvalidQuantity
	}
	res := tx.Model(&models.CoreInventory{}).
		Where("variant_id = ? AND warehouse_id = ? AND quantity - reserved_quantity >= ?", variantId, warehouseId, qty).
		Update("reserved_quantity", gorm.Expr("reserved_quantity + ?", qty))
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return stockError(tx, variantId, warehouseId, ErrNotEnoughAvailable)
	}
	return addMovement(tx, &models.CoreInventoryMovement{
		VariantId: variantId, WarehouseId: warehouseId, ReservedDelta: qty,
		Reason: ReasonReserve, ReferenceId: refOf(referenceId),
	})
}

// ReleaseStock gives a hold back (a cancelled or expired order): only
// reserved_quantity moves, and never below zero.
func ReleaseStock(tx *gorm.DB, variantId, warehouseId string, qty int, referenceId ...string) error {
	if qty <= 0 {
		return ErrInvalidQuantity
	}
	res := tx.Model(&models.CoreInventory{}).
		Where("variant_id = ? AND warehouse_id = ? AND reserved_quantity >= ?", variantId, warehouseId, qty).
		Update("reserved_quantity", gorm.Expr("reserved_quantity - ?", qty))
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return stockError(tx, variantId, warehouseId, ErrNotEnoughReserved)
	}
	return addMovement(tx, &models.CoreInventoryMovement{
		VariantId: variantId, WarehouseId: warehouseId, ReservedDelta: -qty,
		Reason: ReasonRelease, ReferenceId: refOf(referenceId),
	})
}

// CommitStock turns a hold into a sale once the money is in: quantity and
// reserved_quantity both go down by qty.
func CommitStock(tx *gorm.DB, variantId, warehouseId string, qty int, referenceId ...string) error {
	if qty <= 0 {
		return ErrInvalidQuantity
	}
	res := tx.Model(&models.CoreInventory{}).
		Where("variant_id = ? AND warehouse_id = ? AND reserved_quantity >= ? AND quantity >= ?", variantId, warehouseId, qty, qty).
		Updates(map[string]any{
			"reserved_quantity": gorm.Expr("reserved_quantity - ?", qty),
			"quantity":          gorm.Expr("quantity - ?", qty),
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return stockError(tx, variantId, warehouseId, ErrNotEnoughReserved)
	}
	return addMovement(tx, &models.CoreInventoryMovement{
		VariantId: variantId, WarehouseId: warehouseId, Delta: -qty, ReservedDelta: -qty,
		Reason: ReasonSale, ReferenceId: refOf(referenceId),
	})
}

// stockError says whether the conditional UPDATE found no row at all or
// found one that could not cover the quantity.
func stockError(tx *gorm.DB, variantId, warehouseId string, short i18n.Text) error {
	var count int64
	if err := tx.Model(&models.CoreInventory{}).
		Where("variant_id = ? AND warehouse_id = ?", variantId, warehouseId).Count(&count).Error; err != nil {
		return err
	}
	if count == 0 {
		return ErrNoInventoryRow
	}
	return short
}

func addMovement(tx *gorm.DB, m *models.CoreInventoryMovement) error {
	m.Id = uuid.NewString()
	return tx.Create(m).Error
}

func refOf(referenceId []string) *string {
	if len(referenceId) == 0 || strings.TrimSpace(referenceId[0]) == "" {
		return nil
	}
	ref := strings.TrimSpace(referenceId[0])
	return &ref
}

// GetCoreInventoryList lists stock with its variant, product and warehouse.
func GetCoreInventoryList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreInventory
	base := util.ApplyListFilters(database.DB.Model(&models.CoreInventory{}), input, &models.CoreInventory{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreInventory{})
	q = util.ApplyListPagination(q, input)
	if err := q.Preload("Variant.Product").Preload("Warehouse").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	for i := range list {
		list[i].AvailableQuantity = list[i].Quantity - list[i].ReservedQuantity
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// AdjustCoreInventory moves the stock of one variant in one warehouse by
// hand (goods received, a count, a write-off) and writes the movement
// behind it. Stock may not go below zero.
func AdjustCoreInventory(c *fiber.Ctx) error {
	input := new(structz.CoreInventoryAdjustInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	variantId := strings.TrimSpace(input.VariantId)
	warehouseId := strings.TrimSpace(input.WarehouseId)
	if variantId == "" || warehouseId == "" {
		return util.DoErrorResponse(c, false, i18n.T("variantId and warehouseId are required", "variantId 和 warehouseId 为必填项"))
	}
	if input.Delta == 0 {
		return util.DoErrorResponse(c, false, ErrZeroDelta)
	}
	reason := strings.ToLower(strings.TrimSpace(input.Reason))
	if reason == "" {
		reason = ReasonAdjust
	}
	if !contains(adjustReasons, reason) {
		return util.DoErrorResponse(c, false, ErrUnknownReason)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	var userId *string
	if uid != "" {
		userId = &uid
	}

	var item models.CoreInventory
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		var n int64
		if err := tx.Model(&models.CoreProductVariant{}).Where("id = ?", variantId).Count(&n).Error; err != nil {
			return err
		}
		if n == 0 {
			return ErrVariantNotFound
		}
		if err := tx.Model(&models.CoreWarehouse{}).Where("id = ?", warehouseId).Count(&n).Error; err != nil {
			return err
		}
		if n == 0 {
			return ErrWarehouseNotFound
		}

		// The check rides along in the UPDATE, so two adjustments at once
		// cannot push the stock below zero between read and write.
		upd := map[string]any{"quantity": gorm.Expr("quantity + ?", input.Delta)}
		if userId != nil {
			upd["updated_user_id"] = *userId
		}
		res := tx.Model(&models.CoreInventory{}).
			Where("variant_id = ? AND warehouse_id = ? AND quantity + ? >= 0", variantId, warehouseId, input.Delta).
			Updates(upd)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			var count int64
			if err := tx.Model(&models.CoreInventory{}).
				Where("variant_id = ? AND warehouse_id = ?", variantId, warehouseId).Count(&count).Error; err != nil {
				return err
			}
			if count > 0 {
				return ErrNegativeStock
			}
			if input.Delta < 0 {
				return ErrNoInventoryRow
			}
			row := models.CoreInventory{Id: uuid.NewString(), VariantId: variantId,
				WarehouseId: warehouseId, Quantity: input.Delta, CreatedUserId: userId}
			if err := tx.Create(&row).Error; err != nil {
				return err
			}
		}
		if err := addMovement(tx, &models.CoreInventoryMovement{
			VariantId: variantId, WarehouseId: warehouseId, Delta: input.Delta,
			Reason: reason, Note: strings.TrimSpace(input.Note), CreatedUserId: userId,
		}); err != nil {
			return err
		}
		return tx.Where("variant_id = ? AND warehouse_id = ?", variantId, warehouseId).First(&item).Error
	})
	if err != nil {
		var text i18n.Text
		if errors.As(err, &text) {
			return util.DoErrorResponse(c, false, text)
		}
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}

	if err := database.DB.Preload("Variant").Preload("Warehouse").
		Where("id = ?", item.Id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	item.AvailableQuantity = item.Quantity - item.ReservedQuantity
	name := item.VariantId
	if item.Variant != nil && item.Variant.Sku != "" {
		name = item.Variant.Sku
	}
	util.WriteModuleLog(c, "inventory", util.ModuleLogActionUpdate, item.Id, name, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

func contains(list []string, v string) bool {
	for _, x := range list {
		if x == v {
			return true
		}
	}
	return false
}
