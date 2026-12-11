package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreAuthRouter registers the routes.
func CoreAuthRouter(app *fiber.App) {
	r := app.Group("/core/auth")
	// Нэвтрэх нь зориуд нээлттэй: token авах цорын ганц зам.
	r.Post("/login", service.Login)
	r.Get("/me", util.SecureAuth(), service.Me)
	r.Put("/password", util.SecureAuth(), service.ChangePassword)
}
