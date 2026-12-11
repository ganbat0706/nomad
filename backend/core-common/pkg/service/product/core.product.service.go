// Package product keeps the catalog products and their variants. A
// product carries its translations, images and options (Хэмжээ, Өнгө);
// what a shopper buys is a CoreProductVariant, and the price lives there.
// Create and update write the whole product in one transaction, so a
// half-saved product never reaches the storefront.
package product

import (
	"errors"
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

// moduleName is the module the change log records products and variants
// under; the admin screen is one ("Бараа").
const moduleName = "product"

// statuses a product may be in.
var statuses = []string{"draft", "active", "archived"}

// ruleError is a rule the request broke, with the message the user sees.
// A transaction returns it so the handler can tell it from a DB failure.
type ruleError struct{ msg string }

func (e ruleError) Error() string { return e.msg }

// ruleMsg is the message of a ruleError, "" for any other error.
func ruleMsg(err error) string {
	var re ruleError
	if errors.As(err, &re) {
		return re.msg
	}
	return ""
}

// GetCoreProductList returns the products of a ListRequest page. Variants
// are left out here (a catalog page would load thousands of rows); ById
// returns them.
func GetCoreProductList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	base := util.ApplyListFilters(database.DB.Model(&models.CoreProduct{}), input, &models.CoreProduct{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreProduct{})
	q = util.ApplyListPagination(q, input)
	var list []models.CoreProduct
	err = q.Preload("Category").Preload("Translations").
		Preload("Images", func(db *gorm.DB) *gorm.DB { return db.Order("sort_order") }).
		Find(&list).Error
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreProductById returns one product with everything the edit screen
// needs: translations, images, options with their values and variants with
// the option values they stand for.
func GetCoreProductById(c *fiber.Ctx) error {
	bySort := func(db *gorm.DB) *gorm.DB { return db.Order("sort_order") }
	var item models.CoreProduct
	err := database.DB.Preload("Category").Preload("Translations").
		Preload("Images", bySort).
		Preload("Options", bySort).Preload("Options.Values", bySort).
		Preload("Variants", bySort).
		Preload("Variants.OptionValues").Preload("Variants.OptionValues.OptionValue").
		Where("id = ?", c.Params("id")).First(&item).Error
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreProduct adds a product with its translations, images and
// options.
func CreateCoreProduct(c *fiber.Ctx) error {
	input := new(structz.CoreProductCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	if msg := checkSlug(slug); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	status, msg := cleanStatus(input.Status)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	translations, msg := cleanTranslations(input.Translations)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreProduct
	if res := database.DB.Where("slug = ?", slug).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил slug-тай бараа бүртгэгдсэн байна")
	}
	categoryId := cleanId(input.CategoryId)
	if msg := checkCategory(categoryId); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreProduct{
		Id:             uuid.NewString(),
		Slug:           slug,
		CategoryId:     categoryId,
		Brand:          strings.TrimSpace(input.Brand),
		Status:         status,
		BasePrice:      input.BasePrice,
		CompareAtPrice: input.CompareAtPrice,
		IsFeatured:     input.IsFeatured,
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit(associations...).Create(&item).Error; err != nil {
			return err
		}
		if err := saveTranslations(tx, item.Id, uid, translations); err != nil {
			return err
		}
		if err := saveImages(tx, item.Id, uid, input.Images); err != nil {
			return err
		}
		return saveOptions(tx, item.Id, uid, input.Options)
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	saved := reload(item.Id)
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionCreate, item.Id, nameOf(saved), nil, saved)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, saved, 1)
}

// UpdateCoreProduct rewrites a product with its translations, images and
// options. An option value a variant still uses cannot be removed.
func UpdateCoreProduct(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreProductUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreProduct
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := reload(id)

	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	if msg := checkSlug(slug); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	status, msg := cleanStatus(input.Status)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	translations, msg := cleanTranslations(input.Translations)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreProduct
	if res := database.DB.Where("slug = ? AND id <> ?", slug, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил slug-тай бараа бүртгэгдсэн байна")
	}
	categoryId := cleanId(input.CategoryId)
	if msg := checkCategory(categoryId); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Slug = slug
	item.CategoryId = categoryId
	item.Brand = strings.TrimSpace(input.Brand)
	item.Status = status
	item.BasePrice = input.BasePrice
	item.CompareAtPrice = input.CompareAtPrice
	item.IsFeatured = input.IsFeatured
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit(associations...).Save(&item).Error; err != nil {
			return err
		}
		if err := saveTranslations(tx, item.Id, uid, translations); err != nil {
			return err
		}
		if err := saveImages(tx, item.Id, uid, input.Images); err != nil {
			return err
		}
		return saveOptions(tx, item.Id, uid, input.Options)
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	saved := reload(id)
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionUpdate, id, nameOf(saved), old, saved)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, saved, 1)
}

