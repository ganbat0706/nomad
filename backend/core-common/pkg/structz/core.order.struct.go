package structz

// CoreOrderStatusUpdateInput is the body of PUT /core/order/{id}/status.
// Status is the status to move to; Note is kept in the status history.
type CoreOrderStatusUpdateInput struct {
	Status string `json:"status" example:"confirmed"`
	Note   string `json:"note"`
}

// CoreOrderCancelInput is the body of DELETE /core/order/{id}; the note is
// optional and is kept in the status history.
type CoreOrderCancelInput struct {
	Note string `json:"note"`
}
