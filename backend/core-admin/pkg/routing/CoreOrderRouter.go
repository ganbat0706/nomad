package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreOrderRouter registers the order routes. Orders are placed in the
// shop, so there is no create here.
func CoreOrderRouter(app *fiber.App) {
	r := app.Group("/core/order", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("order.list"), service.GetCoreOrderList)
	r.Get("/:id", util.CheckPermissionFromToken("order.list"), service.GetCoreOrderById)
	r.Put("/:id/status", util.CheckPermissionFromToken("order.update"), service.UpdateCoreOrderStatus)
	r.Delete("/:id", util.CheckPermissionFromToken("order.delete"), service.CancelCoreOrder)
}
