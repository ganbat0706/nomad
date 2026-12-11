package models

import "time"

// CoreCouponRedemption records that a coupon was used on an order, with
// the amount it took off. One row per coupon and order. It is a log, so
// it has no updated or deleted columns.
type CoreCouponRedemption struct {
	Id            string      `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	CouponId      string      `json:"couponId" gorm:"type:uuid;not null"`
	OrderId       string      `json:"orderId" gorm:"type:uuid;not null"`
	CustomerId    *string     `json:"customerId" gorm:"type:uuid"`
	Amount        int64       `json:"amount" gorm:"not null;default:0"`
	Coupon        *CoreCoupon `json:"coupon,omitempty" gorm:"foreignKey:CouponId"`
	CreatedAt     time.Time   `json:"createdAt" gorm:"autoCreateTime"`
	CreatedUserId *string     `json:"createdUserId" gorm:"type:uuid"`
}

func (CoreCouponRedemption) TableName() string {
	return "core_coupon_redemption"
}
