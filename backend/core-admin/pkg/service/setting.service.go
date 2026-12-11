package service

import (
	settingService "nomad-core/core-common/pkg/service/setting"

	"github.com/gofiber/fiber/v2"
)

// GetCoreSettingList godoc
// @Summary      Тохиргооны жагсаалт
// @Tags         Setting
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/setting/list [post]
func GetCoreSettingList(c *fiber.Ctx) error {
	return settingService.GetCoreSettingList(c)
}

// UpsertCoreSetting godoc
// @Summary      Тохиргоо хадгалах (байхгүй бол үүсгэнэ)
// @Tags         Setting
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        key   path  string                          true  "Тохиргооны түлхүүр"
// @Param        body  body  structz.CoreSettingUpsertInput  true  "Утга"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/setting/{key} [put]
func UpsertCoreSetting(c *fiber.Ctx) error {
	return settingService.UpsertCoreSetting(c)
}
