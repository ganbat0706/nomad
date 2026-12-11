package models

import "time"

// CoreInventoryMovement is one change to stock: Delta moves quantity and
// ReservedDelta moves the reserved part, so a checkout hold is
// (0, +n) and the sale that follows is (-n, -n). Reason is why
// (purchase, adjust, reserve, release, sale, return, cancel) and
// ReferenceId points at the paper behind it, usually a core_order row.
// It is a log, so it has no updated or deleted columns.
type CoreInventoryMovement struct {
	Id            string    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	VariantId     string    `json:"variantId" gorm:"type:uuid;not null"`
	WarehouseId   string    `json:"warehouseId" gorm:"type:uuid;not null"`
	Delta         int       `json:"delta" gorm:"not null;default:0"`
	ReservedDelta int       `json:"reservedDelta" gorm:"not null;default:0"`
	Reason        string    `json:"reason" gorm:"not null;size:40;default:''"`
	ReferenceId   *string   `json:"referenceId" gorm:"type:uuid"`
	Note          string    `json:"note" gorm:"type:text;not null;default:''"`
	CreatedAt     time.Time `json:"createdAt" gorm:"autoCreateTime"`
	CreatedUserId *string   `json:"createdUserId" gorm:"type:uuid"`
}

func (CoreInventoryMovement) TableName() string {
	return "core_inventory_movement"
}