// DeleteCoreProduct removes a product that no order holds, with its
// translations, images, options and variants. A product that was ordered
// is kept, so the order still shows what was bought; archive it instead.
func DeleteCoreProduct(c *fiber.Ctx) error {
	id := c.Params("id")
	var item models.CoreProduct
	if err := database.DB.Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := reload(id)
	variantIds := database.DB.Model(&models.CoreProductVariant{}).Select("id").Where("product_id = ?", id)
	var ordered int64
	err := database.DB.Model(&models.CoreOrderItem{}).
		Where("product_id = ? OR variant_id IN (?)", id, variantIds).Count(&ordered).Error
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if ordered > 0 {
		return util.DoErrorResponse(c, false, "Энэ бараа захиалгад орсон тул устгах боломжгүй. Оронд нь статусыг 'archived' болгон архивлана уу")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		var variants []models.CoreProductVariant
		if err := tx.Select("id").Where("product_id = ?", id).Find(&variants).Error; err != nil {
			return err
		}
		for _, v := range variants {
			if err := deleteVariantRows(tx, v.Id, uid); err != nil {
				return err
			}
		}
		var options []models.CoreProductOption
		if err := tx.Preload("Values").Where("product_id = ?", id).Find(&options).Error; err != nil {
			return err
		}
		for _, o := range options {
			if err := deleteOption(tx, o, uid); err != nil {
				return err
			}
		}
		if err := softDelete(tx, &models.CoreProductTranslation{}, "product_id = ?", id, uid); err != nil {
			return err
		}
		if err := softDelete(tx, &models.CoreProductImage{}, "product_id = ?", id, uid); err != nil {
			return err
		}
		return softDelete(tx, &models.CoreProduct{}, "id = ?", id, uid)
	})
	if err != nil {
		if m := ruleMsg(err); m != "" {
			return util.DoErrorResponse(c, false, m)
		}
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionDelete, id, nameOf(old), old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// associations are the fields GORM must not write along with the product
// row; every child table is written by its own helper.
var associations = []string{"Category", "Translations", "Images", "Options", "Variants"}

// checkSlug returns the Mongolian complaint about a slug, "" when it is fine.
func checkSlug(slug string) string {
	if slug == "" {
		return "Барааны slug заавал бөглөнө"
	}
	for _, r := range slug {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			continue
		}
		return "Slug нь зөвхөн латин жижиг үсэг, тоо, зураас (-) агуулна"
	}
	return ""
}

// cleanStatus defaults an empty status to draft and rejects an unknown one.
func cleanStatus(s string) (string, string) {
	status := strings.ToLower(strings.TrimSpace(s))
	if status == "" {
		return "draft", ""
	}
	for _, v := range statuses {
		if status == v {
			return status, ""
		}
	}
	return "", "Барааны статус draft, active, archived гурвын нэг байна"
}

// cleanId turns an empty id into "not set".
func cleanId(id *string) *string {
	if id == nil {
		return nil
	}
	v := strings.TrimSpace(*id)
	if v == "" {
		return nil
	}
	return &v
}

// checkCategory reports whether the category exists.
func checkCategory(categoryId *string) string {
	if categoryId == nil {
		return ""
	}
	var row models.CoreCategory
	if err := database.DB.Select("id").Where("id = ?", *categoryId).First(&row).Error; err != nil {
		return "Ангилал олдсонгүй"
	}
	return ""
}

// cleanTranslations trims the locales a product is given and names what is
// wrong with them, "" when they are fine.
func cleanTranslations(in []structz.CoreProductTranslationInput) ([]structz.CoreProductTranslationInput, string) {
	out := make([]structz.CoreProductTranslationInput, 0, len(in))
	seen := map[string]bool{}
	for _, t := range in {
		locale := strings.ToLower(strings.TrimSpace(t.Locale))
		if locale != "mn" && locale != "en" {
			return nil, "Орчуулгын хэл зөвхөн mn эсвэл en байна"
		}
		if seen[locale] {
			return nil, "Нэг хэлний орчуулга давхардсан байна"
		}
		name := strings.TrimSpace(t.Name)
		if name == "" {
			return nil, "Барааны нэрийг бөглөнө үү"
		}
		seen[locale] = true
		out = append(out, structz.CoreProductTranslationInput{Locale: locale, Name: name,
			Description: strings.TrimSpace(t.Description), CareInfo: strings.TrimSpace(t.CareInfo)})
	}
	if len(out) == 0 {
		return nil, "Барааны нэрийг дор хаяж нэг хэлээр бөглөнө"
	}
	return out, ""
}

