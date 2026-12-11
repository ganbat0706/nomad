package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreOrderItem is one line of an order. Sku, NameSnapshot,
// OptionSnapshot, ImageSnapshot and UnitPrice are copied from the variant
// when the order is placed, so the order still shows what was bought even
// after the product is renamed, repriced or deleted. LineTotal is
// unit_price * quantity.
type CoreOrderItem struct {
	Id             string              `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	OrderId        string              `json:"orderId" gorm:"type:uuid;not null"`
	VariantId      *string             `json:"variantId" gorm:"type:uuid"`
	ProductId      *string             `json:"productId" gorm:"type:uuid"`
	Sku            string              `json:"sku" gorm:"not null;size:64;default:''"`
	NameSnapshot   string              `json:"nameSnapshot" gorm:"not null;size:300;default:''"`
	OptionSnapshot string              `json:"optionSnapshot" gorm:"not null;size:300;default:''"`
	ImageSnapshot  string              `json:"imageSnapshot" gorm:"type:text;not null;default:''"`
	UnitPrice      int64               `json:"unitPrice" gorm:"not null;default:0"`
	Quantity       int                 `json:"quantity" gorm:"not null;default:0"`
	LineTotal      int64               `json:"lineTotal" gorm:"not null;default:0"`
	Variant        *CoreProductVariant `json:"variant,omitempty" gorm:"foreignKey:VariantId"`
	CreatedAt      time.Time           `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt      time.Time           `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt      gorm.DeletedAt      `json:"deletedAt" gorm:"index"`
	CreatedUserId  *string             `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId  *string             `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId  *string             `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreOrderItem) TableName() string {
	return "core_order_item"
}
