package service

import (
	authService "nomad-core/core-common/pkg/service/auth"

	"github.com/gofiber/fiber/v2"
)

// Login godoc
// @Summary      Нэвтрэх (JWT авах)
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Param        body  body  structz.CoreLoginInput  true  "Нэвтрэх нэр, нууц үг"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/auth/login [post]
func Login(c *fiber.Ctx) error {
	return authService.Login(c)
}

// Me godoc
// @Summary      Нэвтэрсэн хэрэглэгч ба эрхүүд
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/auth/me [get]
func Me(c *fiber.Ctx) error {
	return authService.Me(c)
}

// ChangePassword godoc
// @Summary      Өөрийн нууц үг солих
// @Tags         Auth
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CorePasswordChangeInput  true  "Одоогийн ба шинэ нууц үг"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/auth/password [put]
func ChangePassword(c *fiber.Ctx) error {
	return authService.ChangePassword(c)
}