// saveTranslations writes the given locales and removes the ones the input
// left out.
func saveTranslations(tx *gorm.DB, productId, uid string, in []structz.CoreProductTranslationInput) error {
	var existing []models.CoreProductTranslation
	if err := tx.Where("product_id = ?", productId).Find(&existing).Error; err != nil {
		return err
	}
	keep := map[string]bool{}
	for _, t := range in {
		keep[t.Locale] = true
		row := models.CoreProductTranslation{Id: uuid.NewString(), ProductId: productId, Locale: t.Locale}
		found := false
		for _, e := range existing {
			if e.Locale == t.Locale {
				row, found = e, true
				break
			}
		}
		row.Name, row.Description, row.CareInfo = t.Name, t.Description, t.CareInfo
		if err := saveRow(tx, &row, found, uid); err != nil {
			return err
		}
	}
	for _, e := range existing {
		if keep[e.Locale] {
			continue
		}
		if err := softDelete(tx, &models.CoreProductTranslation{}, "id = ?", e.Id, uid); err != nil {
			return err
		}
	}
	return nil
}

// saveImages writes the images the input carries and removes the rest.
func saveImages(tx *gorm.DB, productId, uid string, in []structz.CoreProductImageInput) error {
	var existing []models.CoreProductImage
	if err := tx.Where("product_id = ?", productId).Find(&existing).Error; err != nil {
		return err
	}
	keep := map[string]bool{}
	for _, img := range in {
		url := strings.TrimSpace(img.Url)
		if url == "" {
			return ruleError{"Зургийн хаяг (url) хоосон байна"}
		}
		row := models.CoreProductImage{Id: uuid.NewString(), ProductId: productId}
		found := false
		for _, e := range existing {
			if (img.Id != "" && e.Id == img.Id) || (img.Id == "" && e.Url == url) {
				row, found = e, true
				break
			}
		}
		row.Url, row.Alt, row.SortOrder = url, strings.TrimSpace(img.Alt), img.SortOrder
		row.VariantId = cleanId(img.VariantId)
		if err := saveRow(tx, &row, found, uid); err != nil {
			return err
		}
		keep[row.Id] = true
	}
	for _, e := range existing {
		if keep[e.Id] {
			continue
		}
		if err := softDelete(tx, &models.CoreProductImage{}, "id = ?", e.Id, uid); err != nil {
			return err
		}
	}
	return nil
}

// saveOptions writes the product's options with their values and removes
// the ones the input left out.
func saveOptions(tx *gorm.DB, productId, uid string, in []structz.CoreProductOptionInput) error {
	var existing []models.CoreProductOption
	if err := tx.Preload("Values").Where("product_id = ?", productId).Find(&existing).Error; err != nil {
		return err
	}
	keep, names := map[string]bool{}, map[string]bool{}
	for _, oi := range in {
		name := strings.TrimSpace(oi.Name)
		if name == "" {
			return ruleError{"Сонголтын нэрийг бөглөнө үү"}
		}
		opt := models.CoreProductOption{Id: uuid.NewString(), ProductId: productId}
		found := false
		for _, e := range existing {
			if (oi.Id != "" && e.Id == oi.Id) || (oi.Id == "" && strings.EqualFold(e.Name, name)) {
				opt, found = e, true
				break
			}
		}
		if keep[opt.Id] || names[strings.ToLower(name)] {
			return ruleError{"\"" + name + "\" сонголт давхардсан байна"}
		}
		names[strings.ToLower(name)] = true
		opt.Name, opt.SortOrder = name, oi.SortOrder
		values := opt.Values
		opt.Values = nil
		if err := saveRow(tx.Omit("Values"), &opt, found, uid); err != nil {
			return err
		}
		keep[opt.Id] = true
		if err := saveOptionValues(tx, opt.Id, uid, values, oi.Values); err != nil {
			return err
		}
	}
	for _, e := range existing {
		if keep[e.Id] {
			continue
		}
		if err := deleteOption(tx, e, uid); err != nil {
			return err
		}
	}
	return nil
}

