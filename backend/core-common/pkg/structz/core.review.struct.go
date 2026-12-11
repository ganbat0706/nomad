package structz

// CoreReviewStatusInput is the body of PUT /core/review/{id}/status.
// Status is pending, approved or rejected; only approved reviews are
// shown in the shop.
type CoreReviewStatusInput struct {
	Status string `json:"status"`
}
