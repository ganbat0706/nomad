package user

import (
	"slices"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/seed"
	"nomad-core/core-common/pkg/service/access"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// CorePermissionGroup is a block of the permission screen: the
// permissions of one group, in the order seed.Permissions lists them.
type CorePermissionGroup struct {
	Group       string                  `json:"group"`
	Permissions []models.CorePermission `json:"permissions"`
}

// GetCoreRoleList answers POST /core/role/list, with the permission keys
// of every role filled in (the built-in role has them all).
func GetCoreRoleList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreRole
	base := util.ApplyListFilters(database.DB.Model(&models.CoreRole{}), input, &models.CoreRole{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "position, label", &models.CoreRole{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	if err := access.FillPermissionKeys(database.DB, list); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreRoleById answers GET /core/role/{id}.
func GetCoreRoleById(c *fiber.Ctx) error {
	var item models.CoreRole
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	list := []models.CoreRole{item}
	if err := access.FillPermissionKeys(database.DB, list); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list[0], 1)
}

// CreateCoreRole answers POST /core/role. The role and its permissions
// are written together.
func CreateCoreRole(c *fiber.Ctx) error {
	input := new(structz.CoreRoleCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	key := strings.TrimSpace(input.Key)
	label := strings.TrimSpace(input.Label)
	if key == "" || label == "" {
		return util.DoErrorResponse(c, false, "Дүрийн түлхүүр болон нэрийг заавал бөглөнө")
	}
	if msg := checkPermissionKeys(input.Permissions); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreRole
	if res := database.DB.Where("key = ?", key).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм түлхүүртэй дүр бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreRole{Id: uuid.NewString(), Key: key, Label: label, NameZh: strings.TrimSpace(input.NameZh)}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Permissions").Create(&item).Error; err != nil {
			return err
		}
		return access.SetRolePermissions(tx, item.Id, input.Permissions)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	item.PermissionKeys = input.Permissions
	util.WriteModuleLog(c, "role", util.ModuleLogActionCreate, item.Id, item.Label, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreRole answers PUT /core/role/{id}. The permissions in the body
// replace the ones the role had. The built-in role always holds every
// permission, so it is not changed here.
func UpdateCoreRole(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreRoleUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreRole
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	if item.Builtin {
		return util.DoErrorResponse(c, false, "Системийн үндсэн дүрийг засах боломжгүй")
	}
	old := item

	key := strings.TrimSpace(input.Key)
	label := strings.TrimSpace(input.Label)
	if key == "" || label == "" {
		return util.DoErrorResponse(c, false, "Дүрийн түлхүүр болон нэрийг заавал бөглөнө")
	}
	if msg := checkPermissionKeys(input.Permissions); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreRole
	if res := database.DB.Where("key = ? AND id <> ?", key, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм түлхүүртэй дүр бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Key, item.Label, item.NameZh = key, label, strings.TrimSpace(input.NameZh)
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Permissions").Save(&item).Error; err != nil {
			return err
		}
		return access.SetRolePermissions(tx, item.Id, input.Permissions)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	item.PermissionKeys = input.Permissions
	util.WriteModuleLog(c, "role", util.ModuleLogActionUpdate, item.Id, item.Label, old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreRole answers DELETE /core/role/{id}. The built-in role stays,
// and a role somebody still holds stays too — it would silently take
// their permissions away.
func DeleteCoreRole(c *fiber.Ctx) error {
	var item models.CoreRole
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	if item.Builtin {
		return util.DoErrorResponse(c, false, "Системийн үндсэн дүрийг устгах боломжгүй")
	}
	var used int64
	if err := database.DB.Table("core_user_role ur").
		Joins("JOIN core_user u ON u.id = ur.user_id AND u.deleted_at IS NULL").
		Where("ur.role_id = ?", item.Id).Count(&used).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if used > 0 {
		return util.DoErrorResponse(c, false, "Энэ дүрийг ажилтнууд ашиглаж байгаа тул устгах боломжгүй")
	}
	old := item

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if uid != "" {
			tx.Model(&models.CoreRole{}).Where("id = ?", item.Id).UpdateColumn("deleted_user_id", uid)
		}
		if err := tx.Where("role_id = ?", item.Id).Delete(&models.CoreRolePermission{}).Error; err != nil {
			return err
		}
		return tx.Delete(&models.CoreRole{}, "id = ?", item.Id).Error
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "role", util.ModuleLogActionDelete, item.Id, item.Label, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// GetCorePermissionList answers POST /core/permission/list with the
// permissions the code knows (seed.Permissions), grouped the way the
// admin's role screen shows them.
func GetCorePermissionList(c *fiber.Ctx) error {
	var groups []CorePermissionGroup
	for _, p := range seed.Permissions {
		i := slices.IndexFunc(groups, func(g CorePermissionGroup) bool { return g.Group == p.PermissionGroup })
		if i < 0 {
			groups = append(groups, CorePermissionGroup{Group: p.PermissionGroup, Permissions: []models.CorePermission{p}})
			continue
		}
		groups[i].Permissions = append(groups[i].Permissions, p)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, groups, int64(len(seed.Permissions)))
}

// checkPermissionKeys returns the Mongolian reason the permission keys are
// not acceptable, or "" when every key is one the code knows.
func checkPermissionKeys(keys []string) string {
	known := seed.PermissionKeys()
	for _, k := range keys {
		if !slices.Contains(known, k) {
			return "Тодорхойгүй эрх: " + k
		}
	}
	return ""
}
