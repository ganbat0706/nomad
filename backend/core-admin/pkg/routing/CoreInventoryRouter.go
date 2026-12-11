package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreInventoryRouter registers the stock routes.
func CoreInventoryRouter(app *fiber.App) {
	r := app.Group("/core/inventory", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("inventory.list"), service.GetCoreInventoryList)
	r.Post("/adjust", util.CheckPermissionFromToken("inventory.update"), service.AdjustCoreInventory)
}
