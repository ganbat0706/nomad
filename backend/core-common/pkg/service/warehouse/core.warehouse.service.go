// Package warehouse is the list of places stock is kept. One of them is
// the default: the warehouse the shop sells from, which is why it cannot
// be deleted.
package warehouse

import (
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

var (
	ErrCodeNameRequired = i18n.T("Code and name are required", "代码和名称为必填项")
	ErrDefaultWarehouse = i18n.T("The default warehouse cannot be deleted", "默认仓库不能删除")
	ErrHasInventory     = i18n.T("This warehouse holds stock, so it cannot be deleted", "此仓库仍有库存，无法删除")
)

// GetCoreWarehouseList lists warehouses.
func GetCoreWarehouseList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreWarehouse
	base := util.ApplyListFilters(database.DB.Model(&models.CoreWarehouse{}), input, &models.CoreWarehouse{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "code", &models.CoreWarehouse{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreWarehouseById returns one warehouse.
func GetCoreWarehouseById(c *fiber.Ctx) error {
	var item models.CoreWarehouse
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreWarehouse adds a warehouse; the code is unique.
func CreateCoreWarehouse(c *fiber.Ctx) error {
	input := new(structz.CoreWarehouseCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	code := strings.ToUpper(strings.TrimSpace(input.Code))
	name := strings.TrimSpace(input.Name)
	if code == "" || name == "" {
		return util.DoErrorResponse(c, false, ErrCodeNameRequired)
	}
	var dup models.CoreWarehouse
	if res := database.DB.Where("code = ?", code).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, constant.MessageConflict)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreWarehouse{
		Id: uuid.NewString(), Code: code, Name: name,
		Address: strings.TrimSpace(input.Address), IsDefault: input.IsDefault,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&item).Error; err != nil {
			return err
		}
		return clearOtherDefaults(tx, item.Id, item.IsDefault)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	util.WriteModuleLog(c, "warehouse", util.ModuleLogActionCreate, item.Id, item.Name, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreWarehouse changes a warehouse.
func UpdateCoreWarehouse(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreWarehouseUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreWarehouse
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	code := strings.ToUpper(strings.TrimSpace(input.Code))
	name := strings.TrimSpace(input.Name)
	if code == "" || name == "" {
		return util.DoErrorResponse(c, false, ErrCodeNameRequired)
	}
	var dup models.CoreWarehouse
	if res := database.DB.Where("code = ? AND id <> ?", code, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, constant.MessageConflict)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Code, item.Name = code, name
	item.Address = strings.TrimSpace(input.Address)
	item.IsDefault = input.IsDefault
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Save(&item).Error; err != nil {
			return err
		}
		return clearOtherDefaults(tx, item.Id, item.IsDefault)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "warehouse", util.ModuleLogActionUpdate, item.Id, item.Name, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreWarehouse removes a warehouse that is neither the default one
// nor holding stock.
func DeleteCoreWarehouse(c *fiber.Ctx) error {
	var item models.CoreWarehouse
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	if item.IsDefault {
		return util.DoErrorResponse(c, false, ErrDefaultWarehouse)
	}
	var count int64
	if err := database.DB.Model(&models.CoreInventory{}).
		Where("warehouse_id = ?", item.Id).Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	if count > 0 {
		return util.DoErrorResponse(c, false, ErrHasInventory)
	}
	if err := database.DB.Delete(&item).Error; err != nil { // soft delete
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "warehouse", util.ModuleLogActionDelete, item.Id, item.Name, item, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// clearOtherDefaults keeps the default warehouse single.
func clearOtherDefaults(tx *gorm.DB, id string, isDefault bool) error {
	if !isDefault {
		return nil
	}
	return tx.Model(&models.CoreWarehouse{}).
		Where("id <> ? AND is_default = true", id).Update("is_default", false).Error
}
