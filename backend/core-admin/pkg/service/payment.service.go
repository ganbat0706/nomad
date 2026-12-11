package service

import (
	paymentService "nomad-core/core-common/pkg/service/payment"

	"github.com/gofiber/fiber/v2"
)

// GetCorePaymentList godoc
// @Summary      Төлбөрийн жагсаалт
// @Tags         Payment
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/payment/list [post]
func GetCorePaymentList(c *fiber.Ctx) error {
	return paymentService.GetCorePaymentList(c)
}

// GetCorePaymentById godoc
// @Summary      Төлбөрийн дэлгэрэнгүй
// @Tags         Payment
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Төлбөрийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/payment/{id} [get]
func GetCorePaymentById(c *fiber.Ctx) error {
	return paymentService.GetCorePaymentById(c)
}

// ConfirmCorePayment godoc
// @Summary      Төлбөр гараар баталгаажуулах
// @Description  Дансаар шилжүүлсэн/бэлэн төлбөр. Төлбөр paid, захиалга confirmed болж, барьсан үлдэгдэл бодит хасалт болно
// @Tags         Payment
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                           true   "Төлбөрийн ID"
// @Param        body  body  structz.CorePaymentConfirmInput  false  "Тэмдэглэл"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/payment/{id}/confirm [post]
func ConfirmCorePayment(c *fiber.Ctx) error {
	return paymentService.ConfirmCorePayment(c)
}
