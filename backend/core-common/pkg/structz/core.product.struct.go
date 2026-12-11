package structz

// CoreProductTranslationInput is a product's text in one locale ("mn" or
// "en"). A locale left out of the list is removed.
type CoreProductTranslationInput struct {
	Locale      string `json:"locale" example:"mn"`
	Name        string `json:"name" example:"Ноосон цамц"`
	Description string `json:"description"`
	CareInfo    string `json:"careInfo"`
}

// CoreProductImageInput is one image of a product. Id names an image the
// product already has (it is updated); empty Id adds a new one, and an
// image the list leaves out is removed. VariantId ties the image to one
// variant, so the gallery can swap when a colour is picked.
type CoreProductImageInput struct {
	Id        string  `json:"id"`
	VariantId *string `json:"variantId"`
	Url       string  `json:"url"`
	Alt       string  `json:"alt"`
	SortOrder int     `json:"sortOrder"`
}

// CoreProductOptionValueInput is one value of an option ("XL", "Хар").
// Id names a value the option already has; empty Id adds a new one.
type CoreProductOptionValueInput struct {
	Id        string `json:"id"`
	Value     string `json:"value" example:"XL"`
	Hex       string `json:"hex" example:"#000000"`
	SortOrder int    `json:"sortOrder"`
}

// CoreProductOptionInput is a choice the product is sold by ("Хэмжээ",
// "Өнгө") with its values. An option or value the list leaves out is
// removed, unless a variant still uses it.
type CoreProductOptionInput struct {
	Id        string                        `json:"id"`
	Name      string                        `json:"name" example:"Хэмжээ"`
	SortOrder int                           `json:"sortOrder"`
	Values    []CoreProductOptionValueInput `json:"values"`
}

// CoreProductCreateInput is the body of POST /core/product. Status is
// draft, active or archived; amounts are whole tugriks.
type CoreProductCreateInput struct {
	Slug           string                        `json:"slug" example:"wool-sweater"`
	CategoryId     *string                       `json:"categoryId"`
	Brand          string                        `json:"brand"`
	Status         string                        `json:"status" example:"draft"`
	BasePrice      int64                         `json:"basePrice" example:"289000"`
	CompareAtPrice int64                         `json:"compareAtPrice"`
	IsFeatured     bool                          `json:"isFeatured"`
	Translations   []CoreProductTranslationInput `json:"translations"`
	Images         []CoreProductImageInput       `json:"images"`
	Options        []CoreProductOptionInput      `json:"options"`
}

// CoreProductUpdateInput is the body of PUT /core/product/{id}.
type CoreProductUpdateInput struct {
	Slug           string                        `json:"slug" example:"wool-sweater"`
	CategoryId     *string                       `json:"categoryId"`
	Brand          string                        `json:"brand"`
	Status         string                        `json:"status" example:"active"`
	BasePrice      int64                         `json:"basePrice" example:"289000"`
	CompareAtPrice int64                         `json:"compareAtPrice"`
	IsFeatured     bool                          `json:"isFeatured"`
	Translations   []CoreProductTranslationInput `json:"translations"`
	Images         []CoreProductImageInput       `json:"images"`
	Options        []CoreProductOptionInput      `json:"options"`
}

// CoreProductVariantCreateInput is the body of POST /core/product/variant.
// OptionValueIds holds one value of every option of the product (black,
// XL); the price lives on the variant, not on the product.
type CoreProductVariantCreateInput struct {
	ProductId      string   `json:"productId"`
	Sku            string   `json:"sku" example:"WOOL-SWEATER-BLACK-XL"`
	Price          int64    `json:"price" example:"289000"`
	CompareAtPrice int64    `json:"compareAtPrice"`
	Barcode        string   `json:"barcode"`
	WeightGram     int      `json:"weightGram"`
	IsDisabled     bool     `json:"isDisabled"`
	SortOrder      int      `json:"sortOrder"`
	OptionValueIds []string `json:"optionValueIds"`
}

// CoreProductVariantUpdateInput is the body of PUT
// /core/product/variant/{id}. The variant stays on its product.
type CoreProductVariantUpdateInput struct {
	Sku            string   `json:"sku" example:"WOOL-SWEATER-BLACK-XL"`
	Price          int64    `json:"price" example:"289000"`
	CompareAtPrice int64    `json:"compareAtPrice"`
	Barcode        string   `json:"barcode"`
	WeightGram     int      `json:"weightGram"`
	IsDisabled     bool     `json:"isDisabled"`
	SortOrder      int      `json:"sortOrder"`
	OptionValueIds []string `json:"optionValueIds"`
}

// CoreProductVariantGenerateInput is the body of POST
// /core/product/variant/generate: it creates a variant for every
// combination of the product's option values that has none yet. SkuPrefix
// defaults to the product slug, Price and CompareAtPrice to the product's
// own.
type CoreProductVariantGenerateInput struct {
	ProductId      string `json:"productId"`
	SkuPrefix      string `json:"skuPrefix" example:"WOOL-SWEATER"`
	Price          int64  `json:"price" example:"289000"`
	CompareAtPrice int64  `json:"compareAtPrice"`
}
