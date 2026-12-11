package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCustomer is a shopper with an account. Checkout is open to guests
// too, so an order's customer may be empty. PasswordHash never leaves the
// server (json:"-").
type CoreCustomer struct {
	Id              string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Email           string         `json:"email" gorm:"not null;size:200"`
	Phone           string         `json:"phone" gorm:"not null;size:20;default:''"`
	PasswordHash    string         `json:"-" gorm:"type:text;not null;default:''"`
	Name            string         `json:"name" gorm:"not null;size:200;default:''"`
	Locale          string         `json:"locale" gorm:"not null;size:5;default:'mn'"`
	EmailVerifiedAt *time.Time     `json:"emailVerifiedAt"`
	LastLoginAt     *time.Time     `json:"lastLoginAt"`
	IsDisabled      bool           `json:"isDisabled" gorm:"not null;default:false"`
	Addresses       []CoreAddress  `json:"addresses,omitempty" gorm:"foreignKey:CustomerId"`
	CreatedAt       time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt       time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt       gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId   *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId   *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId   *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCustomer) TableName() string {
	return "core_customer"
}
