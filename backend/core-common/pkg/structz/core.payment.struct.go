package structz

// CorePaymentConfirmInput is the body of POST /core/payment/{id}/confirm.
// The note is optional and is kept in the order's status history.
type CorePaymentConfirmInput struct {
	Note string `json:"note"`
}
