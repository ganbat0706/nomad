package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCart is a shopping cart. Token is what a guest's browser keeps, so
// a cart works before sign-in; CustomerId is filled once they sign in.
// CouponCode is only remembered here — checkout checks the coupon again.
type CoreCart struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Token         string         `json:"token" gorm:"not null;size:64"`
	CustomerId    *string        `json:"customerId" gorm:"type:uuid"`
	Currency      string         `json:"currency" gorm:"not null;size:3;default:'MNT'"`
	CouponCode    string         `json:"couponCode" gorm:"not null;size:50;default:''"`
	ExpiresAt     *time.Time     `json:"expiresAt"`
	Items         []CoreCartItem `json:"items,omitempty" gorm:"foreignKey:CartId"`
	Customer      *CoreCustomer  `json:"customer,omitempty" gorm:"foreignKey:CustomerId"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCart) TableName() string {
	return "core_cart"
}
