package service

import (
	categoryService "nomad-core/core-common/pkg/service/category"

	"github.com/gofiber/fiber/v2"
)

// GetCoreCategoryList godoc
// @Summary      Ангиллын жагсаалт
// @Tags         Category
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/category/list [post]
func GetCoreCategoryList(c *fiber.Ctx) error {
	return categoryService.GetCoreCategoryList(c)
}

// GetCoreCategoryById godoc
// @Summary      Ангилал дэлгэрэнгүй (орчуулга, эцэг, дэд ангилал)
// @Tags         Category
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Ангиллын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/category/{id} [get]
func GetCoreCategoryById(c *fiber.Ctx) error {
	return categoryService.GetCoreCategoryById(c)
}

// CreateCoreCategory godoc
// @Summary      Ангилал нэмэх
// @Tags         Category
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreCategoryCreateInput  true  "Ангилал"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/category [post]
func CreateCoreCategory(c *fiber.Ctx) error {
	return categoryService.CreateCoreCategory(c)
}

// UpdateCoreCategory godoc
// @Summary      Ангилал засах
// @Tags         Category
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                           true  "Ангиллын ID"
// @Param        body  body  structz.CoreCategoryUpdateInput  true  "Ангилал"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/category/{id} [put]
func UpdateCoreCategory(c *fiber.Ctx) error {
	return categoryService.UpdateCoreCategory(c)
}

// DeleteCoreCategory godoc
// @Summary      Ангилал устгах (бараа, дэд ангилалгүй үед)
// @Tags         Category
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Ангиллын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/category/{id} [delete]
func DeleteCoreCategory(c *fiber.Ctx) error {
	return categoryService.DeleteCoreCategory(c)
}
