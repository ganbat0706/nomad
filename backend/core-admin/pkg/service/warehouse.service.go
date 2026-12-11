package service

import (
	warehouseService "nomad-core/core-common/pkg/service/warehouse"

	"github.com/gofiber/fiber/v2"
)

// GetCoreWarehouseList godoc
// @Summary      Агуулахын жагсаалт
// @Tags         Warehouse
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/warehouse/list [post]
func GetCoreWarehouseList(c *fiber.Ctx) error {
	return warehouseService.GetCoreWarehouseList(c)
}

// GetCoreWarehouseById godoc
// @Summary      Агуулахын дэлгэрэнгүй
// @Tags         Warehouse
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Агуулахын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/warehouse/{id} [get]
func GetCoreWarehouseById(c *fiber.Ctx) error {
	return warehouseService.GetCoreWarehouseById(c)
}

// CreateCoreWarehouse godoc
// @Summary      Агуулах нэмэх
// @Tags         Warehouse
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreWarehouseCreateInput  true  "Агуулах"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/warehouse [post]
func CreateCoreWarehouse(c *fiber.Ctx) error {
	return warehouseService.CreateCoreWarehouse(c)
}

// UpdateCoreWarehouse godoc
// @Summary      Агуулах засах
// @Tags         Warehouse
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                            true  "Агуулахын ID"
// @Param        body  body  structz.CoreWarehouseUpdateInput  true  "Агуулах"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/warehouse/{id} [put]
func UpdateCoreWarehouse(c *fiber.Ctx) error {
	return warehouseService.UpdateCoreWarehouse(c)
}

// DeleteCoreWarehouse godoc
// @Summary      Агуулах устгах
// @Description  Анхдагч агуулах болон үлдэгдэлтэй агуулахыг устгахгүй
// @Tags         Warehouse
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Агуулахын ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/warehouse/{id} [delete]
func DeleteCoreWarehouse(c *fiber.Ctx) error {
	return warehouseService.DeleteCoreWarehouse(c)
}
