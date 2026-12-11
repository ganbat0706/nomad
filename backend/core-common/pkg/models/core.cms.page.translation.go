package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCmsPageTranslation is a CMS page's text in one locale ("mn" or
// "en"). A page has at most one row per locale.
type CoreCmsPageTranslation struct {
	Id              string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	PageId          string         `json:"pageId" gorm:"type:uuid;not null"`
	Locale          string         `json:"locale" gorm:"not null;size:5"`
	Title           string         `json:"title" gorm:"not null;size:300;default:''"`
	Body            string         `json:"body" gorm:"type:text;not null;default:''"`
	MetaDescription string         `json:"metaDescription" gorm:"type:text;not null;default:''"`
	CreatedAt       time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt       time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt       gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId   *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId   *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId   *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCmsPageTranslation) TableName() string {
	return "core_cms_page_translation"
}