// saveOptionValues writes one option's values; a value a variant still
// uses is kept and the request is refused.
func saveOptionValues(tx *gorm.DB, optionId, uid string, existing []models.CoreProductOptionValue, in []structz.CoreProductOptionValueInput) error {
	keep, seen := map[string]bool{}, map[string]bool{}
	for _, vi := range in {
		value := strings.TrimSpace(vi.Value)
		if value == "" {
			return ruleError{"Сонголтын утгыг бөглөнө үү"}
		}
		if seen[strings.ToLower(value)] {
			return ruleError{"\"" + value + "\" сонголтын утга давхардсан байна"}
		}
		seen[strings.ToLower(value)] = true
		row := models.CoreProductOptionValue{Id: uuid.NewString(), OptionId: optionId}
		found := false
		for _, e := range existing {
			if (vi.Id != "" && e.Id == vi.Id) || (vi.Id == "" && strings.EqualFold(e.Value, value)) {
				row, found = e, true
				break
			}
		}
		if keep[row.Id] {
			return ruleError{"\"" + value + "\" сонголтын утга давхардсан байна"}
		}
		row.Value, row.Hex, row.SortOrder = value, strings.TrimSpace(vi.Hex), vi.SortOrder
		if err := saveRow(tx, &row, found, uid); err != nil {
			return err
		}
		keep[row.Id] = true
	}
	for _, e := range existing {
		if keep[e.Id] {
			continue
		}
		if err := deleteOptionValue(tx, e, uid); err != nil {
			return err
		}
	}
	return nil
}

// deleteOption removes an option with all of its values.
func deleteOption(tx *gorm.DB, opt models.CoreProductOption, uid string) error {
	for _, v := range opt.Values {
		if err := deleteOptionValue(tx, v, uid); err != nil {
			return err
		}
	}
	return softDelete(tx, &models.CoreProductOption{}, "id = ?", opt.Id, uid)
}

// deleteOptionValue removes a value no variant stands for.
func deleteOptionValue(tx *gorm.DB, v models.CoreProductOptionValue, uid string) error {
	used, err := valuesInUse(tx, []string{v.Id})
	if err != nil {
		return err
	}
	if used {
		return ruleError{"\"" + v.Value + "\" сонголтыг ашиглаж буй хувилбар байгаа тул хасах боломжгүй"}
	}
	return softDelete(tx, &models.CoreProductOptionValue{}, "id = ?", v.Id, uid)
}

// valuesInUse reports whether a live variant stands for one of the values.
func valuesInUse(tx *gorm.DB, valueIds []string) (bool, error) {
	if len(valueIds) == 0 {
		return false, nil
	}
	var n int64
	err := tx.Table("core_variant_option_value vov").
		Joins("JOIN core_product_variant v ON v.id = vov.variant_id AND v.deleted_at IS NULL").
		Where("vov.option_value_id IN ?", valueIds).Count(&n).Error
	return n > 0, err
}

// saveRow creates or updates row and stamps who did it.
func saveRow(tx *gorm.DB, row any, exists bool, uid string) error {
	stampUser(row, exists, uid)
	if exists {
		return tx.Save(row).Error
	}
	return tx.Create(row).Error
}

// stampUser fills the created (new row) or updated user of a child row.
func stampUser(row any, exists bool, uid string) {
	if uid == "" {
		return
	}
	var created, updated **string
	switch r := row.(type) {
	case *models.CoreProductTranslation:
		created, updated = &r.CreatedUserId, &r.UpdatedUserId
	case *models.CoreProductImage:
		created, updated = &r.CreatedUserId, &r.UpdatedUserId
	case *models.CoreProductOption:
		created, updated = &r.CreatedUserId, &r.UpdatedUserId
	case *models.CoreProductOptionValue:
		created, updated = &r.CreatedUserId, &r.UpdatedUserId
	case *models.CoreProductVariant:
		created, updated = &r.CreatedUserId, &r.UpdatedUserId
	default:
		return
	}
	if exists {
		*updated = &uid
		return
	}
	*created = &uid
}

// softDelete marks who deleted the matching rows and soft-deletes them.
func softDelete(tx *gorm.DB, model any, where string, arg any, uid string) error {
	if uid != "" {
		if err := tx.Model(model).Where(where, arg).Update("deleted_user_id", uid).Error; err != nil {
			return err
		}
	}
	return tx.Where(where, arg).Delete(model).Error
}

// reload reads a product back with everything the response shows.
func reload(id string) models.CoreProduct {
	bySort := func(db *gorm.DB) *gorm.DB { return db.Order("sort_order") }
	var item models.CoreProduct
	_ = database.DB.Preload("Category").Preload("Translations").
		Preload("Images", bySort).
		Preload("Options", bySort).Preload("Options.Values", bySort).
		Preload("Variants", bySort).Preload("Variants.OptionValues").
		Where("id = ?", id).First(&item).Error
	return item
}

// nameOf is what the change log shows for a product: its Mongolian name,
// else any name it has, else its slug.
func nameOf(item models.CoreProduct) string {
	for _, t := range item.Translations {
		if t.Locale == "mn" && t.Name != "" {
			return t.Name
		}
	}
	for _, t := range item.Translations {
		if t.Name != "" {
			return t.Name
		}
	}
	return item.Slug
}
