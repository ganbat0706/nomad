package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProductImage is one image of a product. VariantId set means the
// image belongs to that variant (the gallery swaps when a colour is
// picked); left empty the image is shown for the whole product.
type CoreProductImage struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	ProductId     string         `json:"productId" gorm:"type:uuid;not null"`
	VariantId     *string        `json:"variantId" gorm:"type:uuid"`
	Url           string         `json:"url" gorm:"type:text;not null"`
	Alt           string         `json:"alt" gorm:"not null;size:300;default:''"`
	SortOrder     int            `json:"sortOrder" gorm:"not null;default:0"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProductImage) TableName() string {
	return "core_product_image"
}
