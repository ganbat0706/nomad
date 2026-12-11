// Package category keeps the catalog categories: the tree the storefront
// menu is built from, with one translation row per locale. A category is
// never hard-deleted and never deleted while products or child categories
// still point at it.
package category

import (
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

// maxTreeDepth caps the walk up the parent chain, so a tree that already
// holds a loop cannot hang the request.
const maxTreeDepth = 50

// moduleName is the module the change log records these rows under.
const moduleName = "category"

// GetCoreCategoryList returns the categories of a ListRequest page.
func GetCoreCategoryList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	base := util.ApplyListFilters(database.DB.Model(&models.CoreCategory{}), input, &models.CoreCategory{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "sort_order", &models.CoreCategory{})
	q = util.ApplyListPagination(q, input)
	var list []models.CoreCategory
	if err := q.Preload("Translations").Preload("Parent").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreCategoryById returns one category with its translations, its
// parent and its direct children.
func GetCoreCategoryById(c *fiber.Ctx) error {
	var item models.CoreCategory
	err := database.DB.Preload("Translations").Preload("Parent").
		Preload("Children", func(db *gorm.DB) *gorm.DB { return db.Order("sort_order") }).
		Where("id = ?", c.Params("id")).First(&item).Error
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreCategory adds a category with its translations.
func CreateCoreCategory(c *fiber.Ctx) error {
	input := new(structz.CoreCategoryCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	slug := cleanSlug(input.Slug)
	if msg := checkSlug(slug); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	translations, msg := cleanTranslations(input.Translations)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreCategory
	if res := database.DB.Where("slug = ?", slug).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил slug-тай ангилал бүртгэгдсэн байна")
	}
	parentId := cleanParent(input.ParentId)
	if msg := checkParent(parentId); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreCategory{
		Id:        uuid.NewString(),
		Slug:      slug,
		ParentId:  parentId,
		SortOrder: input.SortOrder,
		IsHidden:  input.IsHidden,
		ImageUrl:  strings.TrimSpace(input.ImageUrl),
	}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&item).Error; err != nil {
			return err
		}
		return saveTranslations(tx, item.Id, uid, translations)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	_ = database.DB.Preload("Translations").Where("id = ?", item.Id).First(&item).Error
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionCreate, item.Id, nameOf(item), nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreCategory changes a category and rewrites its translations.
func UpdateCoreCategory(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreCategoryUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreCategory
	if err := database.DB.Preload("Translations").Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	slug := cleanSlug(input.Slug)
	if msg := checkSlug(slug); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	translations, msg := cleanTranslations(input.Translations)
	if msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreCategory
	if res := database.DB.Where("slug = ? AND id <> ?", slug, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ижил slug-тай ангилал бүртгэгдсэн байна")
	}
	parentId := cleanParent(input.ParentId)
	if msg := checkParent(parentId); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	if parentId != nil && (*parentId == id || loops(id, parentId)) {
		return util.DoErrorResponse(c, false, "Ангиллыг өөрийнх нь дэд ангилал дор байрлуулах боломжгүй")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Slug = slug
	item.ParentId = parentId
	item.SortOrder = input.SortOrder
	item.IsHidden = input.IsHidden
	item.ImageUrl = strings.TrimSpace(input.ImageUrl)
	item.Translations = nil
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Translations", "Parent", "Children").Save(&item).Error; err != nil {
			return err
		}
		return saveTranslations(tx, item.Id, uid, translations)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	_ = database.DB.Preload("Translations").Where("id = ?", item.Id).First(&item).Error
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionUpdate, item.Id, nameOf(item), old, item)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, item, 1)
}

// DeleteCoreCategory removes a category that nothing else uses, together
// with its translations.
func DeleteCoreCategory(c *fiber.Ctx) error {
	id := c.Params("id")
	var item models.CoreCategory
	if err := database.DB.Preload("Translations").Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	var children int64
	if err := database.DB.Model(&models.CoreCategory{}).Where("parent_id = ?", id).Count(&children).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if children > 0 {
		return util.DoErrorResponse(c, false, "Энэ ангилалд дэд ангилал байгаа тул устгах боломжгүй")
	}
	var products int64
	if err := database.DB.Model(&models.CoreProduct{}).Where("category_id = ?", id).Count(&products).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	if products > 0 {
		return util.DoErrorResponse(c, false, "Энэ ангилалд бараа байгаа тул устгах боломжгүй")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := markDeletedUser(tx, &models.CoreCategoryTranslation{}, "category_id = ?", id, uid); err != nil {
			return err
		}
		if err := tx.Where("category_id = ?", id).Delete(&models.CoreCategoryTranslation{}).Error; err != nil {
			return err
		}
		if err := markDeletedUser(tx, &models.CoreCategory{}, "id = ?", id, uid); err != nil {
			return err
		}
		return tx.Where("id = ?", id).Delete(&models.CoreCategory{}).Error
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, moduleName, util.ModuleLogActionDelete, item.Id, nameOf(item), item, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// cleanSlug lowercases and trims a slug.
func cleanSlug(s string) string { return strings.ToLower(strings.TrimSpace(s)) }

// checkSlug returns the Mongolian complaint about a slug, "" when it is fine.
func checkSlug(slug string) string {
	if slug == "" {
		return "Ангиллын slug заавал бөглөнө"
	}
	for _, r := range slug {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			continue
		}
		return "Slug нь зөвхөн латин жижиг үсэг, тоо, зураас (-) агуулна"
	}
	return ""
}

// cleanParent turns an empty parent id into "no parent".
func cleanParent(parentId *string) *string {
	if parentId == nil {
		return nil
	}
	id := strings.TrimSpace(*parentId)
	if id == "" {
		return nil
	}
	return &id
}

// checkParent reports whether the parent exists.
func checkParent(parentId *string) string {
	if parentId == nil {
		return ""
	}
	var parent models.CoreCategory
	if err := database.DB.Select("id").Where("id = ?", *parentId).First(&parent).Error; err != nil {
		return "Эцэг ангилал олдсонгүй"
	}
	return ""
}

// loops reports whether putting id under parentId would close a circle.
func loops(id string, parentId *string) bool {
	next := parentId
	for i := 0; i < maxTreeDepth && next != nil; i++ {
		if *next == id {
			return true
		}
		var row models.CoreCategory
		if err := database.DB.Select("id", "parent_id").Where("id = ?", *next).First(&row).Error; err != nil {
			return false
		}
		next = row.ParentId
	}
	return false
}

// cleanTranslations trims the locales a category is given and names what is
// wrong with them, "" when they are fine.
func cleanTranslations(in []structz.CoreCategoryTranslationInput) ([]structz.CoreCategoryTranslationInput, string) {
	out := make([]structz.CoreCategoryTranslationInput, 0, len(in))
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
			return nil, "Ангиллын нэрийг бөглөнө үү"
		}
		seen[locale] = true
		out = append(out, structz.CoreCategoryTranslationInput{
			Locale: locale, Name: name, Description: strings.TrimSpace(t.Description),
		})
	}
	if len(out) == 0 {
		return nil, "Ангиллын нэрийг дор хаяж нэг хэлээр бөглөнө"
	}
	return out, ""
}

