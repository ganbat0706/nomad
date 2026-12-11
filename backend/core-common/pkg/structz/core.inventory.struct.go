package structz

// CoreInventoryAdjustInput is the body of POST /core/inventory/adjust. Delta
// moves quantity (positive takes stock in, negative takes it out) and Reason
// is one of purchase, adjust, return or cancel.
type CoreInventoryAdjustInput struct {
	VariantId   string `json:"variantId"`
	WarehouseId string `json:"warehouseId"`
	Delta       int    `json:"delta" example:"10"`
	Reason      string `json:"reason" example:"purchase"`
	Note        string `json:"note"`
}
