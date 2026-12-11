// Package structz holds request and response DTOs.
package structz

// Filter narrows a list. FieldName is camelCase (the JSON name); Operation is
// one of = != < > <= >= like in notin between isnull notnull.
type Filter struct {
	FieldName string `json:"fieldName" example:"tab"`
	Operation string `json:"operation" example:"="`
	Value     any    `json:"value" swaggertype:"string" example:"trTruck"`
}

// Sort orders a list; SortType is asc or desc.
type Sort struct {
	FieldName string `json:"fieldName" example:"pol"`
	SortType  string `json:"sortType" example:"asc"`
}

// ListRequest is the body of every POST …/list endpoint. PageSize 0 returns
// every row.
type ListRequest struct {
	Filter   []Filter `json:"filter"`
	PageNo   int      `json:"pageNo" example:"1"`
	PageSize int      `json:"pageSize" example:"20"`
	Sort     Sort     `json:"sort"`
	Preloads []string `json:"preloads" swaggerignore:"true"`
}
