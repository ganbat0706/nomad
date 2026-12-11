// Package coupon keeps the discount codes: the list the admin sees and
// the create, update and delete behind it. A coupon that has already been
// used is never deleted — it is switched off instead, so the orders that
// carry its code still make sense.
package coupon

import (
	"slices"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// couponTypes are the kinds of discount a coupon can give.
var couponTypes = []string{"percent", "fixed", "free_shipping"}

// GetCoreCouponList answers POST /core/coupon/list.
func GetCoreCouponList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreCoupon
	base := util.ApplyListFilters(database.DB.Model(&models.CoreCoupon{}), input, &models.CoreCoupon{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "code", &models.CoreCoupon{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreCouponById answers GET /core/coupon/{id}.
func GetCoreCouponById(c *fiber.Ctx) error {
	var item models.CoreCoupon
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreCoupon answers POST /core/coupon.
func CreateCoreCoupon(c *fiber.Ctx) error {
	input := new(structz.CoreCouponCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	code := strings.ToUpper(strings.TrimSpace(input.Code))
	kind := strings.TrimSpace(input.Type)
	if msg := checkCoupon(code, kind, input.Value, input.UsageLimit, 0); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	if input.StartsAt != nil && input.EndsAt != nil && !input.StartsAt.Before(*input.EndsAt) {
		return util.DoErrorResponse(c, false, "Эхлэх хугацаа дуусах хугацаанаас өмнө байх ёстой")
	}
	var dup models.CoreCoupon
	if res := database.DB.Where("code = ?", code).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм кодтой хөнгөлөлт бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreCoupon{
		Id: uuid.NewString(), Code: code, Type: kind, Value: input.Value,
		MinSubtotal: input.MinSubtotal, StartsAt: input.StartsAt, EndsAt: input.EndsAt,
		UsageLimit: input.UsageLimit, IsDisabled: input.IsDisabled,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	if err := database.DB.Create(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	util.WriteModuleLog(c, "coupon", util.ModuleLogActionCreate, item.Id, item.Code, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreCoupon answers PUT /core/coupon/{id}. UsedCount belongs to the
// shop, so it is never taken from the body.
func UpdateCoreCoupon(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreCouponUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreCoupon
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	code := strings.ToUpper(strings.TrimSpace(input.Code))
	kind := strings.TrimSpace(input.Type)
	if msg := checkCoupon(code, kind, input.Value, input.UsageLimit, item.UsedCount); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	if input.StartsAt != nil && input.EndsAt != nil && !input.StartsAt.Before(*input.EndsAt) {
		return util.DoErrorResponse(c, false, "Эхлэх хугацаа дуусах хугацаанаас өмнө байх ёстой")
	}
	var dup models.CoreCoupon
	if res := database.DB.Where("code = ? AND id <> ?", code, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм кодтой хөнгөлөлт бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Code, item.Type, item.Value = code, kind, input.Value
	item.MinSubtotal, item.StartsAt, item.EndsAt = input.MinSubtotal, input.StartsAt, input.EndsAt
	item.UsageLimit, item.IsDisabled = input.UsageLimit, input.IsDisabled
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Save(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "coupon", util.ModuleLogActionUpdate, item.Id, item.Code, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreCoupon answers DELETE /core/coupon/{id}. A coupon a shopper
// has already used stays in the database and is only switched off, so the
// orders that carry its code keep their discount.
func DeleteCoreCoupon(c *fiber.Ctx) error {
	var item models.CoreCoupon
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	var used int64
	if err := database.DB.Model(&models.CoreCouponRedemption{}).Where("coupon_id = ?", item.Id).Count(&used).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	var uid string
	_ = util.UserIdFromToken(c, &uid)

	if used > 0 || item.UsedCount > 0 {
		if item.IsDisabled {
			return util.DoErrorResponse(c, false, "Ашигласан хөнгөлөлтийг устгах боломжгүй — аль хэдийн идэвхгүй байна")
		}
		item.IsDisabled = true
		if uid != "" {
			item.UpdatedUserId = &uid
		}
		if err := database.DB.Save(&item).Error; err != nil {
			return util.DoErrorResponse(c, false, constant.MessageUpdateError)
		}
		util.WriteModuleLog(c, "coupon", util.ModuleLogActionUpdate, item.Id, item.Code, old, item)
		return util.DoSuccessResponse(c, true, "Ашигласан хөнгөлөлтийг устгахгүй — идэвхгүй болголоо", item, 1)
	}

	if uid != "" {
		database.DB.Model(&item).UpdateColumn("deleted_user_id", uid)
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "coupon", util.ModuleLogActionDelete, item.Id, item.Code, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// checkCoupon returns the Mongolian reason the coupon is not acceptable,
// or "" when it is. usedCount is what the coupon has already been used
// for: a limit below it would switch the coupon off by accident.
func checkCoupon(code, kind string, value int64, usageLimit, usedCount int) string {
	switch {
	case code == "":
		return "Хөнгөлөлтийн код заавал бөглөнө"
	case !slices.Contains(couponTypes, kind):
		return "Хөнгөлөлтийн төрөл percent, fixed, free_shipping-ийн аль нэг байна"
	case kind == "percent" && (value < 0 || value > 100):
		return "Хувь хөнгөлөлт 0-100 хооронд байна"
	case kind != "percent" && value < 0:
		return "Хөнгөлөлтийн дүн сөрөг байж болохгүй"
	case usageLimit < 0:
		return "Ашиглах хязгаар сөрөг байж болохгүй"
	case usageLimit > 0 && usageLimit < usedCount:
		return "Ашиглах хязгаар нь аль хэдийн ашигласан тооноос бага байж болохгүй"
	}
	return ""
}
