package service

import (
	inventoryService "nomad-core/core-common/pkg/service/inventory"

	"github.com/gofiber/fiber/v2"
)

// GetCoreInventoryList godoc
// @Summary      Үлдэгдлийн жагсаалт
// @Description  Хувилбар, бараа, агуулахын хамт. availableQuantity = quantity - reservedQuantity
// @Tags         Inventory
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/inventory/list [post]
func GetCoreInventoryList(c *fiber.Ctx) error {
	return inventoryService.GetCoreInventoryList(c)
}

// AdjustCoreInventory godoc
// @Summary      Үлдэгдэл тохируулах
// @Description  delta-гаар нэмэх/хасах ба хөдөлгөөнд бичнэ. Үлдэгдэл сөрөг болохыг хориглоно
// @Tags         Inventory
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreInventoryAdjustInput  true  "Тохируулга"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/inventory/adjust [post]
func AdjustCoreInventory(c *fiber.Ctx) error {
	return inventoryService.AdjustCoreInventory(c)
}
