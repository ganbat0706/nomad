package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreProductOptionValue is one value of an option ("XL", "Хар"). Hex is
// the swatch colour and is filled in for colour options only.
type CoreProductOptionValue struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	OptionId      string         `json:"optionId" gorm:"type:uuid;not null"`
	Value         string         `json:"value" gorm:"not null;size:100"`
	Hex           string         `json:"hex" gorm:"not null;size:7;default:''"`
	SortOrder     int            `json:"sortOrder" gorm:"not null;default:0"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreProductOptionValue) TableName() string {
	return "core_product_option_value"
}
