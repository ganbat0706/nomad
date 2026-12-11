package content

import (
	"slices"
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

// cmsLocales are the languages a CMS page is written in.
var cmsLocales = []string{"mn", "en"}

// GetCoreCmsPageList answers POST /core/cms/page/list with the text of
// every page, because the list screen shows the title.
func GetCoreCmsPageList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreCmsPage
	base := util.ApplyListFilters(database.DB.Model(&models.CoreCmsPage{}), input, &models.CoreCmsPage{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "sort_order, slug", &models.CoreCmsPage{})
	q = util.ApplyListPagination(q, input)
	if err := q.Preload("Translations").Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}

// GetCoreCmsPageById answers GET /core/cms/page/{id}.
func GetCoreCmsPageById(c *fiber.Ctx) error {
	var item models.CoreCmsPage
	if err := database.DB.Preload("Translations").Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, item, 1)
}

// CreateCoreCmsPage answers POST /core/cms/page. The page and its
// translations are written together, so a page is never left without text.
func CreateCoreCmsPage(c *fiber.Ctx) error {
	input := new(structz.CoreCmsPageCreateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	if slug == "" {
		return util.DoErrorResponse(c, false, "Хуудасны слаг (slug) заавал бөглөнө")
	}
	if msg := checkTranslations(input.Translations); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreCmsPage
	if res := database.DB.Where("slug = ?", slug).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм слагтай хуудас бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item := models.CoreCmsPage{Id: uuid.NewString(), Slug: slug, IsPublished: input.IsPublished, SortOrder: input.SortOrder}
	if uid != "" {
		item.CreatedUserId = &uid
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&item).Error; err != nil {
			return err
		}
		return saveTranslations(tx, item.Id, input.Translations, uid)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCreateError)
	}
	database.DB.Preload("Translations").Where("id = ?", item.Id).First(&item)
	util.WriteModuleLog(c, "cmsPage", util.ModuleLogActionCreate, item.Id, item.Slug, nil, item)
	return util.DoSuccessResponse(c, true, constant.MessageCreateSuccess, item, 1)
}

// UpdateCoreCmsPage answers PUT /core/cms/page/{id}. The translations in
// the body replace the ones the page had: a locale that is not sent is
// dropped.
func UpdateCoreCmsPage(c *fiber.Ctx) error {
	id := c.Params("id")
	input := new(structz.CoreCmsPageUpdateInput)
	if err := c.BodyParser(input); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var item models.CoreCmsPage
	if err := database.DB.Preload("Translations").Where("id = ?", id).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	slug := strings.ToLower(strings.TrimSpace(input.Slug))
	if slug == "" {
		return util.DoErrorResponse(c, false, "Хуудасны слаг (slug) заавал бөглөнө")
	}
	if msg := checkTranslations(input.Translations); msg != "" {
		return util.DoErrorResponse(c, false, msg)
	}
	var dup models.CoreCmsPage
	if res := database.DB.Where("slug = ? AND id <> ?", slug, id).First(&dup); res.RowsAffected > 0 {
		return util.DoErrorResponse(c, false, "Ийм слагтай хуудас бүртгэгдсэн байна")
	}

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	item.Slug, item.IsPublished, item.SortOrder = slug, input.IsPublished, input.SortOrder
	if uid != "" {
		item.UpdatedUserId = &uid
	}
	locales := make([]string, len(input.Translations))
	for i, t := range input.Translations {
		locales[i] = strings.ToLower(strings.TrimSpace(t.Locale))
	}
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("Translations").Save(&item).Error; err != nil {
			return err
		}
		if err := tx.Where("page_id = ? AND locale NOT IN ?", item.Id, locales).
			Delete(&models.CoreCmsPageTranslation{}).Error; err != nil {
			return err
		}
		return saveTranslations(tx, item.Id, input.Translations, uid)
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageUpdateError)
	}
	var saved models.CoreCmsPage
	database.DB.Preload("Translations").Where("id = ?", item.Id).First(&saved)
	util.WriteModuleLog(c, "cmsPage", util.ModuleLogActionUpdate, saved.Id, saved.Slug, old, saved)
	return util.DoSuccessResponse(c, true, constant.MessageUpdateSuccess, saved, 1)
}

// DeleteCoreCmsPage answers DELETE /core/cms/page/{id}; the page and its
// translations go together (a soft delete).
func DeleteCoreCmsPage(c *fiber.Ctx) error {
	var item models.CoreCmsPage
	if err := database.DB.Preload("Translations").Where("id = ?", c.Params("id")).First(&item).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageNotFound)
	}
	old := item

	var uid string
	_ = util.UserIdFromToken(c, &uid)
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if uid != "" {
			tx.Model(&models.CoreCmsPage{}).Where("id = ?", item.Id).UpdateColumn("deleted_user_id", uid)
			tx.Model(&models.CoreCmsPageTranslation{}).Where("page_id = ?", item.Id).UpdateColumn("deleted_user_id", uid)
		}
		if err := tx.Where("page_id = ?", item.Id).Delete(&models.CoreCmsPageTranslation{}).Error; err != nil {
			return err
		}
		return tx.Delete(&models.CoreCmsPage{}, "id = ?", item.Id).Error
	})
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageCommonError)
	}
	util.WriteModuleLog(c, "cmsPage", util.ModuleLogActionDelete, item.Id, item.Slug, old, nil)
	return util.DoSuccessResponse(c, true, constant.MessageDeleteSuccess, nil, 0)
}

// checkTranslations returns the Mongolian reason the translations are not
// acceptable, or "" when they are.
func checkTranslations(list []structz.CoreCmsPageTranslationInput) string {
	if len(list) == 0 {
		return "Хуудасны агуулгыг дор хаяж нэг хэл дээр бөглөнө"
	}
	var seen []string
	for _, t := range list {
		locale := strings.ToLower(strings.TrimSpace(t.Locale))
		if !slices.Contains(cmsLocales, locale) {
			return "Орчуулгын хэл mn эсвэл en байна"
		}
		if slices.Contains(seen, locale) {
			return "Нэг хэл дээр хоёр орчуулга байж болохгүй"
		}
		seen = append(seen, locale)
		if strings.TrimSpace(t.Title) == "" {
			return "Орчуулгын гарчиг заавал бөглөнө"
		}
	}
	return ""
}

// saveTranslations writes the page's text, one row per locale: the row of
// a locale the page already has is updated, a new locale is added.
func saveTranslations(tx *gorm.DB, pageId string, list []structz.CoreCmsPageTranslationInput, uid string) error {
	for _, t := range list {
		locale := strings.ToLower(strings.TrimSpace(t.Locale))
		row := models.CoreCmsPageTranslation{}
		res := tx.Where("page_id = ? AND locale = ?", pageId, locale).First(&row)
		if res.Error != nil {
			row = models.CoreCmsPageTranslation{Id: uuid.NewString(), PageId: pageId, Locale: locale}
			if uid != "" {
				row.CreatedUserId = &uid
			}
		} else if uid != "" {
			row.UpdatedUserId = &uid
		}
		row.Title = strings.TrimSpace(t.Title)
		row.Body = t.Body
		row.MetaDescription = strings.TrimSpace(t.MetaDescription)
		if err := tx.Save(&row).Error; err != nil {
			return err
		}
	}
	return nil
}
