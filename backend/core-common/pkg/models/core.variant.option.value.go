package models

import "time"

// CoreVariantOptionValue ties a variant to one of its option values; a
// variant has one row per option (colour, size). It is a link row, so it
// has no updated or deleted columns.
type CoreVariantOptionValue struct {
	Id            string                  `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	VariantId     string                  `json:"variantId" gorm:"type:uuid;not null"`
	OptionValueId string                  `json:"optionValueId" gorm:"type:uuid;not null"`
	OptionValue   *CoreProductOptionValue `json:"optionValue,omitempty" gorm:"foreignKey:OptionValueId"`
	CreatedAt     time.Time               `json:"createdAt" gorm:"autoCreateTime"`
}

func (CoreVariantOptionValue) TableName() string {
	return "core_variant_option_value"
}
