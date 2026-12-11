package service

import (
	couponService "nomad-core/core-common/pkg/service/coupon"

	"github.com/gofiber/fiber/v2"
)

// GetCoreCouponList godoc
// @Summary      Хөнгөлөлтийн жагсаалт
// @Tags         Coupon
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/coupon/list [post]
func GetCoreCouponList(c *fiber.Ctx) error {
	return couponService.GetCoreCouponList(c)
}

// GetCoreCouponById godoc
// @Summary      Хөнгөлөлт дэлгэрэнгүй
// @Tags         Coupon
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хөнгөлөлтийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/coupon/{id} [get]
func GetCoreCouponById(c *fiber.Ctx) error {
	return couponService.GetCoreCouponById(c)
}

// CreateCoreCoupon godoc
// @Summary      Хөнгөлөлт нэмэх
// @Tags         Coupon
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreCouponCreateInput  true  "Хөнгөлөлт"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/coupon [post]
func CreateCoreCoupon(c *fiber.Ctx) error {
	return couponService.CreateCoreCoupon(c)
}

// UpdateCoreCoupon godoc
// @Summary      Хөнгөлөлт засах
// @Tags         Coupon
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                         true  "Хөнгөлөлтийн ID"
// @Param        body  body  structz.CoreCouponUpdateInput  true  "Хөнгөлөлт"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/coupon/{id} [put]
func UpdateCoreCoupon(c *fiber.Ctx) error {
	return couponService.UpdateCoreCoupon(c)
}

// DeleteCoreCoupon godoc
// @Summary      Хөнгөлөлт устгах (ашигласан бол идэвхгүй болгоно)
// @Tags         Coupon
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хөнгөлөлтийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/coupon/{id} [delete]
func DeleteCoreCoupon(c *fiber.Ctx) error {
	return couponService.DeleteCoreCoupon(c)
}
