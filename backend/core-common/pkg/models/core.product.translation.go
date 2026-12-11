package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProductTranslation is a product's text in one locale ("mn" or "en").
// A product has at most one row per locale.
type CoreProductTranslation struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	ProductId     string         `json:"productId" gorm:"type:uuid;not null"`
	Locale        string         `json:"locale" gorm:"not null;size:5"`
	Name          string         `json:"name" gorm:"not null;size:300"`
	Description   string         `json:"description" gorm:"type:text;not null;default:''"`
	CareInfo      string         `json:"careInfo" gorm:"type:text;not null;default:''"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProductTranslation) TableName() string {
	return "core_product_translation"
}
