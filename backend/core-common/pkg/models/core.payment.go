package models

import (
	"time"

	"gorm.io/gorm"
)

// CorePayment is one payment attempt against an order. Provider is qpay,
// bank_transfer or cod; Status is pending, paid, failed or refunded.
// ProviderInvoiceId is the provider's own invoice id and carries a unique
// index, which is what keeps a QPay webhook that arrives twice from being
// counted twice. RawPayload keeps the provider's answer as it came.
type CorePayment struct {
	Id                string         `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	OrderId           string         `json:"orderId" gorm:"type:uuid;not null"`
	Provider          string         `json:"provider" gorm:"not null;size:20;default:''"`
	ProviderInvoiceId string         `json:"providerInvoiceId" gorm:"not null;size:100;default:''"`
	Amount            int64          `json:"amount" gorm:"not null;default:0"`
	Status            string         `json:"status" gorm:"not null;size:20;default:'pending'"`
	PaidAt            *time.Time     `json:"paidAt"`
	RawPayload        any            `json:"rawPayload" gorm:"serializer:json;type:jsonb"`
	CreatedAt         time.Time      `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt         time.Time      `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt         gorm.DeletedAt `json:"deletedAt" gorm:"index"`
	CreatedUserId     *string        `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId     *string        `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId     *string        `json:"deletedUserId" gorm:"type:uuid"`
}

func (CorePayment) TableName() string {
	return "core_payment"
}
