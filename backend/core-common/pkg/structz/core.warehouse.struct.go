package structz

// CoreWarehouseCreateInput is the body of POST /core/warehouse.
type CoreWarehouseCreateInput struct {
	Code      string `json:"code"`
	Name      string `json:"name"`
	Address   string `json:"address"`
	IsDefault bool   `json:"isDefault"`
}

// CoreWarehouseUpdateInput is the body of PUT /core/warehouse/{id}.
type CoreWarehouseUpdateInput struct {
	Code      string `json:"code"`
	Name      string `json:"name"`
	Address   string `json:"address"`
	IsDefault bool   `json:"isDefault"`
}
