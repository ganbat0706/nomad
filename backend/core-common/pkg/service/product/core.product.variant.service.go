package product

import (
	"sort"
	"strconv"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// maxGeneratedVariants caps one generate call, so a product with many
// options cannot create thousands of rows by accident.
const maxGeneratedVariants = 200

// GetCoreProductVariantList returns the variants of a ListRequest page.
// Filter by productId to get the variants of one product.
func GetCoreProductVariantList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	base := util.ApplyListFilters(database.DB.Model(&models.CoreProductVariant{}), input, &models.CoreProductVariant{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "sort_order", &models.CoreProductVariant{})
	q = util.ApplyListPagination(q, input)
	var list []models.CoreProductVariant
	err = q.Preload("OptionValues").Preload("OptionValues.OptionValue").Find(&list).Error
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// CreateCoreProductVariant adds one variant of a product: one value of
// every option it is sold by, with its own SKU and price.
func CreateCoreProductVariant(c *fiber.Ctx) error {
	input := new(structz.CoreProductVariantCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var product models.CoreProduct
	if err := database.DB.Where("id = ?", strings.TrimSpace(input.ProductId)).First(&product).Error; err != nil {
		return util.DoErrorResponse(c, false, "Бараа олдсонгүй")
	}
	sku := strings.ToUpper(strings.TrimSpace(input.Sku))
	if sku == "" {
		return util.DoErrorResponse(c, false, "Хувилбарын SKU заавал бөглөнө")
	}
	var dup models.CoreProductVariant
	if res := database.DB.Where("sku = ?", sku).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил SKU-тай хувилбар бүртгэгдсэн байна")
	}
	valueIds, msg := checkOptionValues(product.Id, input.OptionValueIds)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	taken, err := combinations(product.Id)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if taken[comboKey(valueIds)] != "" {
		return util.DoErrorResponse(c, false, "Энэ сонголтын хослолтой хувилбар аль хэдийн бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreProductVariant{
		Id:             uuid.NewString(),
		ProductId:      product.Id,
		Sku:            sku,
		Price:          priceOr(input.Price, product.BasePrice),
		CompareAtPrice: priceOr(input.CompareAtPrice, product.CompareAtPrice),
		Barcode:        strings.TrimSpace(input.Barcode),
		WeightGram:     input.WeightGram,
		IsDisabled:     input.IsDisabled,
		SortOrder:      input.SortOrder,
	}
	stampUser(&item, false, uid)
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Product", "OptionValues", "Images", "Inventories").Create(&item).Error; err != nil {
			return err
		}
		return saveVariantOptionValues(tx, item.Id, valueIds)
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	saved := reloadVariant(item.Id)
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionCreate, item.Id, item.Sku, nil, saved)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, saved, 1)
}

// UpdateCoreProductVariant changes a variant. optionValueIds left out of
// the body keeps the combination the variant already stands for.
func UpdateCoreProductVariant(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreProductVariantUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreProductVariant
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := reloadVariant(id)
	sku := strings.ToUpper(strings.TrimSpace(input.Sku))
	if sku == "" {
		return util.DoErrorResponse(c, false, "Хувилбарын SKU заавал бөглөнө")
	}
	var dup models.CoreProductVariant
	if res := database.DB.Where("sku = ? AND id <> ?", sku, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил SKU-тай хувилбар бүртгэгдсэн байна")
	}
	var valueIds []string
	if input.OptionValueIds != nil {
		var msg string
		if valueIds, msg = checkOptionValues(item.ProductId, input.OptionValueIds); msg != "" {
			return util.DoErrorResponse(c, false, msg)
		}
		taken, err := combinations(item.ProductId)
		if err != nil {
			return util.DoErrorResponse(c, false, constant.MessageCommonError)
		}
		if other := taken[comboKey(valueIds)]; other != "" && other != id {
			return util.DoErrorResponse(c, false, "Энэ сонголтын хослолтой хувилбар аль хэдийн бүртгэгдсэн байна")
		}
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Sku = sku
	item.Price = input.Price
	item.CompareAtPrice = input.CompareAtPrice
	item.Barcode = strings.TrimSpace(input.Barcode)
	item.WeightGram = input.WeightGram
	item.IsDisabled = input.IsDisabled
	item.SortOrder = input.SortOrder
	stampUser(&item, true, uid)
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Product", "OptionValues", "Images", "Inventories").Save(&item).Error; err != nil {
			return err
		}
		if input.OptionValueIds == nil {
			return nil
		}
		if err := tx.Where("variant_id = ?", item.Id).Delete(&models.CoreVariantOptionValue{}).Error; err != nil {
			return err
		}
		return saveVariantOptionValues(tx, item.Id, valueIds)
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	saved := reloadVariant(id)
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionUpdate, id, item.Sku, old, saved)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, saved, 1)
}

