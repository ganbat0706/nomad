package models

import (
	"time"

	"gorm.io/gorm"
)

// CoreOrder is a placed order. The delivery address is copied in
// (Receiver…, Province, District, Khoroo, AddressDetail) so the order
// still reads the same after the customer edits their address book.
//
// Status:            pending, confirmed, packed, shipped, delivered,
// cancelled, refunded.
// PaymentStatus:     unpaid, pending, paid, failed, refunded.
// FulfillmentStatus: unfulfilled, partial, fulfilled.
//
// ReservedUntil is how long the stock hold lasts (15 minutes for QPay, 24
// hours for a bank transfer); after it the hold is released and the order
// is cancelled. Amounts are whole tugriks.
type CoreOrder struct {
	Id                 string                   `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	OrderNumber        string                   `json:"orderNumber" gorm:"not null;size:32"`
	CustomerId         *string                  `json:"customerId" gorm:"type:uuid"`
	Status             string                   `json:"status" gorm:"not null;size:20;default:'pending'"`
	PaymentStatus      string                   `json:"paymentStatus" gorm:"not null;size:20;default:'unpaid'"`
	FulfillmentStatus  string                   `json:"fulfillmentStatus" gorm:"not null;size:20;default:'unfulfilled'"`
	Currency           string                   `json:"currency" gorm:"not null;size:3;default:'MNT'"`
	Subtotal           int64                    `json:"subtotal" gorm:"not null;default:0"`
	DiscountTotal      int64                    `json:"discountTotal" gorm:"not null;default:0"`
	ShippingTotal      int64                    `json:"shippingTotal" gorm:"not null;default:0"`
	GrandTotal         int64                    `json:"grandTotal" gorm:"not null;default:0"`
	CouponCode         string                   `json:"couponCode" gorm:"not null;size:50;default:''"`
	ShippingMethodCode string                   `json:"shippingMethodCode" gorm:"not null;size:50;default:''"`
	CustomerEmail      string                   `json:"customerEmail" gorm:"not null;size:200;default:''"`
	ReceiverName       string                   `json:"receiverName" gorm:"not null;size:200;default:''"`
	ReceiverPhone      string                   `json:"receiverPhone" gorm:"not null;size:20;default:''"`
	Province           string                   `json:"province" gorm:"not null;size:100;default:''"`
	District           string                   `json:"district" gorm:"not null;size:100;default:''"`
	Khoroo             string                   `json:"khoroo" gorm:"not null;size:100;default:''"`
	AddressDetail      string                   `json:"addressDetail" gorm:"type:text;not null;default:''"`
	Note               string                   `json:"note" gorm:"type:text;not null;default:''"`
	ReservedUntil      *time.Time               `json:"reservedUntil"`
	ConfirmedAt        *time.Time               `json:"confirmedAt"`
	CancelledAt        *time.Time               `json:"cancelledAt"`
	Customer           *CoreCustomer            `json:"customer,omitempty" gorm:"foreignKey:CustomerId"`
	Items              []CoreOrderItem          `json:"items,omitempty" gorm:"foreignKey:OrderId"`
	StatusHistory      []CoreOrderStatusHistory `json:"statusHistory,omitempty" gorm:"foreignKey:OrderId"`
	Payments           []CorePayment            `json:"payments,omitempty" gorm:"foreignKey:OrderId"`
	CreatedAt          time.Time                `json:"createdAt" gorm:"autoCreateTime"`
	UpdatedAt          time.Time                `json:"updatedAt" gorm:"autoUpdateTime"`
	DeletedAt          gorm.DeletedAt           `json:"deletedAt" gorm:"index"`
	CreatedUserId      *string                  `json:"createdUserId" gorm:"type:uuid"`
	UpdatedUserId      *string                  `json:"updatedUserId" gorm:"type:uuid"`
	DeletedUserId      *string                  `json:"deletedUserId" gorm:"type:uuid"`
}

func (CoreOrder) TableName() string {
	return "core_order"
}
