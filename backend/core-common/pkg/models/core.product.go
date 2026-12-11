package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProduct is a product in the catalog. What a shopper buys is a
// CoreProductVariant, and the price is on the variant; BasePrice is only
// the "from" price the listing shows. Status is draft, active or archived.
// Amounts are whole tugriks (289000 = 289,000₮).
type CoreProduct struct {
	Id             string                   `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Slug           string                   `json:"slug" gorm:"not null;size:160"`
	CategoryId     *string                  `json:"categoryId" gorm:"type:uuid"`
	Brand          string                   `json:"brand" gorm:"not null;size:120;default:''"`
	Status         string                   `json:"status" gorm:"not null;size:20;default:'draft'"`
	BasePrice      int64                    `json:"basePrice" gorm:"not null;default:0"`
	CompareAtPrice int64                    `json:"compareAtPrice" gorm:"not null;default:0"`
	IsFeatured     bool                     `json:"isFeatured" gorm:"not null;default:false"`
	Category       *CoreCategory            `json:"category,omitempty" gorm:"foreignKey:CategoryId"`
	Translations   []CoreProductTranslation `json:"translations,omitempty" gorm:"foreignKey:ProductId"`
	Images         []CoreProductImage       `json:"images,omitempty" gorm:"foreignKey:ProductId"`
	Options        []CoreProductOption      `json:"options,omitempty" gorm:"foreignKey:ProductId"`
	Variants       []CoreProductVariant     `json:"variants,omitempty" gorm:"foreignKey:ProductId"`
	CreatedAt      time.Time                `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt      time.Time                `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt      gorm.DeletedAt           `json:"deletedAt" gorm:"index"`
	CreatedUserId  *string                  `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId  *string                  `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId  *string                  `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProduct) TableName() string {
	return "core_product"
}
