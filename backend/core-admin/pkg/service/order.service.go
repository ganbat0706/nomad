package service

import (
	orderService "nomad-core/core-common/pkg/service/order"

	"github.com/gofiber/fiber/v2"
)

// GetCoreOrderList godoc
// @Summary      Захиалгын жагсаалт
// @Description  Төлөв, төлбөрийн төлөв, огноо, хэрэглэгчээр filter-дэнэ
// @Tags         Order
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/order/list [post]
func GetCoreOrderList(c *fiber.Ctx) error {
	return orderService.GetCoreOrderList(c)
}

// GetCoreOrderById godoc
// @Summary      Захиалгын дэлгэрэнгүй
// @Description  Мөрүүд, төлөвийн түүх, төлбөр, хэрэглэгчийн хамт
// @Tags         Order
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Захиалгын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/order/{id} [get]
func GetCoreOrderById(c *fiber.Ctx) error {
	return orderService.GetCoreOrderById(c)
}

// UpdateCoreOrderStatus godoc
// @Summary      Захиалгын төлөв солих
// @Description  pending→confirmed→packed→shipped→delivered, нээлттэй үе шатнаас cancelled, delivered→refunded
// @Tags         Order
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                              true  "Захиалгын ID"
// @Param        body  body  structz.CoreOrderStatusUpdateInput  true  "Шинэ төлөв ба тэмдэглэл"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/order/{id}/status [put]
func UpdateCoreOrderStatus(c *fiber.Ctx) error {
	return orderService.UpdateCoreOrderStatus(c)
}

// CancelCoreOrder godoc
// @Summary      Захиалга цуцлах
// @Description  Төлөөгүй захиалгын барьсан үлдэгдлийг суллана
// @Tags         Order
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                        true   "Захиалгын ID"
// @Param        body  body  structz.CoreOrderCancelInput  false  "Тэмдэглэл"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/order/{id} [delete]
func CancelCoreOrder(c *fiber.Ctx) error {
	return orderService.CancelCoreOrder(c)
}
