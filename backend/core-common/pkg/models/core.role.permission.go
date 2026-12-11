package models

import "time"

// CoreRolePermission grants a permission to a role.
type CoreRolePermission struct {
	Id           string    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	RoleId       string    `json:"roleId" gorm:"type:uuid;not null"`
	PermissionId string    `json:"permissionId" gorm:"type:uuid;not null"`
	CreatedAt    time.Time `json:"createdAt" gorm:"autoCreateTime"`
}

func (CoreRolePermission) TableName() string {
	return "core_role_permission"
}