// saveTranslations writes the given locales and removes the ones the input
// left out.
func saveTranslations(tx *gorm.DB, categoryId, uid string, in []structz.CoreCategoryTranslationInput) error {
	var existing []models.CoreCategoryTranslation
	if err := tx.Where("category_id = ?", categoryId).Find(&existing).Error; err != nil {
		return err
	}
	keep := map[string]bool{}
	for _, t := range in {
		keep[t.Locale] = true
		row := models.CoreCategoryTranslation{Id: uuid.NewString(), CategoryId: categoryId, Locale: t.Locale}
		found := false
		for _, e := range existing {
			if e.Locale == t.Locale {
				row, found = e, true
				break
			}
		}
		row.Name, row.Description = t.Name, t.Description
		if found {
			if uid != "" {
				row.UpdatedUserId = &uid
			}
			if err := tx.Save(&row).Error; err != nil {
				return err
			}
			continue
		}
		if uid != "" {
			row.CreatedUserId = &uid
		}
		if err := tx.Create(&row).Error; err != nil {
			return err
		}
	}
	for _, e := range existing {
		if keep[e.Locale] {
			continue
		}
		if err := markDeletedUser(tx, &models.CoreCategoryTranslation{}, "id = ?", e.Id, uid); err != nil {
			return err
		}
		if err := tx.Where("id = ?", e.Id).Delete(&models.CoreCategoryTranslation{}).Error; err != nil {
			return err
		}
	}
	return nil
}

// markDeletedUser records who is about to soft-delete the matching rows.
func markDeletedUser(tx *gorm.DB, model any, where string, arg any, uid string) error {
	if uid == "" {
		return nil
	}
	return tx.Model(model).Where(where, arg).Update("deleted_user_id", uid).Error
}

// nameOf is what the change log shows for a category: its Mongolian name,
// else its slug.
func nameOf(item models.CoreCategory) string {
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
