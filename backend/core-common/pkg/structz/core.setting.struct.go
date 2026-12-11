package structz

// CoreSettingUpsertInput is the body of PUT /core/setting/{key}. Value is
// kept as jsonb, so a setting can be a string, a number or a whole object.
type CoreSettingUpsertInput struct {
	Value       any    `json:"value" swaggertype:"string"`
	Description string `json:"description"`
}

// CoreShippingMethodCreateInput is the body of POST /core/shipping/method.
// Price is in whole tugriks and FreeAbove is the subtotal from which the
// method costs nothing (0 means it never becomes free).
type CoreShippingMethodCreateInput struct {
	Code          string `json:"code"`
	Name          string `json:"name"`
	Description   string `json:"description"`
	Price         int64  `json:"price"`
	FreeAbove     int64  `json:"freeAbove"`
	EstimatedDays int    `json:"estimatedDays"`
	Zones         any    `json:"zones" swaggertype:"string"`
	SortOrder     int    `json:"sortOrder"`
	IsDisabled    bool   `json:"isDisabled"`
}

// CoreShippingMethodUpdateInput is the body of PUT /core/shipping/method/{id}.
type CoreShippingMethodUpdateInput struct {
	Code          string `json:"code"`
	Name          string `json:"name"`
	Description   string `json:"description"`
	Price         int64  `json:"price"`
	FreeAbove     int64  `json:"freeAbove"`
	EstimatedDays int    `json:"estimatedDays"`
	Zones         any    `json:"zones" swaggertype:"string"`
	SortOrder     int    `json:"sortOrder"`
	IsDisabled    bool   `json:"isDisabled"`
}
