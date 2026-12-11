package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreUser is a person who can sign in. A user has one or more roles and
// gets the permissions of all of them (§0X X7); RoleKeys are the keys of
// those roles (core_user_role) in the order they were given.
type CoreUser struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Username      string         `json:"username" gorm:"not null"`
	PasswordHash  string         `json:"-" gorm:"not null"`
	Initials      string         `json:"initials" gorm:"not null"`
	Name          string         `json:"name" gorm:"not null"`
	Active        bool           `json:"active" gorm:"not null"`
	Position      int            `json:"-" gorm:"not null;default:0"`
	LastLoginAt   *time.Time     `json:"lastLoginAt"`
	RoleKeys      []string       `json:"roles" gorm:"-"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreUser) TableName() string {
	return "core_user"
}
