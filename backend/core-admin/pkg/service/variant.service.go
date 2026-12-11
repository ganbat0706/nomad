package service

import (
	productService "nomad-core/core-common/pkg/service/product"

	"github.com/gofiber/fiber/v2"
)

// GetCoreProductVariantList godoc
// @Summary      Барааны хувилбарын жагсаалт (productId-аар шүүнэ)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/variant/list [post]
func GetCoreProductVariantList(c *fiber.Ctx) error {
	return productService.GetCoreProductVariantList(c)
}

// CreateCoreProductVariant godoc
// @Summary      Хувилбар нэмэх
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreProductVariantCreateInput  true  "Хувилбар"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/variant [post]
func CreateCoreProductVariant(c *fiber.Ctx) error {
	return productService.CreateCoreProductVariant(c)
}

// GenerateCoreProductVariants godoc
// @Summary      Хувилбаруудыг багцаар үүсгэх (сонголтын бүх хослолоор)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreProductVariantGenerateInput  true  "Бараа ба анхдагч үнэ"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/variant/generate [post]
func GenerateCoreProductVariants(c *fiber.Ctx) error {
	return productService.GenerateCoreProductVariants(c)
}

// UpdateCoreProductVariant godoc
// @Summary      Хувилбар засах
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                                 true  "Хувилбарын ID"
// @Param        body  body  structz.CoreProductVariantUpdateInput  true  "Хувилбар"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/variant/{id} [put]
func UpdateCoreProductVariant(c *fiber.Ctx) error {
	return productService.UpdateCoreProductVariant(c)
}

// DeleteCoreProductVariant godoc
// @Summary      Хувилбар устгах (захиалгад ороогүй үед)
// @Tags         Product
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хувилбарын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/product/variant/{id} [delete]
func DeleteCoreProductVariant(c *fiber.Ctx) error {
	return productService.DeleteCoreProductVariant(c)
}
