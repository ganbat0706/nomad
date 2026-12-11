package service

import (
	reviewService "nomad-core/core-common/pkg/service/review"

	"github.com/gofiber/fiber/v2"
)

// GetCoreReviewList godoc
// @Summary      Сэтгэгдлийн жагсаалт
// @Tags         Review
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/review/list [post]
func GetCoreReviewList(c *fiber.Ctx) error {
	return reviewService.GetCoreReviewList(c)
}

// GetCoreReviewById godoc
// @Summary      Сэтгэгдэл дэлгэрэнгүй
// @Tags         Review
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Сэтгэгдлийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/review/{id} [get]
func GetCoreReviewById(c *fiber.Ctx) error {
	return reviewService.GetCoreReviewById(c)
}

// UpdateCoreReviewStatus godoc
// @Summary      Сэтгэгдлийн төлөв солих (pending|approved|rejected)
// @Tags         Review
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                         true  "Сэтгэгдлийн ID"
// @Param        body  body  structz.CoreReviewStatusInput  true  "Төлөв"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/review/{id}/status [put]
func UpdateCoreReviewStatus(c *fiber.Ctx) error {
	return reviewService.UpdateCoreReviewStatus(c)
}

// DeleteCoreReview godoc
// @Summary      Сэтгэгдэл устгах
// @Tags         Review
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Сэтгэгдлийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/review/{id} [delete]
func DeleteCoreReview(c *fiber.Ctx) error {
	return reviewService.DeleteCoreReview(c)
}
