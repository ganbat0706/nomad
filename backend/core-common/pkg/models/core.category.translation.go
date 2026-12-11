package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCategoryTranslation is a category's text in one locale ("mn" or
// "en"). A category has at most one row per locale.
type CoreCategoryTranslation struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	CategoryId    string         `json:"categoryId" gorm:"type:uuid;not null"`
	Locale        string         `json:"locale" gorm:"not null;size:5"`
	Name          string         `json:"name" gorm:"not null;size:200"`
	Description   string         `json:"description" gorm:"type:text;not null;default:''"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCategoryTranslation) TableName() string {
	return "core_category_translation"
}
