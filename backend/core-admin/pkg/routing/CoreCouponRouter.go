package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreCouponRouter registers the discount code routes.
func CoreCouponRouter(app *fiber.App) {
	r := app.Group("/core/coupon", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("coupon.create"), service.CreateCoreCoupon)
	r.Post("/list", util.CheckPermissionFromToken("coupon.list"), service.GetCoreCouponList)
	r.Get("/:id", util.CheckPermissionFromToken("coupon.list"), service.GetCoreCouponById)
	r.Put("/:id", util.CheckPermissionFromToken("coupon.update"), service.UpdateCoreCoupon)
	r.Delete("/:id", util.CheckPermissionFromToken("coupon.delete"), service.DeleteCoreCoupon)
}
