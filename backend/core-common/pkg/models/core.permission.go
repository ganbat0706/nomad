package models

import (
	"time"

	"gorm.io/gorm"
)

// CorePermission is a portal permission (Settings › User roles): a menu the
// role can open (PermissionGroup "view", Path is the page) or an action it
// can take ("edit"). Roles grant permissions; the access token carries them
// together with the API rights they imply (seed.ApiGrants).
type CorePermission struct {
	Id              string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Key             string         `json:"key" gorm:"not null"`
	Name            string         `json:"name" gorm:"not null"`
	NameZh          string         `json:"nameZh" gorm:"not null;default:''"`
	Type            string         `json:"type" gorm:"not null;default:'portal'"`
	PermissionGroup string         `json:"permissionGroup" gorm:"not null;default:''"`
	Path            string         `json:"path" gorm:"not null;default:''"`
	SortOrder       int            `json:"sortOrder" gorm:"not null;default:0"`
	CreatedAt       time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt       time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt       gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId   *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId   *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId   *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CorePermission) TableName() string {
	return "core_permission"
}
