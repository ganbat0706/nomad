package routing

import (
	service "nomad-core/core-admin/pkg/service"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// CoreWarehouseRouter registers the warehouse routes.
func CoreWarehouseRouter(app *fiber.App) {
	r := app.Group("/core/warehouse", util.SecureAuth())
	r.Post("/", util.CheckPermissionFromToken("warehouse.create"), service.CreateCoreWarehouse)
	r.Post("/list", util.CheckPermissionFromToken("warehouse.list"), service.GetCoreWarehouseList)
	r.Get("/:id", util.CheckPermissionFromToken("warehouse.list"), service.GetCoreWarehouseById)
	r.Put("/:id", util.CheckPermissionFromToken("warehouse.update"), service.UpdateCoreWarehouse)
	r.Delete("/:id", util.CheckPermissionFromToken("warehouse.delete"), service.DeleteCoreWarehouse)
}
