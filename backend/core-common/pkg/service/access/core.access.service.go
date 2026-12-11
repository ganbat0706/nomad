// Package access resolves roles and permissions: the roles of a user
// (core_user_role), the permissions of a role (core_role_permission) and
// what a user may do with all of their roles together.
package access

import (
	"fmt"
	"slices"

	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/seed"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// FillRoleKeys sets RoleKeys of every user, in the order the roles were given.
func FillRoleKeys(db *gorm.DB, users []models.CoreUser) error {
	if len(users) == 0 {
		return nil
	}
	ids := make([]string, len(users))
	for i, u := range users {
		ids[i] = u.Id
	}
	var rows []struct{ UserId, Key string }
	if err := db.Table("core_user_role ur").Select("ur.user_id, r.key").
		Joins("JOIN core_role r ON r.id = ur.role_id AND r.deleted_at IS NULL").
		Where("ur.user_id IN ?", ids).Order("ur.position, ur.created_at").Scan(&rows).Error; err != nil {
		return err
	}
	byUser := map[string][]string{}
	for _, r := range rows {
		byUser[r.UserId] = append(byUser[r.UserId], r.Key)
	}
	for i := range users {
		users[i].RoleKeys = byUser[users[i].Id]
		if users[i].RoleKeys == nil {
			users[i].RoleKeys = []string{}
		}
	}
	return nil
}

// FillPermissionKeys sets PermissionKeys of every role; the built-in role
// has every permission.
func FillPermissionKeys(db *gorm.DB, roles []models.CoreRole) error {
	if len(roles) == 0 {
		return nil
	}
	ids := make([]string, len(roles))
	for i, r := range roles {
		ids[i] = r.Id
	}
	var rows []struct{ RoleId, Key string }
	if err := db.Table("core_role_permission rp").Select("rp.role_id, p.key").
		Joins("JOIN core_permission p ON p.id = rp.permission_id AND p.deleted_at IS NULL").
		Where("rp.role_id IN ?", ids).Order("p.sort_order").Scan(&rows).Error; err != nil {
		return err
	}
	byRole := map[string][]string{}
	for _, r := range rows {
		byRole[r.RoleId] = append(byRole[r.RoleId], r.Key)
	}
	for i := range roles {
		switch {
		case roles[i].Builtin:
			roles[i].PermissionKeys = seed.PermissionKeys()
		case byRole[roles[i].Id] != nil:
			roles[i].PermissionKeys = byRole[roles[i].Id]
		default:
			roles[i].PermissionKeys = []string{}
		}
	}
	return nil
}

// UserPermissions returns the portal permissions of all roles of a user.
func UserPermissions(db *gorm.DB, userId string) ([]string, error) {
	var roles []models.CoreRole
	if err := db.Joins("JOIN core_user_role ur ON ur.role_id = core_role.id").
		Where("ur.user_id = ?", userId).Find(&roles).Error; err != nil {
		return nil, err
	}
	if err := FillPermissionKeys(db, roles); err != nil {
		return nil, err
	}
	var keys []string
	for _, r := range roles {
		keys = append(keys, r.PermissionKeys...)
	}
	slices.Sort(keys)
	return slices.Compact(keys), nil
}

// RoleIds maps role keys to ids; an unknown key is an error.
func RoleIds(db *gorm.DB, keys []string) ([]string, error) {
	var roles []models.CoreRole
	if err := db.Where("key IN ?", keys).Find(&roles).Error; err != nil {
		return nil, err
	}
	ids := make([]string, len(keys))
	for i, k := range keys {
		j := slices.IndexFunc(roles, func(r models.CoreRole) bool { return r.Key == k })
		if j < 0 {
			return nil, fmt.Errorf("unknown role %q", k)
		}
		ids[i] = roles[j].Id
	}
	return ids, nil
}

// SetUserRoles replaces the roles of a user with roleIds, in order.
func SetUserRoles(tx *gorm.DB, userId string, roleIds []string) error {
	if err := tx.Where("user_id = ?", userId).Delete(&models.CoreUserRole{}).Error; err != nil {
		return err
	}
	for i, rid := range roleIds {
		if err := tx.Create(&models.CoreUserRole{Id: uuid.NewString(), UserId: userId, RoleId: rid, Position: i}).Error; err != nil {
			return err
		}
	}
	return nil
}

// SetRolePermissions replaces the permissions of a role with keys; unknown
// keys are an error.
func SetRolePermissions(tx *gorm.DB, roleId string, keys []string) error {
	var perms []models.CorePermission
	if err := tx.Where("key IN ?", keys).Find(&perms).Error; err != nil {
		return err
	}
	if len(perms) != len(slices.Compact(slices.Sorted(slices.Values(keys)))) {
		return fmt.Errorf("unknown permission in %v", keys)
	}
	if err := tx.Where("role_id = ?", roleId).Delete(&models.CoreRolePermission{}).Error; err != nil {
		return err
	}
	for _, p := range perms {
		if err := tx.Create(&models.CoreRolePermission{Id: uuid.NewString(), RoleId: roleId, PermissionId: p.Id}).Error; err != nil {
			return err
		}
	}
	return nil
}
