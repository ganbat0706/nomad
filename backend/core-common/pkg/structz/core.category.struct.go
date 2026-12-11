package structz

// CoreCategoryTranslationInput is a category's text in one locale ("mn" or
// "en"). Create and update carry every locale the category should keep; a
// locale left out of the list is removed.
type CoreCategoryTranslationInput struct {
	Locale      string `json:"locale" example:"mn"`
	Name        string `json:"name" example:"Эмэгтэй"`
	Description string `json:"description"`
}

// CoreCategoryCreateInput is the body of POST /core/category.
type CoreCategoryCreateInput struct {
	Slug         string                         `json:"slug" example:"women"`
	ParentId     *string                        `json:"parentId"`
	SortOrder    int                            `json:"sortOrder" example:"10"`
	IsHidden     bool                           `json:"isHidden"`
	ImageUrl     string                         `json:"imageUrl"`
	Translations []CoreCategoryTranslationInput `json:"translations"`
}

// CoreCategoryUpdateInput is the body of PUT /core/category/{id}.
type CoreCategoryUpdateInput struct {
	Slug         string                         `json:"slug" example:"women"`
	ParentId     *string                        `json:"parentId"`
	SortOrder    int                            `json:"sortOrder" example:"10"`
	IsHidden     bool                           `json:"isHidden"`
	ImageUrl     string                         `json:"imageUrl"`
	Translations []CoreCategoryTranslationInput `json:"translations"`
}
