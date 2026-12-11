// Package customer is the admin side of a shopper's account. A customer
// is never deleted — their orders must keep making sense — so an account
// that has to go away is disabled instead.
package customer

import (
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// GetCoreCustomerList lists customers with their saved addresses.
func GetCoreCustomerList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreCustomer
	base := util.ApplyListFilters(database.DB.Model(&models.CoreCustomer{}), input, &models.CoreCustomer{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreCustomer{})
	q = util.ApplyListPagination(q, input)
	if err := q.Preload("Addresses").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreCustomerById returns one customer with their addresses.
func GetCoreCustomerById(c *fiber.Ctx) error {
	var item models.CoreCustomer
	if err := database.DB.Preload("Addresses").
		Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// UpdateCoreCustomer changes the name, the phone number or whether the
// account is disabled. A field left out of the body is left as it is.
// Staff cannot change a customer's e-mail or password here.
func UpdateCoreCustomer(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreCustomerUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreCustomer
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	if input.Name != nil {
		item.Name = strings.TrimSpace(*input.Name)
	}
	if input.Phone != nil {
		item.Phone = strings.TrimSpace(*input.Phone)
	}
	if input.IsDisabled != nil {
		item.IsDisabled = *input.IsDisabled
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Model(&models.CoreCustomer{}).Where("id = ?", id).
		Updates(map[string]any{
			"name":            item.Name,
			"phone":           item.Phone,
			"is_disabled":     item.IsDisabled,
			"updated_user_id": item.UpdatedUserId,
		}).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	if err := database.DB.Preload("Addresses").Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	util.WriteModuleLog(c, "customer", util.ModuleLogActionUpdate, item.Id, item.Email, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}
