package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreInventory is the stock of one variant in one warehouse. Quantity is
// what is on the shelf and ReservedQuantity is what unpaid orders hold,
// so what can still be sold is quantity - reserved_quantity (Available,
// which is not a column). Every change writes a CoreInventoryMovement.
type CoreInventory struct {
	Id                string              `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	VariantId         string              `json:"variantId" gorm:"type:uuid;not null"`
	WarehouseId       string              `json:"warehouseId" gorm:"type:uuid;not null"`
	Quantity          int                 `json:"quantity" gorm:"not null;default:0"`
	ReservedQuantity  int                 `json:"reservedQuantity" gorm:"not null;default:0"`
	Variant           *CoreProductVariant `json:"variant,omitempty" gorm:"foreignKey:VariantId"`
	Warehouse         *CoreWarehouse      `json:"warehouse,omitempty" gorm:"foreignKey:WarehouseId"`
	AvailableQuantity int                 `json:"availableQuantity" gorm:"-"`
	CreatedAt         time.Time           `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt         time.Time           `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt         gorm.DeletedAt      `json:"deletedAt" gorm:"index"`
	CreatedUserId     *string             `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId     *string             `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId     *string             `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreInventory) TableName() string {
	return "core_inventory"
}
