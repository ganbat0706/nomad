package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreAddress is a delivery address a customer saved. Province, District
// and Khoroo follow the Mongolian address levels; Detail is the free text
// (building, entrance, door). An order copies these values rather than
// pointing here, so editing an address never changes an old order.
type CoreAddress struct {
	Id            string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	CustomerId    string         `json:"customerId" gorm:"type:uuid;not null"`
	ReceiverName  string         `json:"receiverName" gorm:"not null;size:200;default:''"`
	Phone         string         `json:"phone" gorm:"not null;size:20;default:''"`
	Province      string         `json:"province" gorm:"not null;size:100;default:''"`
	District      string         `json:"district" gorm:"not null;size:100;default:''"`
	Khoroo        string         `json:"khoroo" gorm:"not null;size:100;default:''"`
	Detail        string         `json:"detail" gorm:"type:text;not null;default:''"`
	IsDefault     bool           `json:"isDefault" gorm:"not null;default:false"`
	CreatedAt     time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt     time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt     gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreAddress) TableName() string {
	return "core_address"
}
