// Package content keeps what the storefront shows but does not sell: the
// banners on the home page and the static CMS pages with their
// translations.
package content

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

// GetCoreBannerList answers POST /core/banner/list.
func GetCoreBannerList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreBanner
	base := util.ApplyListFilters(database.DB.Model(&models.CoreBanner{}), input, &models.CoreBanner{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "placement, sort_order", &models.CoreBanner{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreBannerById answers GET /core/banner/{id}.
func GetCoreBannerById(c *fiber.Ctx) error {
	var item models.CoreBanner
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreBanner answers POST /core/banner.
func CreateCoreBanner(c *fiber.Ctx) error {
	input := new(structz.CoreBannerCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	placement := strings.TrimSpace(input.Placement)
	imageUrl := strings.TrimSpace(input.ImageUrl)
	if placement == "" {
		return util.DoErrorResponse(c, false, "Баннерын байрлал (placement) заавал бөглөнө")
	}
	if imageUrl == "" {
		return util.DoErrorResponse(c, false, "Баннерын зураг заавал бөглөнө")
	}
	if input.StartsAt != nil && input.EndsAt != nil && !input.StartsAt.Before(*input.EndsAt) {
		return util.DoErrorResponse(c, false, "Эхлэх хугацаа дуусах хугацаанаас өмнө байх ёстой")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreBanner{
		Id: uuid.NewString(), Placement: placement, Title: strings.TrimSpace(input.Title),
		Subtitle: strings.TrimSpace(input.Subtitle), ImageUrl: imageUrl,
		LinkUrl: strings.TrimSpace(input.LinkUrl), SortOrder: input.SortOrder,
		IsHidden: input.IsHidden, StartsAt: input.StartsAt, EndsAt: input.EndsAt,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	if err := database.DB.Create(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	util.WriteModuleLog(c, "banner", util.ModuleLogActionCreate, item.Id, item.Title, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreBanner answers PUT /core/banner/{id}.
func UpdateCoreBanner(c *fiber.Ctx) error {
	input := new(structz.CoreBannerUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreBanner
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	placement := strings.TrimSpace(input.Placement)
	imageUrl := strings.TrimSpace(input.ImageUrl)
	if placement == "" {
		return util.DoErrorResponse(c, false, "Баннерын байрлал (placement) заавал бөглөнө")
	}
	if imageUrl == "" {
		return util.DoErrorResponse(c, false, "Баннерын зураг заавал бөглөнө")
	}
	if input.StartsAt != nil && input.EndsAt != nil && !input.StartsAt.Before(*input.EndsAt) {
		return util.DoErrorResponse(c, false, "Эхлэх хугацаа дуусах хугацаанаас өмнө байх ёстой")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Placement, item.ImageUrl = placement, imageUrl
	item.Title, item.Subtitle = strings.TrimSpace(input.Title), strings.TrimSpace(input.Subtitle)
	item.LinkUrl, item.SortOrder = strings.TrimSpace(input.LinkUrl), input.SortOrder
	item.IsHidden, item.StartsAt, item.EndsAt = input.IsHidden, input.StartsAt, input.EndsAt
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Save(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "banner", util.ModuleLogActionUpdate, item.Id, item.Title, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreBanner answers DELETE /core/banner/{id} (a soft delete).
func DeleteCoreBanner(c *fiber.Ctx) error {
	var item models.CoreBanner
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
	util.WriteModuleLog(c, "banner", util.ModuleLogActionDelete, item.Id, item.Title, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}
