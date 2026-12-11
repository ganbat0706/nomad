package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCoupon is a discount code. Type is percent, fixed or free_shipping;
// Value is the percentage (0-100) for percent and whole tugriks for
// fixed. UsageLimit 0 means no limit, and UsedCount is kept up to date
// from CoreCouponRedemption.
type CoreCoupon struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Code          string         `json:"code" gorm:"not null;size:50"`
	Type          string         `json:"type" gorm:"not null;size:20;default:'percent'"`
	Value         int64          `json:"value" gorm:"not null;default:0"`
	MinSubtotal   int64          `json:"minSubtotal" gorm:"not null;default:0"`
	StartsAt      *time.Time     `json:"startsAt"`
	EndsAt        *time.Time     `json:"endsAt"`
	UsageLimit    int            `json:"usageLimit" gorm:"not null;default:0"`
	UsedCount     int            `json:"usedCount" gorm:"not null;default:0"`
	IsDisabled    bool           `json:"isDisabled" gorm:"not null;default:false"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCoupon) TableName() string {
	return "core_coupon"
}
