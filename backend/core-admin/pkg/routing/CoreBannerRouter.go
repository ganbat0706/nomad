package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreBannerRouter registers the storefront banner routes.
func CoreBannerRouter(app *fiber.App) {
	r := app.Group("/core/banner", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("banner.create"), service.CreateCoreBanner)
	r.Post("/list", util.CheckPermissionFromToken("banner.list"), service.GetCoreBannerList)
	r.Get("/:id", util.CheckPermissionFromToken("banner.list"), service.GetCoreBannerById)
	r.Put("/:id", util.CheckPermissionFromToken("banner.update"), service.UpdateCoreBanner)
	r.Delete("/:id", util.CheckPermissionFromToken("banner.delete"), service.DeleteCoreBanner)
}
