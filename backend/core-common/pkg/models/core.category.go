package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCategory is a catalog category. Categories form a tree through
// ParentId; the storefront menu is built from it. The names shown to a
// shopper live in CoreCategoryTranslation, one row per locale.
type CoreCategory struct {
	Id            string                    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Slug          string                    `json:"slug" gorm:"not null;size:160"`
	ParentId      *string                   `json:"parentId" gorm:"type:uuid"`
	SortOrder     int                       `json:"sortOrder" gorm:"not null;default:0"`
	IsHidden      bool                      `json:"isHidden" gorm:"not null;default:false"`
	ImageUrl      string                    `json:"imageUrl" gorm:"type:text;not null;default:''"`
	Parent        *CoreCategory             `json:"parent,omitempty" gorm:"foreignKey:ParentId"`
	Children      []CoreCategory            `json:"children,omitempty" gorm:"foreignKey:ParentId"`
	Translations  []CoreCategoryTranslation `json:"translations,omitempty" gorm:"foreignKey:CategoryId"`
	CreatedAt     time.Time                 `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time                 `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt            `json:"deletedAt" gorm:"index"`
	CreatedUserId *string                   `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string                   `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string                   `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCategory) TableName() string {
	return "core_category"
}
