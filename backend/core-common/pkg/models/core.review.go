package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreReview is a shopper's review of a product. Status is pending,
// approved or rejected — only approved reviews are shown in the shop.
// OrderId, when filled, is the order that proves the purchase.
type CoreReview struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	ProductId     string         `json:"productId" gorm:"type:uuid;not null"`
	CustomerId    *string        `json:"customerId" gorm:"type:uuid"`
	OrderId       *string        `json:"orderId" gorm:"type:uuid"`
	Rating        int            `json:"rating" gorm:"type:smallint;not null;default:0"`
	AuthorName    string         `json:"authorName" gorm:"not null;size:200;default:''"`
	Body          string         `json:"body" gorm:"type:text;not null;default:''"`
	Status        string         `json:"status" gorm:"not null;size:20;default:'pending'"`
	Product       *CoreProduct   `json:"product,omitempty" gorm:"foreignKey:ProductId"`
	Customer      *CoreCustomer  `json:"customer,omitempty" gorm:"foreignKey:CustomerId"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreReview) TableName() string {
	return "core_review"
}
