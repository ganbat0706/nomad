// Package auth signs users in (RS256 JWT) and lets them change their own
// password.
package auth

import (
	"strings"
	"time"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/i18n"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/seed"
	"nomad-core/core-common/pkg/service/access"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// dummyHash keeps a login for an unknown user as slow as a real one.
var dummyHash, _ = util.HashPassword("dummy password for timing")

// Permissions returns what u may do: the portal permissions of all their
// roles and the API rights those imply.
func Permissions(db *gorm.DB, u models.CoreUser) ([]string, error) {
	portal, err := access.UserPermissions(db, u.Id)
	if err != nil {
		return nil, err
	}
	return seed.TokenPermissions(portal), nil
}

// A permission given to a role after a user signed in works at once: the
// permission check asks for the user's current permissions when their token
// lacks one (util.CurrentPermissions).
func init() {
	util.CurrentPermissions = func(userId string) []string {
		if database.DB == nil {
			return nil
		}
		u, err := ActiveUser(database.DB, "id = ?", userId)
		if err != nil {
			return nil
		}
		p, err := Permissions(database.DB, u)
		if err != nil {
			return nil
		}
		return p
	}
}

// ActiveUser loads an active user with their role keys.
func ActiveUser(db *gorm.DB, where string, args ...any) (models.CoreUser, error) {
	var u models.CoreUser
	if err := db.Where("active").Where(where, args...).First(&u).Error; err != nil {
		return u, err
	}
	list := []models.CoreUser{u}
	err := access.FillRoleKeys(db, list)
	return list[0], err
}

// Login checks the credentials and returns a token with the user's permissions.
func Login(c *fiber.Ctx) error {
	input := new(structz.CoreLoginInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	username := strings.TrimSpace(input.Username)
	if username == "" || input.Password == "" {
		return util.DoErrorResponse(c, false, i18n.T("Enter your username and password", "请输入用户名和密码"))
	}
	u, err := ActiveUser(database.DB, "lower(username) = lower(?)", username)
	if err != nil {
		util.CheckPassword(dummyHash, input.Password)
		return util.DoErrorResponse(c, false, constant.MessageLoginError)
	}
	if !util.CheckPassword(u.PasswordHash, input.Password) {
		return util.DoErrorResponse(c, false, constant.MessageLoginError)
	}
	perms, err := Permissions(database.DB, u)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	token, exp, err := util.GenerateToken(util.Claims{UserID: u.Id, Username: u.Username, Roles: u.RoleKeys, Permissions: perms})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	now := time.Now()
	database.DB.Model(&models.CoreUser{}).Where("id = ?", u.Id).UpdateColumn("last_login_at", now)
	u.LastLoginAt = &now
	return util.DoSuccessResponse(c, true, constant.MessageSuccess,
		structz.CoreAuthResult{Token: token, ExpiresAt: exp.UTC().Format(time.RFC3339), User: u, Permissions: perms}, 1)
}

// Me returns the signed-in user and their permissions.
func Me(c *fiber.Ctx) error {
	var uid string
	if err := util.UserIdFromToken(c, &uid); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUnauthorized)
	}
	u, err := ActiveUser(database.DB, "id = ?", uid)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUnauthorized)
	}
	perms, err := Permissions(database.DB, u)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, structz.CoreAuthResult{User: u, Permissions: perms}, 1)
}

// ChangePassword changes the signed-in user's own password.
func ChangePassword(c *fiber.Ctx) error {
	input := new(structz.CorePasswordChangeInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var uid string
	if err := util.UserIdFromToken(c, &uid); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUnauthorized)
	}
	u, err := ActiveUser(database.DB, "id = ?", uid)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	if !util.CheckPassword(u.PasswordHash, input.CurrentPassword) {
		return util.DoErrorResponse(c, false, i18n.T("Current password is incorrect", "当前密码不正确"))
	}
	if len([]rune(input.NewPassword)) < util.MinPasswordLength {
		return util.DoErrorResponse(c, false, i18n.T("New password must be at least 8 characters", "新密码至少需要 8 个字符"))
	}
	if input.NewPassword == input.CurrentPassword {
		return util.DoErrorResponse(c, false, i18n.T("New password must differ from the current one", "新密码必须与当前密码不同"))
	}
	hash, err := util.HashPassword(input.NewPassword)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if err := database.DB.Model(&models.CoreUser{}).Where("id = ?", uid).
		Updates(map[string]any{"password_hash": hash, "updated_user_id": uid}).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	util.WriteModuleLog(c, "user", util.ModuleLogActionUpdate, uid, u.Username, nil, map[string]any{"password": "changed"})
	return util.DoSuccessResponse(c, true, i18n.T("Password changed", "密码已修改"), nil, 0)
}
