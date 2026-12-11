package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreCategoryRouter registers the category routes.
func CoreCategoryRouter(app *fiber.App) {
	r := app.Group("/core/category", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("category.list"), service.GetCoreCategoryList)
	r.Post("/", util.CheckPermissionFromToken("category.create"), service.CreateCoreCategory)
	r.Get("/:id", util.CheckPermissionFromToken("category.list"), service.GetCoreCategoryById)
	r.Put("/:id", util.CheckPermissionFromToken("category.update"), service.UpdateCoreCategory)
	r.Delete("/:id", util.CheckPermissionFromToken("category.delete"), service.DeleteCoreCategory)
}
