package service

import (
	customerService "nomad-core/core-common/pkg/service/customer"

	"github.com/gofiber/fiber/v2"
)

// GetCoreCustomerList godoc
// @Summary      Хэрэглэгчийн жагсаалт
// @Tags         Customer
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/customer/list [post]
func GetCoreCustomerList(c *fiber.Ctx) error {
	return customerService.GetCoreCustomerList(c)
}

// GetCoreCustomerById godoc
// @Summary      Хэрэглэгчийн дэлгэрэнгүй
// @Tags         Customer
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хэрэглэгчийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/customer/{id} [get]
func GetCoreCustomerById(c *fiber.Ctx) error {
	return customerService.GetCoreCustomerById(c)
}

// UpdateCoreCustomer godoc
// @Summary      Хэрэглэгч засах
// @Description  Нэр, утас, идэвхгүй болгох. Нууц үг, и-мэйлийг админаас солихгүй
// @Tags         Customer
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                           true  "Хэрэглэгчийн ID"
// @Param        body  body  structz.CoreCustomerUpdateInput  true  "Хэрэглэгч"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/customer/{id} [put]
func UpdateCoreCustomer(c *fiber.Ctx) error {
	return customerService.UpdateCoreCustomer(c)
}
