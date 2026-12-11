package service

import (
	contentService "nomad-core/core-common/pkg/service/content"

	"github.com/gofiber/fiber/v2"
)

// GetCoreCmsPageList godoc
// @Summary      Хуудасны жагсаалт
// @Tags         CmsPage
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.ListRequest  true  "ListRequest"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/cms/page/list [post]
func GetCoreCmsPageList(c *fiber.Ctx) error {
	return contentService.GetCoreCmsPageList(c)
}

// GetCoreCmsPageById godoc
// @Summary      Хуудас дэлгэрэнгүй (орчуулгатай)
// @Tags         CmsPage
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хуудасны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/cms/page/{id} [get]
func GetCoreCmsPageById(c *fiber.Ctx) error {
	return contentService.GetCoreCmsPageById(c)
}

// CreateCoreCmsPage godoc
// @Summary      Хуудас нэмэх (mn/en орчуулгатай)
// @Tags         CmsPage
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        body  body  structz.CoreCmsPageCreateInput  true  "Хуудас"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/cms/page [post]
func CreateCoreCmsPage(c *fiber.Ctx) error {
	return contentService.CreateCoreCmsPage(c)
}

// UpdateCoreCmsPage godoc
// @Summary      Хуудас засах (орчуулгыг орлуулна)
// @Tags         CmsPage
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id    path  string                          true  "Хуудасны ID"
// @Param        body  body  structz.CoreCmsPageUpdateInput  true  "Хуудас"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/cms/page/{id} [put]
func UpdateCoreCmsPage(c *fiber.Ctx) error {
	return contentService.UpdateCoreCmsPage(c)
}

// DeleteCoreCmsPage godoc
// @Summary      Хуудас устгах
// @Tags         CmsPage
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Param        id  path  string  true  "Хуудасны ID"
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/cms/page/{id} [delete]
func DeleteCoreCmsPage(c *fiber.Ctx) error {
	return contentService.DeleteCoreCmsPage(c)
}
