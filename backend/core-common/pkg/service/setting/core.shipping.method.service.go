package setting

import (
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// GetCoreShippingMethodList answers POST /core/shipping/method/list.
func GetCoreShippingMethodList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreShippingMethod
	base := util.ApplyListFilters(database.DB.Model(&models.CoreShippingMethod{}), input, &models.CoreShippingMethod{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "sort_order, name", &models.CoreShippingMethod{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreShippingMethodById answers GET /core/shipping/method/{id}.
func GetCoreShippingMethodById(c *fiber.Ctx) error {
	var item models.CoreShippingMethod
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreShippingMethod answers POST /core/shipping/method.
func CreateCoreShippingMethod(c *fiber.Ctx) error {
	input := new(structz.CoreShippingMethodCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	code := strings.ToLower(strings.TrimSpace(input.Code))
	name := strings.TrimSpace(input.Name)
	if msg := checkShippingMethod(code, name, input.Price, input.FreeAbove, input.EstimatedDays); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreShippingMethod
	if res := database.DB.Where("code = ?", code).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм кодтой хүргэлтийн арга бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreShippingMethod{
		Id: uuid.NewString(), Code: code, Name: name,
		Description: strings.TrimSpace(input.Description), Price: input.Price,
		FreeAbove: input.FreeAbove, EstimatedDays: input.EstimatedDays,
		Zones: input.Zones, SortOrder: input.SortOrder, IsDisabled: input.IsDisabled,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	if err := database.DB.Create(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	util.WriteModuleLog(c, "shippingMethod", util.ModuleLogActionCreate, item.Id, item.Name, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreShippingMethod answers PUT /core/shipping/method/{id}.
func UpdateCoreShippingMethod(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreShippingMethodUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreShippingMethod
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	code := strings.ToLower(strings.TrimSpace(input.Code))
	name := strings.TrimSpace(input.Name)
	if msg := checkShippingMethod(code, name, input.Price, input.FreeAbove, input.EstimatedDays); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreShippingMethod
	if res := database.DB.Where("code = ? AND id <> ?", code, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм кодтой хүргэлтийн арга бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Code, item.Name = code, name
	item.Description, item.Price = strings.TrimSpace(input.Description), input.Price
	item.FreeAbove, item.EstimatedDays = input.FreeAbove, input.EstimatedDays
	item.Zones, item.SortOrder, item.IsDisabled = input.Zones, input.SortOrder, input.IsDisabled
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Save(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "shippingMethod", util.ModuleLogActionUpdate, item.Id, item.Name, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreShippingMethod answers DELETE /core/shipping/method/{id}. An
// order keeps the method's code, not a link to it, so a soft delete here
// leaves the orders that used it readable.
func DeleteCoreShippingMethod(c *fiber.Ctx) error {
	var item models.CoreShippingMethod
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	if uid != "" {
		database.DB.Model(&item).UpdateColumn("deleted_user_id", uid)
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "shippingMethod", util.ModuleLogActionDelete, item.Id, item.Name, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// checkShippingMethod returns the Mongolian reason the delivery option is
// not acceptable, or "" when it is.
func checkShippingMethod(code, name string, price, freeAbove int64, estimatedDays int) string {
	switch {
	case code == "":
		return "Хүргэлтийн аргын код заавал бөглөнө"
	case name == "":
		return "Хүргэлтийн аргын нэр заавал бөглөнө"
	case price < 0:
		return "Хүргэлтийн үнэ сөрөг байж болохгүй"
	case freeAbove < 0:
		return "Үнэгүй болох дүн сөрөг байж болохгүй"
	case estimatedDays < 0:
		return "Хүргэх хоног сөрөг байж болохгүй"
	}
	return ""
}
