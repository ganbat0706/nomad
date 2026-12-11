package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreCmsPageRouter registers the static page routes.
func CoreCmsPageRouter(app *fiber.App) {
	r := app.Group("/core/cms/page", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("cmsPage.create"), service.CreateCoreCmsPage)
	r.Post("/list", util.CheckPermissionFromToken("cmsPage.list"), service.GetCoreCmsPageList)
	r.Get("/:id", util.CheckPermissionFromToken("cmsPage.list"), service.GetCoreCmsPageById)
	r.Put("/:id", util.CheckPermissionFromToken("cmsPage.update"), service.UpdateCoreCmsPage)
	r.Delete("/:id", util.CheckPermissionFromToken("cmsPage.delete"), service.DeleteCoreCmsPage)
}
