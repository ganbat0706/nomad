package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreRoleRouter registers the role routes and, with them, the list of
// permissions the role screen offers. The seed grants role.list,
// role.update and role.delete, so creating a role takes the update right.
func CoreRoleRouter(app *fiber.App) {
	r := app.Group("/core/role", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("role.update"), service.CreateCoreRole)
	r.Post("/list", util.CheckPermissionFromToken("role.list"), service.GetCoreRoleList)
	r.Get("/:id", util.CheckPermissionFromToken("role.list"), service.GetCoreRoleById)
	r.Put("/:id", util.CheckPermissionFromToken("role.update"), service.UpdateCoreRole)
	r.Delete("/:id", util.CheckPermissionFromToken("role.delete"), service.DeleteCoreRole)

	p := app.Group("/core/permission", util.SecureAuth())
	p.Post("/list", util.CheckPermissionFromToken("role.list"), service.GetCorePermissionList)
}
