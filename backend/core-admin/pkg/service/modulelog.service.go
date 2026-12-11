package service

import (
	modulelogService "nomad-core/core-common/pkg/service/modulelog"

	"github.com/gofiber/fiber/v2"
)

// GetCoreModuleLogList godoc
// @Summary      Өөрчлөлтийн түүх (зөвхөн унших)
// @Tags         ModuleLog
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest (module, recordId, userId, createdAt-аар шүүнэ)"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/module/log/list [post]
func GetCoreModuleLogList(c *fiber.Ctx) error {
	return modulelogService.GetCoreModuleLogList(c)
}
