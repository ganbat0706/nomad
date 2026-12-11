// Package review is the admin side of the product reviews shoppers
// write: reading them and deciding whether they appear in the shop. A
// review is never written here — only a shopper writes one.
package review

import (
	"slices"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// reviewStatuses are the states a review can be in; only "approved" is
// shown in the shop.
var reviewStatuses = []string{"pending", "approved", "rejected"}

// GetCoreReviewList answers POST /core/review/list with the product and
// the shopper of every review, which is what the moderation screen shows.
func GetCoreReviewList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreReview
	base := util.ApplyListFilters(database.DB.Model(&models.CoreReview{}), input, &models.CoreReview{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreReview{})
	q = util.ApplyListPagination(q, input)
	if err := q.Preload("Product").Preload("Customer").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreReviewById answers GET /core/review/{id}.
func GetCoreReviewById(c *fiber.Ctx) error {
	var item models.CoreReview
	if err := database.DB.Preload("Product").Preload("Customer").
		Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// UpdateCoreReviewStatus answers PUT /core/review/{id}/status. The status
// is the only thing the admin changes: the shopper's own words stay as
// they were written.
func UpdateCoreReviewStatus(c *fiber.Ctx) error {
	input := new(structz.CoreReviewStatusInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	status := strings.TrimSpace(input.Status)
	if !slices.Contains(reviewStatuses, status) {
		return util.DoErrorResponse(c, false, "Төлөв pending, approved, rejected-ийн аль нэг байна")
	}
	var item models.CoreReview
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Status = status
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Save(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "review", util.ModuleLogActionUpdate, item.Id, item.AuthorName, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreReview answers DELETE /core/review/{id} (a soft delete, so the
// review can be recovered).
func DeleteCoreReview(c *fiber.Ctx) error {
	var item models.CoreReview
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
	util.WriteModuleLog(c, "review", util.ModuleLogActionDelete, item.Id, item.AuthorName, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}
