package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProductOption is a choice a product is sold by ("Хэмжээ", "Өнгө").
// Its values are CoreProductOptionValue; a variant is one combination of
// them.
type CoreProductOption struct {
	Id            string                   `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	ProductId     string                   `json:"productId" gorm:"type:uuid;not null"`
	Name          string                   `json:"name" gorm:"not null;size:100"`
	SortOrder     int                      `json:"sortOrder" gorm:"not null;default:0"`
	Values        []CoreProductOptionValue `json:"values,omitempty" gorm:"foreignKey:OptionId"`
	CreatedAt     time.Time                `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time                `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt           `json:"deletedAt" gorm:"index"`
	CreatedUserId *string                  `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string                  `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string                  `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProductOption) TableName() string {
	return "core_product_option"
}
