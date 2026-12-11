package main

import (
	"fmt"
	"strings"

	"nomad-core/core-common/pkg/models"

	"gorm.io/gorm"
)

const (
	optionColor = "Color"
	optionSize  = "Size"
)

// seedVariants нь барааны Color/Size сонголт, тэдгээрийн утга, variant бүр,
// variant ↔ утгын холбоосыг үүсгэнэ.
func seedVariants(
	tx *gorm.DB,
	productID string,
	row demoProduct,
) ([]models.CoreProductVariant, error) {
	colorValues, err := seedOption(tx, productID, optionColor, 0, func() []optionInput {
		inputs := make([]optionInput, 0, len(row.Colors))
		for index, color := range row.Colors {
			inputs = append(inputs, optionInput{
				key:   color.value(),
				label: color.Name,
				hex:   color.Hex,
				order: index,
			})
		}
		return inputs
	}())
	if err != nil {
		return nil, fmt.Errorf("бараа %s өнгө: %w", row.Slug, err)
	}

	sizeValues, err := seedOption(tx, productID, optionSize, 1, func() []optionInput {
		inputs := make([]optionInput, 0, len(row.Sizes))
		for index, size := range row.Sizes {
			inputs = append(inputs, optionInput{
				key:   size,
				label: strings.ToUpper(size),
				order: index,
			})
		}
		return inputs
	}())
	if err != nil {
		return nil, fmt.Errorf("бараа %s хэмжээ: %w", row.Slug, err)
	}

	created := make([]models.CoreProductVariant, 0, len(row.Variants))

	for index, source := range row.Variants {
		var variant models.CoreProductVariant
		// SKU давтагдахгүй тул идемпотентын түлхүүр нь энэ
		if err := tx.Where(models.CoreProductVariant{Sku: source.Sku}).
			Assign(models.CoreProductVariant{
				ProductId:      productID,
				Price:          source.Price,
				CompareAtPrice: source.CompareAtPrice,
				SortOrder:      index,
			}).FirstOrCreate(&variant).Error; err != nil {
			return nil, fmt.Errorf("variant %s: %w", source.Sku, err)
		}

		for _, valueID := range []string{colorValues[source.Color], sizeValues[source.Size]} {
			if valueID == "" {
				continue
			}
			var link models.CoreVariantOptionValue
			if err := tx.Where(models.CoreVariantOptionValue{
				VariantId:     variant.Id,
				OptionValueId: valueID,
			}).FirstOrCreate(&link).Error; err != nil {
				return nil, fmt.Errorf("variant холбоос %s: %w", source.Sku, err)
			}
		}

		created = append(created, variant)
	}

	return created, nil
}

type optionInput struct {
	key   string
	label string
	hex   string
	order int
}

// seedOption нь нэг сонголт (Color эсвэл Size) ба түүний утгуудыг үүсгээд
// түлхүүр → optionValueId map буцаана.
func seedOption(
	tx *gorm.DB,
	productID string,
	name string,
	sortOrder int,
	inputs []optionInput,
) (map[string]string, error) {
	var option models.CoreProductOption
	if err := tx.Where(models.CoreProductOption{ProductId: productID, Name: name}).
		Assign(models.CoreProductOption{SortOrder: sortOrder}).
		FirstOrCreate(&option).Error; err != nil {
		return nil, err
	}

	ids := make(map[string]string, len(inputs))
	for _, input := range inputs {
		var value models.CoreProductOptionValue
		if err := tx.Where(models.CoreProductOptionValue{
			OptionId: option.Id,
			Value:    input.label,
		}).Assign(models.CoreProductOptionValue{
			Hex:       input.hex,
			SortOrder: input.order,
		}).FirstOrCreate(&value).Error; err != nil {
			return nil, err
		}
		ids[input.key] = value.Id
	}

	return ids, nil
}

// value нь storefront-ын өнгөний түлхүүр (variant.color үүнтэй таарна).
func (c demoColor) value() string { return c.Value }

// seedWarehousesAndStock нь 2 агуулах үүсгээд variant бүрийн үлдэгдлийг
// тараана: storefront-ын stock-ийн 70% нь төвд, 30% нь Дархан.
func seedWarehousesAndStock(tx *gorm.DB, rows []demoProduct) error {
	central, err := upsertWarehouse(tx, "WH-UB", "REDLINE Central", "[TBD] Ulaanbaatar", true)
	if err != nil {
		return err
	}
	darkhan, err := upsertWarehouse(tx, "WH-DH", "REDLINE Darkhan", "[TBD] Darkhan", false)
	if err != nil {
		return err
	}

	for _, row := range rows {
		for _, source := range row.Variants {
			var variant models.CoreProductVariant
			if err := tx.Where("sku = ?", source.Sku).First(&variant).Error; err != nil {
				return fmt.Errorf("үлдэгдэл: variant %s олдсонгүй: %w", source.Sku, err)
			}

			darkhanQty := source.Stock * 3 / 10
			if err := upsertInventory(tx, variant.Id, central, source.Stock-darkhanQty); err != nil {
				return err
			}
			if err := upsertInventory(tx, variant.Id, darkhan, darkhanQty); err != nil {
				return err
			}
		}
	}

	return nil
}

func upsertWarehouse(tx *gorm.DB, code, name, address string, isDefault bool) (string, error) {
	var warehouse models.CoreWarehouse
	if err := tx.Where(models.CoreWarehouse{Code: code}).
		Assign(models.CoreWarehouse{Name: name, Address: address, IsDefault: isDefault}).
		FirstOrCreate(&warehouse).Error; err != nil {
		return "", fmt.Errorf("агуулах %s: %w", code, err)
	}
	return warehouse.Id, nil
}

func upsertInventory(tx *gorm.DB, variantID, warehouseID string, quantity int) error {
	var inventory models.CoreInventory
	if err := tx.Where(models.CoreInventory{
		VariantId:   variantID,
		WarehouseId: warehouseID,
	}).Assign(models.CoreInventory{Quantity: quantity}).
		FirstOrCreate(&inventory).Error; err != nil {
		return fmt.Errorf("үлдэгдэл %s: %w", variantID, err)
	}
	return nil
}
