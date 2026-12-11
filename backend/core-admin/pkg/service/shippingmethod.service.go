package service

import (
	settingService "nomad-core/core-common/pkg/service/setting"

	"github.com/gofiber/fiber/v2"
)

// GetCoreShippingMethodList godoc
// @Summary      Хүргэлтийн аргын жагсаалт
// @Tags         ShippingMethod
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/shipping/method/list [post]
func GetCoreShippingMethodList(c *fiber.Ctx) error {
	return settingService.GetCoreShippingMethodList(c)
}

// GetCoreShippingMethodById godoc
// @Summary      Хүргэлтийн арга дэлгэрэнгүй
// @Tags         ShippingMethod
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хүргэлтийн аргын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/shipping/method/{id} [get]
func GetCoreShippingMethodById(c *fiber.Ctx) error {
	return settingService.GetCoreShippingMethodById(c)
}

// CreateCoreShippingMethod godoc
// @Summary      Хүргэлтийн арга нэмэх
// @Tags         ShippingMethod
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreShippingMethodCreateInput  true  "Хүргэлтийн арга"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/shipping/method [post]
func CreateCoreShippingMethod(c *fiber.Ctx) error {
	return settingService.CreateCoreShippingMethod(c)
}

// UpdateCoreShippingMethod godoc
// @Summary      Хүргэлтийн арга засах
// @Tags         ShippingMethod
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                                 true  "Хүргэлтийн аргын ID"
// @Param        body  body  structz.CoreShippingMethodUpdateInput  true  "Хүргэлтийн арга"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/shipping/method/{id} [put]
func UpdateCoreShippingMethod(c *fiber.Ctx) error {
	return settingService.UpdateCoreShippingMethod(c)
}

// DeleteCoreShippingMethod godoc
// @Summary      Хүргэлтийн арга устгах
// @Tags         ShippingMethod
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хүргэлтийн аргын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/shipping/method/{id} [delete]
func DeleteCoreShippingMethod(c *fiber.Ctx) error {
	return settingService.DeleteCoreShippingMethod(c)
}
