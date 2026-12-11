package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProductVariant is what a shopper actually buys: one combination of
// option values (black / XL) with its own SKU and price. The price lives
// here, not on the product. AvailableQuantity is not a column; a service
// fills it from CoreInventory (quantity - reserved_quantity).
type CoreProductVariant struct {
	Id                string                   `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	ProductId         string                   `json:"productId" gorm:"type:uuid;not null"`
	Sku               string                   `json:"sku" gorm:"not null;size:64"`
	Price             int64                    `json:"price" gorm:"not null;default:0"`
	CompareAtPrice    int64                    `json:"compareAtPrice" gorm:"not null;default:0"`
	Barcode           string                   `json:"barcode" gorm:"not null;size:64;default:''"`
	WeightGram        int                      `json:"weightGram" gorm:"not null;default:0"`
	IsDisabled        bool                     `json:"isDisabled" gorm:"not null;default:false"`
	SortOrder         int                      `json:"sortOrder" gorm:"not null;default:0"`
	Product           *CoreProduct             `json:"product,omitempty" gorm:"foreignKey:ProductId"`
	OptionValues      []CoreVariantOptionValue `json:"optionValues,omitempty" gorm:"foreignKey:VariantId"`
	Images            []CoreProductImage       `json:"images,omitempty" gorm:"foreignKey:VariantId"`
	Inventories       []CoreInventory          `json:"inventories,omitempty" gorm:"foreignKey:VariantId"`
	AvailableQuantity int                      `json:"availableQuantity" gorm:"-"`
	CreatedAt         time.Time                `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt         time.Time                `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt         gorm.DeletedAt           `json:"deletedAt" gorm:"index"`
	CreatedUserId     *string                  `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId     *string                  `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId     *string                  `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProductVariant) TableName() string {
	return "core_product_variant"
}
