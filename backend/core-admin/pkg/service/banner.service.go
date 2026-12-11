package service

import (
	contentService "nomad-core/core-common/pkg/service/content"

	"github.com/gofiber/fiber/v2"
)

// GetCoreBannerList godoc
// @Summary      Баннерын жагсаалт
// @Tags         Banner
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/banner/list [post]
func GetCoreBannerList(c *fiber.Ctx) error {
	return contentService.GetCoreBannerList(c)
}

// GetCoreBannerById godoc
// @Summary      Баннер дэлгэрэнгүй
// @Tags         Banner
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Баннерын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/banner/{id} [get]
func GetCoreBannerById(c *fiber.Ctx) error {
	return contentService.GetCoreBannerById(c)
}

// CreateCoreBanner godoc
// @Summary      Баннер нэмэх
// @Tags         Banner
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreBannerCreateInput  true  "Баннер"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/banner [post]
func CreateCoreBanner(c *fiber.Ctx) error {
	return contentService.CreateCoreBanner(c)
}

// UpdateCoreBanner godoc
// @Summary      Баннер засах
// @Tags         Banner
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                         true  "Баннерын ID"
// @Param        body  body  structz.CoreBannerUpdateInput  true  "Баннер"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/banner/{id} [put]
func UpdateCoreBanner(c *fiber.Ctx) error {
	return contentService.UpdateCoreBanner(c)
}

// DeleteCoreBanner godoc
// @Summary      Баннер устгах
// @Tags         Banner
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Баннерын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/banner/{id} [delete]
func DeleteCoreBanner(c *fiber.Ctx) error {
	return contentService.DeleteCoreBanner(c)
}
