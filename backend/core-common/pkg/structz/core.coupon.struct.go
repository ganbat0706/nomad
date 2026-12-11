package structz

import "time"

// CoreCouponCreateInput is the body of POST /core/coupon. Code is kept in
// upper case; Type is percent, fixed or free_shipping. Value is the
// percentage (0-100) for percent and whole tugriks for fixed.
type CoreCouponCreateInput struct {
	Code        string     `json:"code"`
	Type        string     `json:"type"`
	Value       int64      `json:"value"`
	MinSubtotal int64      `json:"minSubtotal"`
	StartsAt    *time.Time `json:"startsAt"`
	EndsAt      *time.Time `json:"endsAt"`
	UsageLimit  int        `json:"usageLimit"`
	IsDisabled  bool       `json:"isDisabled"`
}

// CoreCouponUpdateInput is the body of PUT /core/coupon/{id}. UsedCount is
// not taken from the client; the shop keeps it up to date.
type CoreCouponUpdateInput struct {
	Code        string     `json:"code"`
	Type        string     `json:"type"`
	Value       int64      `json:"value"`
	MinSubtotal int64      `json:"minSubtotal"`
	StartsAt    *time.Time `json:"startsAt"`
	EndsAt      *time.Time `json:"endsAt"`
	UsageLimit  int        `json:"usageLimit"`
	IsDisabled  bool       `json:"isDisabled"`
}
