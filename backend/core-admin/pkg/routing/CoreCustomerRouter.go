package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreCustomerRouter registers the customer routes. A customer is never
// deleted; they are disabled instead, through the update.
func CoreCustomerRouter(app *fiber.App) {
	r := app.Group("/core/customer", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("customer.list"), service.GetCoreCustomerList)
	r.Get("/:id", util.CheckPermissionFromToken("customer.list"), service.GetCoreCustomerById)
	r.Put("/:id", util.CheckPermissionFromToken("customer.update"), service.UpdateCoreCustomer)
}
