package service

import (
	productService "nomad-core/core-common/pkg/service/product"

	"github.com/gofiber/fiber/v2"
)

// GetCoreProductList godoc
// @Summary      Барааны жагсаалт (хувилбаргүй)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/list [post]
func GetCoreProductList(c *fiber.Ctx) error {
	return productService.GetCoreProductList(c)
}

// GetCoreProductById godoc
// @Summary      Бараа дэлгэрэнгүй (орчуулга, зураг, сонголт, хувилбар)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Барааны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/{id} [get]
func GetCoreProductById(c *fiber.Ctx) error {
	return productService.GetCoreProductById(c)
}

// CreateCoreProduct godoc
// @Summary      Бараа нэмэх (орчуулга, зураг, сонголттой нь)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreProductCreateInput  true  "Бараа"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product [post]
func CreateCoreProduct(c *fiber.Ctx) error {
	return productService.CreateCoreProduct(c)
}

// UpdateCoreProduct godoc
// @Summary      Бараа засах (орчуулга, зураг, сонголттой нь)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                          true  "Барааны ID"
// @Param        body  body  structz.CoreProductUpdateInput  true  "Бараа"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/{id} [put]
func UpdateCoreProduct(c *fiber.Ctx) error {
	return productService.UpdateCoreProduct(c)
}

// DeleteCoreProduct godoc
// @Summary      Бараа устгах (захиалгад ороогүй үед)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Барааны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/{id} [delete]
func DeleteCoreProduct(c *fiber.Ctx) error {
	return productService.DeleteCoreProduct(c)
}
