package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreBanner is an image block on the storefront. Placement says where it
// goes (home_hero, home_strip, category_top); StartsAt and EndsAt, when
// filled, limit how long it runs.
type CoreBanner struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Placement     string         `json:"placement" gorm:"not null;size:50;default:''"`
	Title         string         `json:"title" gorm:"not null;size:200;default:''"`
	Subtitle      string         `json:"subtitle" gorm:"not null;size:300;default:''"`
	ImageUrl      string         `json:"imageUrl" gorm:"type:text;not null;default:''"`
	LinkUrl       string         `json:"linkUrl" gorm:"type:text;not null;default:''"`
	SortOrder     int            `json:"sortOrder" gorm:"not null;default:0"`
	IsHidden      bool           `json:"isHidden" gorm:"not null;default:false"`
	StartsAt      *time.Time     `json:"startsAt"`
	EndsAt        *time.Time     `json:"endsAt"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreBanner) TableName() string {
	return "core_banner"
}
