package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreModuleLogRouter registers the audit trail. It is read-only.
func CoreModuleLogRouter(app *fiber.App) {
	r := app.Group("/core/module/log", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("moduleLog.list"), service.GetCoreModuleLogList)
}
