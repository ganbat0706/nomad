package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreWarehouse is a place stock is kept. IsDefault marks the one the
// shop sells from unless a service says otherwise.
type CoreWarehouse struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Code          string         `json:"code" gorm:"not null;size:50"`
	Name          string         `json:"name" gorm:"not null;size:200"`
	Address       string         `json:"address" gorm:"type:text;not null;default:''"`
	IsDefault     bool           `json:"isDefault" gorm:"not null;default:false"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreWarehouse) TableName() string {
	return "core_warehouse"
}
