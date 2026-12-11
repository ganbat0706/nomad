package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreShippingMethodRouter registers the delivery option routes. The seed
// grants shippingMethod.list and shippingMethod.update, so creating and
// deleting a method take the update right.
func CoreShippingMethodRouter(app *fiber.App) {
	r := app.Group("/core/shipping/method", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("shippingMethod.update"), service.CreateCoreShippingMethod)
	r.Post("/list", util.CheckPermissionFromToken("shippingMethod.list"), service.GetCoreShippingMethodList)
	r.Get("/:id", util.CheckPermissionFromToken("shippingMethod.list"), service.GetCoreShippingMethodById)
	r.Put("/:id", util.CheckPermissionFromToken("shippingMethod.update"), service.UpdateCoreShippingMethod)
	r.Delete("/:id", util.CheckPermissionFromToken("shippingMethod.update"), service.DeleteCoreShippingMethod)
}
