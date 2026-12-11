package structz

import "time"

// CoreBannerCreateInput is the body of POST /core/banner. Placement says
// where the banner goes (home_hero, home_strip, category_top); StartsAt
// and EndsAt, when filled, limit how long it runs.
type CoreBannerCreateInput struct {
	Placement string     `json:"placement"`
	Title     string     `json:"title"`
	Subtitle  string     `json:"subtitle"`
	ImageUrl  string     `json:"imageUrl"`
	LinkUrl   string     `json:"linkUrl"`
	SortOrder int        `json:"sortOrder"`
	IsHidden  bool       `json:"isHidden"`
	StartsAt  *time.Time `json:"startsAt"`
	EndsAt    *time.Time `json:"endsAt"`
}

// CoreBannerUpdateInput is the body of PUT /core/banner/{id}.
type CoreBannerUpdateInput struct {
	Placement string     `json:"placement"`
	Title     string     `json:"title"`
	Subtitle  string     `json:"subtitle"`
	ImageUrl  string     `json:"imageUrl"`
	LinkUrl   string     `json:"linkUrl"`
	SortOrder int        `json:"sortOrder"`
	IsHidden  bool       `json:"isHidden"`
	StartsAt  *time.Time `json:"startsAt"`
	EndsAt    *time.Time `json:"endsAt"`
}

// CoreCmsPageTranslationInput is a CMS page's text in one locale ("mn" or
// "en"); a page carries at most one row per locale.
type CoreCmsPageTranslationInput struct {
	Locale          string `json:"locale"`
	Title           string `json:"title"`
	Body            string `json:"body"`
	MetaDescription string `json:"metaDescription"`
}

// CoreCmsPageCreateInput is the body of POST /core/cms/page. The page and
// its translations are written in one transaction.
type CoreCmsPageCreateInput struct {
	Slug         string                        `json:"slug"`
	IsPublished  bool                          `json:"isPublished"`
	SortOrder    int                           `json:"sortOrder"`
	Translations []CoreCmsPageTranslationInput `json:"translations"`
}

// CoreCmsPageUpdateInput is the body of PUT /core/cms/page/{id}. The
// translations it carries replace the ones the page had.
type CoreCmsPageUpdateInput struct {
	Slug         string                        `json:"slug"`
	IsPublished  bool                          `json:"isPublished"`
	SortOrder    int                           `json:"sortOrder"`
	Translations []CoreCmsPageTranslationInput `json:"translations"`
}
