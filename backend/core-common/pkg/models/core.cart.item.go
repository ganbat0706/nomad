package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreCartItem is one variant in a cart. UnitPriceSnapshot is the price
// when it was added; checkout prices the order from the variant again, so
// the shopper is told when it has changed.
type CoreCartItem struct {
	Id                string              `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	CartId            string              `json:"cartId" gorm:"type:uuid;not null"`
	VariantId         string              `json:"variantId" gorm:"type:uuid;not null"`
	Quantity          int                 `json:"quantity" gorm:"not null;default:1"`
	UnitPriceSnapshot int64               `json:"unitPriceSnapshot" gorm:"not null;default:0"`
	Variant           *CoreProductVariant `json:"variant,omitempty" gorm:"foreignKey:VariantId"`
	CreatedAt         time.Time           `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt         time.Time           `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt         gorm.DeletedAt      `json:"deletedAt" gorm:"index"`
	CreatedUserId     *string             `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId     *string             `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId     *string             `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreCartItem) TableName() string {
	return "core_cart_item"
}
