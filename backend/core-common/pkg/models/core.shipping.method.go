package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreShippingMethod is a delivery option offered at checkout. Price is
// in whole tugriks and FreeAbove is the order subtotal from which it
// costs nothing (0 means it never becomes free). Zones is the list of
// places it covers, kept as jsonb.
type CoreShippingMethod struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Code          string         `json:"code" gorm:"not null;size:50"`
	Name          string         `json:"name" gorm:"not null;size:200"`
	Description   string         `json:"description" gorm:"type:text;not null;default:''"`
	Price         int64          `json:"price" gorm:"not null;default:0"`
	FreeAbove     int64          `json:"freeAbove" gorm:"not null;default:0"`
	EstimatedDays int            `json:"estimatedDays" gorm:"not null;default:0"`
	Zones         any            `json:"zones" gorm:"serializer:json;type:jsonb"`
	SortOrder     int            `json:"sortOrder" gorm:"not null;default:0"`
	IsDisabled    bool           `json:"isDisabled" gorm:"not null;default:false"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreShippingMethod) TableName() string {
	return "core_shipping_method"
}
