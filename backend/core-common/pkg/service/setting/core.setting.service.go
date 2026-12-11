// Package setting holds what the shop is configured with: the key-value
// settings and the delivery options offered at checkout.
package setting

import (
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// GetCoreSettingList answers POST /core/setting/list. A setting is read
// by its key, so the default order is by key.
func GetCoreSettingList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreSetting
	base := util.ApplyListFilters(database.DB.Model(&models.CoreSetting{}), input, &models.CoreSetting{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "key", &models.CoreSetting{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// UpsertCoreSetting answers PUT /core/setting/{key}: it writes the value
// of that key, and creates the setting when the shop has none yet. There
// is no create endpoint — a setting is born the first time it is written.
func UpsertCoreSetting(c *fiber.Ctx) error {
	key := strings.TrimSpace(c.Params("key"))
	if key == "" {
		return util.DoErrorResponse(c, false, "Тохиргооны түлхүүр заавал байна")
	}
	input := new(structz.CoreSettingUpsertInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)

	var item models.CoreSetting
	res := database.DB.Where("key = ?", key).First(&item)
	if res.Error != nil {
		item = models.CoreSetting{Id: uuid.NewString(), Key: key, Value: input.Value,
			Description: strings.TrimSpace(input.Description)}
		if uid != "" {
			item.CreatedUserId = &uid
		}
		if err := database.DB.Create(&item).Error; err != nil {
			return util.DoErrorResponse(c, false, constant.MessageCreateError)
		}
		util.WriteModuleLog(c, "setting", util.ModuleLogActionCreate, item.Id, item.Key, nil, item)
		return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
	}

	old := item
	item.Value = input.Value
	if d := strings.TrimSpace(input.Description); d != "" {
		item.Description = d
	}
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	if err := database.DB.Save(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "setting", util.ModuleLogActionUpdate, item.Id, item.Key, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}
