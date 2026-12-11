// Package user is the staff side of the admin: the people who can sign in
// and the roles that say what they may do. A password only ever travels
// into this package — it is hashed at once and never answered back
// (models.CoreUser hides it with json:"-").
package user

import (
	"slices"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/service/access"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// GetCoreUserList answers POST /core/user/list, with the role keys of
// every user filled in.
func GetCoreUserList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreUser
	base := util.ApplyListFilters(database.DB.Model(&models.CoreUser{}), input, &models.CoreUser{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "position, username", &models.CoreUser{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	if err := access.FillRoleKeys(database.DB, list); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreUserById answers GET /core/user/{id}.
func GetCoreUserById(c *fiber.Ctx) error {
	var item models.CoreUser
	if err := database.DB.Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	list := []models.CoreUser{item}
	if err := access.FillRoleKeys(database.DB, list); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list[0], 1)
}

// CreateCoreUser answers POST /core/user. The user and their roles are
// written together, so a new user is never left without the roles they
// were given.
func CreateCoreUser(c *fiber.Ctx) error {
	input := new(structz.CoreUserCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	username := strings.TrimSpace(input.Username)
	name := strings.TrimSpace(input.Name)
	if username == "" || name == "" {
		return util.DoErrorResponse(c, false, "Нэвтрэх нэр болон нэрийг заавал бөглөнө")
	}
	if len([]rune(input.Password)) < util.MinPasswordLength {
		return util.DoErrorResponse(c, false, "Нууц үг дор хаяж 8 тэмдэгт байна")
	}
	var dup models.CoreUser
	if res := database.DB.Where("lower(username) = lower(?)", username).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм нэвтрэх нэртэй ажилтан бүртгэгдсэн байна")
	}
	roles := uniqueKeys(input.Roles)
	roleIds, err := access.RoleIds(database.DB, roles)
	if err != nil {
		return util.DoErrorResponse(c, false, "Сонгосон дүр олдсонгүй")
	}
	hash, err := util.HashPassword(input.Password)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreUser{
		Id: uuid.NewString(), Username: username, PasswordHash: hash, Name: name,
		Initials: strings.TrimSpace(input.Initials), Active: input.Active,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&item).Error; err != nil {
			return err
		}
		return access.SetUserRoles(tx, item.Id, roleIds)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	item.RoleKeys = roles
	// The hash never leaves the server, and it never reaches the log either.
	util.WriteModuleLog(c, "user", util.ModuleLogActionCreate, item.Id, item.Username, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreUser answers PUT /core/user/{id}. An empty password keeps the
// one the user has; the roles in the body replace the ones they had.
func UpdateCoreUser(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreUserUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreUser
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	username := strings.TrimSpace(input.Username)
	name := strings.TrimSpace(input.Name)
	if username == "" || name == "" {
		return util.DoErrorResponse(c, false, "Нэвтрэх нэр болон нэрийг заавал бөглөнө")
	}
	var dup models.CoreUser
	if res := database.DB.Where("lower(username) = lower(?) AND id <> ?", username, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм нэвтрэх нэртэй ажилтан бүртгэгдсэн байна")
	}
	roleIds, err := access.RoleIds(database.DB, uniqueKeys(input.Roles))
	if err != nil {
		return util.DoErrorResponse(c, false, "Сонгосон дүр олдсонгүй")
	}
	if input.Password != "" {
		if len([]rune(input.Password)) < util.MinPasswordLength {
			return util.DoErrorResponse(c, false, "Нууц үг дор хаяж 8 тэмдэгт байна")
		}
		hash, err := util.HashPassword(input.Password)
		if err != nil {
			return util.DoErrorResponse(c, false, constant.MessageCommonError)
		}
		item.PasswordHash = hash
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Username, item.Name = username, name
	item.Initials, item.Active = strings.TrimSpace(input.Initials), input.Active
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Save(&item).Error; err != nil {
			return err
		}
		if input.Roles == nil {
			return nil
		}
		return access.SetUserRoles(tx, item.Id, roleIds)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	list := []models.CoreUser{item}
	_ = access.FillRoleKeys(database.DB, list)
	util.WriteModuleLog(c, "user", util.ModuleLogActionUpdate, item.Id, item.Username, old, list[0])
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, list[0], 1)
}

// DeleteCoreUser answers DELETE /core/user/{id} (a soft delete). Nobody
// deletes themselves: that would lock the admin out of their own session.
func DeleteCoreUser(c *fiber.Ctx) error {
	id := c.Params("id")
	var uid string
	_ = util.UserIdFromToken(c, &uid)
	if uid != "" && uid == id {
		return util.DoErrorResponse(c, false, "Өөрийгөө устгах боломжгүй")
	}
	var item models.CoreUser
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	if uid != "" {
		database.DB.Model(&item).UpdateColumn("deleted_user_id", uid)
	}
	if err := database.DB.Delete(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "user", util.ModuleLogActionDelete, item.Id, item.Username, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// uniqueKeys keeps the first of every key, in the order they were given:
// the same role twice would break the user's role links.
func uniqueKeys(keys []string) []string {
	out := make([]string, 0, len(keys))
	for _, k := range keys {
		k = strings.TrimSpace(k)
		if k != "" && !slices.Contains(out, k) {
			out = append(out, k)
		}
	}
	return out
}
