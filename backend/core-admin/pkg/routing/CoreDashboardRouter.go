package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreDashboardRouter registers the admin's first screen.
func CoreDashboardRouter(app *fiber.App) {
	r := app.Group("/core/dashboard", util.SecureAuth())
	r.Get("/", util.CheckPermissionFromToken("dashboard.list"), service.GetCoreDashboard)
}
