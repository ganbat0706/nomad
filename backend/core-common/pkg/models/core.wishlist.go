package models

import "time"

// CoreWishlist is a variant a customer saved for later. It is a link row,
// so it has no updated or deleted columns — removing from the wishlist
// deletes the row.
type CoreWishlist struct {
	Id         string              `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	CustomerId string              `json:"customerId" gorm:"type:uuid;not null"`
	VariantId  string              `json:"variantId" gorm:"type:uuid;not null"`
	Variant    *CoreProductVariant `json:"variant,omitempty" gorm:"foreignKey:VariantId"`
	CreatedAt  time.Time           `json:"createdAt" gorm:"autoCreateTime"`
}

func (CoreWishlist) TableName() string {
	return "core_wishlist"
}
