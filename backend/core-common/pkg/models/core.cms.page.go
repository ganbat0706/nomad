package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCmsPage is a static page of the shop (about, terms, delivery). Its
// text lives in CoreCmsPageTranslation, one row per locale.
type CoreCmsPage struct {
	Id            string                   `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Slug          string                   `json:"slug" gorm:"not null;size:160"`
	IsPublished   bool                     `json:"isPublished" gorm:"not null;default:false"`
	SortOrder     int                      `json:"sortOrder" gorm:"not null;default:0"`
	Translations  []CoreCmsPageTranslation `json:"translations,omitempty" gorm:"foreignKey:PageId"`
	CreatedAt     time.Time                `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time                `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt           `json:"deletedAt" gorm:"index"`
	CreatedUserId *string                  `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string                  `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string                  `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCmsPage) TableName() string {
	return "core_cms_page"
}
