package main

import (
	_ "embed"
	"encoding/json"
	"fmt"

	"nomad-core/core-common/pkg/models"

	"gorm.io/gorm"
)

// Каталогийн эх сурвалж нь storefront-ын mock өгөгдөл. Дахин үүсгэх:
//
//	cd apps/web && node --experimental-strip-types scripts/export-catalog.ts
//
//go:embed data/catalog.json
var catalogJSON []byte

type demoColor struct {
	Name  string `json:"name"`
	Value string `json:"value"`
	Hex   string `json:"hex"`
}

type demoVariant struct {
	Sku            string `json:"sku"`
	Color          string `json:"color"`
	Size           string `json:"size"`
	Price          int64  `json:"price"`
	CompareAtPrice int64  `json:"compareAtPrice"`
	Stock          int    `json:"stock"`
}

type demoProduct struct {
	Slug           string        `json:"slug"`
	Name           string        `json:"name"`
	Subtitle       string        `json:"subtitle"`
	Description    string        `json:"description"`
	Details        []string      `json:"details"`
	CategorySlug   string        `json:"categorySlug"`
	Price          int64         `json:"price"`
	CompareAtPrice int64         `json:"compareAtPrice"`
	IsFeatured     bool          `json:"isFeatured"`
	Images         []string      `json:"images"`
	Colors         []demoColor   `json:"colors"`
	Sizes          []string      `json:"sizes"`
	Variants       []demoVariant `json:"variants"`
}

type demoCategory struct {
	Slug        string `json:"slug"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Image       string `json:"image"`
	SortOrder   int    `json:"sortOrder"`
}

type demoCatalog struct {
	Categories []demoCategory `json:"categories"`
	Products   []demoProduct  `json:"products"`
}

// seedCatalog нь ангилал, бараа, сонголт, variant, агуулах, үлдэгдлийг үүсгэнэ.
// Буцаах map-ууд нь slug → id; захиалга үүсгэхэд (orders.go) хэрэглэгдэнэ.
func seedCatalog(tx *gorm.DB) (map[string]string, []models.CoreProductVariant, error) {
	var catalog demoCatalog
	if err := json.Unmarshal(catalogJSON, &catalog); err != nil {
		return nil, nil, fmt.Errorf("catalog.json унших: %w", err)
	}

	categoryIDs, err := seedCategories(tx, catalog.Categories)
	if err != nil {
		return nil, nil, err
	}

	variants, err := seedProducts(tx, catalog.Products, categoryIDs)
	if err != nil {
		return nil, nil, err
	}

	if err := seedWarehousesAndStock(tx, catalog.Products); err != nil {
		return nil, nil, err
	}

	return categoryIDs, variants, nil
}

func seedCategories(tx *gorm.DB, rows []demoCategory) (map[string]string, error) {
	ids := make(map[string]string, len(rows))

	for _, row := range rows {
		var category models.CoreCategory
		// Slug-аар давхардуулахгүй — дахин ажиллуулахад шинэчилнэ, хувилахгүй
		if err := tx.Where(models.CoreCategory{Slug: row.Slug}).
			Assign(models.CoreCategory{SortOrder: row.SortOrder, IsHidden: false}).
			FirstOrCreate(&category).Error; err != nil {
			return nil, fmt.Errorf("ангилал %s: %w", row.Slug, err)
		}
		ids[row.Slug] = category.Id

		var translation models.CoreCategoryTranslation
		if err := tx.Where(models.CoreCategoryTranslation{
			CategoryId: category.Id,
			Locale:     localeEn,
		}).Assign(models.CoreCategoryTranslation{
			Name:        row.Name,
			Description: row.Description,
		}).FirstOrCreate(&translation).Error; err != nil {
			return nil, fmt.Errorf("ангиллын орчуулга %s: %w", row.Slug, err)
		}
	}

	return ids, nil
}

func seedProducts(
	tx *gorm.DB,
	rows []demoProduct,
	categoryIDs map[string]string,
) ([]models.CoreProductVariant, error) {
	all := make([]models.CoreProductVariant, 0, 512)

	for _, row := range rows {
		categoryID, ok := categoryIDs[row.CategorySlug]
		if !ok {
			return nil, fmt.Errorf("бараа %s: ангилал %s олдсонгүй", row.Slug, row.CategorySlug)
		}

		var product models.CoreProduct
		if err := tx.Where(models.CoreProduct{Slug: row.Slug}).
			Assign(models.CoreProduct{
				CategoryId:     &categoryID,
				Brand:          brandName,
				Status:         "active",
				BasePrice:      row.Price,
				CompareAtPrice: row.CompareAtPrice,
				IsFeatured:     row.IsFeatured,
			}).FirstOrCreate(&product).Error; err != nil {
			return nil, fmt.Errorf("бараа %s: %w", row.Slug, err)
		}

		if err := seedProductDetail(tx, product.Id, row); err != nil {
			return nil, err
		}

		variants, err := seedVariants(tx, product.Id, row)
		if err != nil {
			return nil, err
		}
		all = append(all, variants...)
	}

	return all, nil
}

// seedProductDetail нь орчуулга ба зургийг үүсгэнэ.
func seedProductDetail(tx *gorm.DB, productID string, row demoProduct) error {
	description := row.Description
	for _, detail := range row.Details {
		description += "\n• " + detail
	}

	var translation models.CoreProductTranslation
	if err := tx.Where(models.CoreProductTranslation{
		ProductId: productID,
		Locale:    localeEn,
	}).Assign(models.CoreProductTranslation{
		Name:        row.Name,
		Description: description,
	}).FirstOrCreate(&translation).Error; err != nil {
		return fmt.Errorf("барааны орчуулга %s: %w", row.Slug, err)
	}

	for index, url := range row.Images {
		var image models.CoreProductImage
		if err := tx.Where(models.CoreProductImage{
			ProductId: productID,
			Url:       url,
		}).Assign(models.CoreProductImage{
			SortOrder: index,
			Alt:       row.Name,
		}).FirstOrCreate(&image).Error; err != nil {
			return fmt.Errorf("барааны зураг %s: %w", row.Slug, err)
		}
	}

	return nil
}
