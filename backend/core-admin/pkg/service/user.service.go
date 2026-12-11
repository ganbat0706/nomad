package service

import (
	userService "nomad-core/core-common/pkg/service/user"

	"github.com/gofiber/fiber/v2"
)

// GetCoreUserList godoc
// @Summary      Ажилтны жагсаалт
// @Tags         User
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/user/list [post]
func GetCoreUserList(c *fiber.Ctx) error {
	return userService.GetCoreUserList(c)
}

// GetCoreUserById godoc
// @Summary      Ажилтан дэлгэрэнгүй
// @Tags         User
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Ажилтны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/user/{id} [get]
func GetCoreUserById(c *fiber.Ctx) error {
	return userService.GetCoreUserById(c)
}

// CreateCoreUser godoc
// @Summary      Ажилтан нэмэх (дүр оноон)
// @Tags         User
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreUserCreateInput  true  "Ажилтан"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/user [post]
func CreateCoreUser(c *fiber.Ctx) error {
	return userService.CreateCoreUser(c)
}

// UpdateCoreUser godoc
// @Summary      Ажилтан засах (нууц үг хоосон бол хэвээр)
// @Tags         User
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                       true  "Ажилтны ID"
// @Param        body  body  structz.CoreUserUpdateInput  true  "Ажилтан"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/user/{id} [put]
func UpdateCoreUser(c *fiber.Ctx) error {
	return userService.UpdateCoreUser(c)
}

// DeleteCoreUser godoc
// @Summary      Ажилтан устгах
// @Tags         User
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Ажилтны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/user/{id} [delete]
func DeleteCoreUser(c *fiber.Ctx) error {
	return userService.DeleteCoreUser(c)
}
