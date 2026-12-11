package service

import (
	userService "nomad-core/core-common/pkg/service/user"

	"github.com/gofiber/fiber/v2"
)

// GetCoreRoleList godoc
// @Summary      Дүрийн жагсаалт (эрхийн түлхүүртэй)
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/role/list [post]
func GetCoreRoleList(c *fiber.Ctx) error {
	return userService.GetCoreRoleList(c)
}

// GetCoreRoleById godoc
// @Summary      Дүр дэлгэрэнгүй
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Дүрийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/role/{id} [get]
func GetCoreRoleById(c *fiber.Ctx) error {
	return userService.GetCoreRoleById(c)
}

// CreateCoreRole godoc
// @Summary      Дүр нэмэх
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreRoleCreateInput  true  "Дүр"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/role [post]
func CreateCoreRole(c *fiber.Ctx) error {
	return userService.CreateCoreRole(c)
}

// UpdateCoreRole godoc
// @Summary      Дүр засах (эрхийн жагсаалтыг орлуулна)
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                       true  "Дүрийн ID"
// @Param        body  body  structz.CoreRoleUpdateInput  true  "Дүр"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/role/{id} [put]
func UpdateCoreRole(c *fiber.Ctx) error {
	return userService.UpdateCoreRole(c)
}

// DeleteCoreRole godoc
// @Summary      Дүр устгах
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Дүрийн ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/role/{id} [delete]
func DeleteCoreRole(c *fiber.Ctx) error {
	return userService.DeleteCoreRole(c)
}

// GetCorePermissionList godoc
// @Summary      Эрхийн жагсаалт (бүлгээр)
// @Tags         Role
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/permission/list [post]
func GetCorePermissionList(c *fiber.Ctx) error {
	return userService.GetCorePermissionList(c)
}
