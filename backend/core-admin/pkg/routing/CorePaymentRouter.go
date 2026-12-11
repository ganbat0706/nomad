package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CorePaymentRouter registers the payment routes.
func CorePaymentRouter(app *fiber.App) {
	r := app.Group("/core/payment", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("payment.list"), service.GetCorePaymentList)
	r.Get("/:id", util.CheckPermissionFromToken("payment.list"), service.GetCorePaymentById)
	r.Post("/:id/confirm", util.CheckPermissionFromToken("payment.update"), service.ConfirmCorePayment)
}
