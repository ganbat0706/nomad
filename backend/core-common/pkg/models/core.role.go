package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreRole is a set of portal permissions (Settings › User roles). Key is
// the id the portal uses; Label and NameZh are the English and Chinese
// names. The Builtin role (Administrator) always has every permission and
// cannot be changed. Group, Side and Suffix are kept for older data.
type CoreRole struct {
	Id             string           `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Key            string           `json:"key" gorm:"not null"`
	Label          string           `json:"label" gorm:"not null"`
	NameZh         string           `json:"nameZh" gorm:"not null;default:''"`
	Builtin        bool             `json:"builtin" gorm:"not null"`
	Group          string           `json:"-" gorm:"column:role_group;not null;default:'RTL'"`
	Side           string           `json:"-" gorm:"not null;default:'RTL'"`
	Suffix         string           `json:"-" gorm:"not null;default:''"`
	Position       int              `json:"-" gorm:"not null;default:0"`
	Permissions    []CorePermission `json:"-" gorm:"many2many:core_role_permission;joinForeignKey:RoleId;joinReferences:PermissionId"`
	PermissionKeys []string         `json:"permissions" gorm:"-"`
	CreatedAt      time.Time        `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt      time.Time        `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt      gorm.DeletedAt   `json:"deletedAt" gorm:"index"`
	CreatedUserId  *string          `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId  *string          `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId  *string          `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreRole) TableName() string {
	return "core_role"
}
