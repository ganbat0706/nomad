package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreReviewRouter registers the product review routes. A review is
// written in the shop, so the admin has no create route.
func CoreReviewRouter(app *fiber.App) {
	r := app.Group("/core/review", util.SecureAuth())
	r.Post("/list", util.CheckPermissionFromToken("review.list"), service.GetCoreReviewList)
	r.Put("/:id/status", util.CheckPermissionFromToken("review.update"), service.UpdateCoreReviewStatus)
	r.Get("/:id", util.CheckPermissionFromToken("review.list"), service.GetCoreReviewById)
	r.Delete("/:id", util.CheckPermissionFromToken("review.delete"), service.DeleteCoreReview)
}
