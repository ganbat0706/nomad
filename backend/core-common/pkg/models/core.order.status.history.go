package models

import "time"

// CoreOrderStatusHistory records one status change of an order. Actor is
// who did it — a staff email, "customer", or "qpay" for the webhook. It
// is a log, so it has no updated or deleted columns.
type CoreOrderStatusHistory struct {
	Id            string    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	OrderId       string    `json:"orderId" gorm:"type:uuid;not null"`
	FromStatus    string    `json:"fromStatus" gorm:"not null;size:20;default:''"`
	ToStatus      string    `json:"toStatus" gorm:"not null;size:20;default:''"`
	Actor         string    `json:"actor" gorm:"not null;size:200;default:''"`
	Note          string    `json:"note" gorm:"type:text;not null;default:''"`
	CreatedAt     time.Time `json:"createdAt" gorm:"autoCreateTime"`
	CreatedUserId *string   `json:"createdUserId" gorm:"type:uuid"`
}

func (CoreOrderStatusHistory) TableName() string {
	return "core_order_status_history"
}
