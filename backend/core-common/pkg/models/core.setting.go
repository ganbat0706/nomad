package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreSetting is one shop setting: a key and a jsonb value, so a setting
// can be a string, a number or a whole object without a schema change.
type CoreSetting struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Key           string         `json:"key" gorm:"column:key;not null;size:100"`
	Value         any            `json:"value" gorm:"serializer:json;type:jsonb"`
	Description   string         `json:"description" gorm:"type:text;not null;default:''"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreSetting) TableName() string {
	return "core_setting"
}