// DeleteCoreProductVariant removes a variant no order holds. An ordered
// variant stays, so the order still shows what was bought.
func DeleteCoreProductVariant(c *fiber.Ctx) error {
	id := c.Params("id")
	var item models.CoreProductVariant
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := reloadVariant(id)
	var ordered int64
	if err := database.DB.Model(&models.CoreOrderItem{}).Where("variant_id = ?", id).Count(&ordered).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if ordered > 0 {
		return util.DoErrorResponse(c, false, "Энэ хувилбар захиалгад орсон тул устгах боломжгүй. Оронд нь идэвхгүй (isDisabled) болгоно уу")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	err := database.DB.Transaction(func(tx *gorm.DB) error { return deleteVariantRows(tx, id, uid) })
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionDelete, id, item.Sku, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// GenerateCoreProductVariants creates a variant for every combination of
// the product's option values that has none yet (Хэмжээ S/M/L × Өнгө
// Хар/Цагаан → 6). Combinations that already exist are left alone, so the
// call can be repeated after a new value is added.
func GenerateCoreProductVariants(c *fiber.Ctx) error {
	input := new(structz.CoreProductVariantGenerateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	bySort := func(db *gorm.DB) *gorm.DB { return db.Order("sort_order") }
	var product models.CoreProduct
	err := database.DB.Preload("Options", bySort).Preload("Options.Values", bySort).
		Where("id = ?", strings.TrimSpace(input.ProductId)).First(&product).Error
	if err != nil {
		return util.DoErrorResponse(c, false, "Бараа олдсонгүй")
	}
	if len(product.Options) == 0 {
		return util.DoErrorResponse(c, false, "Барааны сонголт (Хэмжээ, Өнгө) тодорхойлоогүй тул хувилбар үүсгэх боломжгүй")
	}
	for _, o := range product.Options {
		if len(o.Values) == 0 {
			return util.DoErrorResponse(c, false, "\""+o.Name+"\" сонголтод утга оруулаагүй байна")
		}
	}
	combos := optionCombos(product.Options)
	if len(combos) > maxGeneratedVariants {
		return util.DoErrorResponse(c, false, "Сонголтын хослол хэт олон байна. Сонголтын утгуудаа цөөрүүлнэ үү")
	}
	taken, err := combinations(product.Id)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	prefix := strings.ToUpper(strings.TrimSpace(input.SkuPrefix))
	if prefix == "" {
		prefix = strings.ToUpper(product.Slug)
	}
	var maxSort int
	database.DB.Model(&models.CoreProductVariant{}).Where("product_id = ?", product.Id).
		Select("COALESCE(MAX(sort_order), 0)").Scan(&maxSort)

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	var created []models.CoreProductVariant
	used := map[string]bool{}
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		for _, combo := range combos {
			ids := make([]string, len(combo))
			parts := make([]string, len(combo))
			for i, v := range combo {
				ids[i], parts[i] = v.Id, skuPart(v.Value)
			}
			if taken[comboKey(ids)] != "" {
				continue
			}
			sku, err := uniqueSku(tx, prefix+"-"+strings.Join(parts, "-"), used)
			if err != nil {
				return err
			}
			maxSort++
			item := models.CoreProductVariant{
				Id:             uuid.NewString(),
				ProductId:      product.Id,
				Sku:            sku,
				Price:          priceOr(input.Price, product.BasePrice),
				CompareAtPrice: priceOr(input.CompareAtPrice, product.CompareAtPrice),
				SortOrder:      maxSort,
			}
			stampUser(&item, false, uid)
			if err := tx.Omit("Product", "OptionValues", "Images", "Inventories").Create(&item).Error; err != nil {
				return err
			}
			if err := saveVariantOptionValues(tx, item.Id, ids); err != nil {
				return err
			}
			created = append(created, item)
		}
		return nil
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	if len(created) == 0 {
		return util.DoSuccessResponse(c, true, "Шинээр үүсгэх хослол алга — бүх хувилбар бүртгэгдсэн байна", created, 0)
	}
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionCreate, product.Id, nameOf(product), nil, created)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, created, int64(len(created)))
}

// checkOptionValues keeps the values that belong to the product's options,
// one of every option, and names what is wrong, "" when they are fine.
func checkOptionValues(productId string, valueIds []string) ([]string, string) {
	var options []models.CoreProductOption
	if err := database.DB.Preload("Values").Where("product_id = ?", productId).Find(&options).Error; err != nil {
		return nil, "Барааны сонголтыг уншиж чадсангүй"
	}
	optionOf := map[string]string{}
	for _, o := range options {
		for _, v := range o.Values {
			optionOf[v.Id] = o.Id
		}
	}
	out := make([]string, 0, len(valueIds))
	seen := map[string]bool{}
	for _, raw := range valueIds {
		id := strings.TrimSpace(raw)
		optionId, ok := optionOf[id]
		if !ok {
			return nil, "Сонголтын утга энэ бараанд хамаарахгүй байна"
		}
		if seen[optionId] {
			return nil, "Нэг сонголтоос зөвхөн нэг утга сонгоно"
		}
		seen[optionId] = true
		out = append(out, id)
	}
	if len(out) != len(options) {
		return nil, "Сонголт бүрээс нэг утга сонгоно уу"
	}
	return out, ""
}

// combinations maps the option-value combination of every live variant of
// the product to that variant's id.
func combinations(productId string) (map[string]string, error) {
	var variants []models.CoreProductVariant
	if err := database.DB.Preload("OptionValues").Where("product_id = ?", productId).Find(&variants).Error; err != nil {
		return nil, err
	}
	out := make(map[string]string, len(variants))
	for _, v := range variants {
		ids := make([]string, len(v.OptionValues))
		for i, ov := range v.OptionValues {
			ids[i] = ov.OptionValueId
		}
		out[comboKey(ids)] = v.Id
	}
	return out, nil
}

// comboKey names one combination of option values, whatever their order.
func comboKey(valueIds []string) string {
	ids := append([]string{}, valueIds...)
	sort.Strings(ids)
	return strings.Join(ids, "|")
}

// optionCombos is every combination of one value of each option, in
// option order.
func optionCombos(options []models.CoreProductOption) [][]models.CoreProductOptionValue {
	out := [][]models.CoreProductOptionValue{{}}
	for _, o := range options {
		next := make([][]models.CoreProductOptionValue, 0, len(out)*len(o.Values))
		for _, row := range out {
			for _, v := range o.Values {
				next = append(next, append(append([]models.CoreProductOptionValue{}, row...), v))
			}
		}
		out = next
		if len(out) > maxGeneratedVariants {
			return out
		}
	}
	return out
}

// saveVariantOptionValues writes the link rows of a variant.
func saveVariantOptionValues(tx *gorm.DB, variantId string, valueIds []string) error {
	for _, id := range valueIds {
		row := models.CoreVariantOptionValue{Id: uuid.NewString(), VariantId: variantId, OptionValueId: id}
		if err := tx.Omit("OptionValue").Create(&row).Error; err != nil {
			return err
		}
	}
	return nil
}

// deleteVariantRows removes a variant with its link rows and lets its
// images stay on the product.
func deleteVariantRows(tx *gorm.DB, variantId, uid string) error {
	if err := tx.Where("variant_id = ?", variantId).Delete(&models.CoreVariantOptionValue{}).Error; err != nil {
		return err
	}
	err := tx.Model(&models.CoreProductImage{}).Where("variant_id = ?", variantId).
		Update("variant_id", gorm.Expr("NULL")).Error
	if err != nil {
		return err
	}
	return softDelete(tx, &models.CoreProductVariant{}, "id = ?", variantId, uid)
}

// uniqueSku is base, or base with a number, when another variant already
// holds it.
func uniqueSku(tx *gorm.DB, base string, used map[string]bool) (string, error) {
	base = cutSku(base, 64)
	candidate := base
	for i := 2; i <= 99; i++ {
		var n int64
		if err := tx.Model(&models.CoreProductVariant{}).Where("sku = ?", candidate).Count(&n).Error; err != nil {
			return "", err
		}
		if n == 0 && !used[candidate] {
			used[candidate] = true
			return candidate, nil
		}
		suffix := "-" + strconv.Itoa(i)
		candidate = cutSku(base, 64-len(suffix)) + suffix
	}
	return "", ruleError{"SKU давхардсаар байна. SKU-ийн угтварыг солино уу"}
}

// cutSku shortens a SKU to n characters (skuPart keeps it to A-Z, 0-9
// and "-", so a byte is a character here).
func cutSku(s string, n int) string {
	if n < 1 {
		n = 1
	}
	if len(s) <= n {
		return s
	}
	return strings.TrimRight(s[:n], "-")
}

// skuPart turns an option value into the SKU part that stands for it.
func skuPart(value string) string {
	var b strings.Builder
	for _, r := range strings.ToUpper(strings.TrimSpace(value)) {
		switch {
		case (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9'):
			b.WriteRune(r)
		case r == ' ' || r == '-' || r == '_':
			b.WriteByte('-')
		}
	}
	part := strings.Trim(b.String(), "-")
	if part == "" {
		return "V"
	}
	return part
}

// priceOr falls back to the product's price when none is given.
func priceOr(given, fallback int64) int64 {
	if given > 0 {
		return given
	}
	return fallback
}

// reloadVariant reads a variant back with the option values it stands for.
func reloadVariant(id string) models.CoreProductVariant {
	var item models.CoreProductVariant
	_ = database.DB.Preload("OptionValues").Preload("OptionValues.OptionValue").
		Where("id = ?", id).First(&item).Error
	return item
}
