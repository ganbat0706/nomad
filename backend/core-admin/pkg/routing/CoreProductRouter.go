package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreProductRouter registers the product routes and the variant routes
// under them; a variant is edited from the product screen, so it goes by
// the product.* permissions.
func CoreProductRouter(app *fiber.App) {
	r := app.Group("/core/product", util.SecureAuth())
	// Тогтмол замууд /:id-ээс ӨМНӨ.
	r.Post("/list", util.CheckPermissionFromToken("product.list"), service.GetCoreProductList)
	r.Post("/variant/list", util.CheckPermissionFromToken("product.list"), service.GetCoreProductVariantList)
	r.Post("/variant/generate", util.CheckPermissionFromToken("product.create"), service.GenerateCoreProductVariants)
	r.Post("/variant", util.CheckPermissionFromToken("product.create"), service.CreateCoreProductVariant)
	r.Put("/variant/:id", util.CheckPermissionFromToken("product.update"), service.UpdateCoreProductVariant)
	r.Delete("/variant/:id", util.CheckPermissionFromToken("product.delete"), service.DeleteCoreProductVariant)
	r.Post("/", util.CheckPermissionFromToken("product.create"), service.CreateCoreProduct)
	r.Get("/:id", util.CheckPermissionFromToken("product.list"), service.GetCoreProductById)
	r.Put("/:id", util.CheckPermissionFromToken("product.update"), service.UpdateCoreProduct)
	r.Delete("/:id", util.CheckPermissionFromToken("product.delete"), service.DeleteCoreProduct)
}
