package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreUserRouter registers the staff routes.
func CoreUserRouter(app *fiber.App) {
	r := app.Group("/core/user", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("user.create"), service.CreateCoreUser)
	r.Post("/list", util.CheckPermissionFromToken("user.list"), service.GetCoreUserList)
	r.Get("/:id", util.CheckPermissionFromToken("user.list"), service.GetCoreUserById)
	r.Put("/:id", util.CheckPermissionFromToken("user.update"), service.UpdateCoreUser)
	r.Delete("/:id", util.CheckPermissionFromToken("user.delete"), service.DeleteCoreUser)
}
