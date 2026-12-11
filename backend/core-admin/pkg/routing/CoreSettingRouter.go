package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreSettingRouter registers the shop setting routes. A setting is
// written by its key, so there is no create route.
func CoreSettingRouter(app *fiber.App) {
	r := app.Group("/core/setting", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("setting.list"), service.GetCoreSettingList)
	r.Put("/:key", util.CheckPermissionFromToken("setting.update"), service.UpsertCoreSetting)
}
