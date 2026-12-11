package structz

// CoreCustomerUpdateInput is the body of PUT /core/customer/{id}. Every
// field is optional; a nil field is left as it is. Staff may not change a
// customer's password or e-mail here.
type CoreCustomerUpdateInput struct {
	Name       *string `json:"name"`
	Phone      *string `json:"phone"`
	IsDisabled *bool   `json:"isDisabled"`
}
