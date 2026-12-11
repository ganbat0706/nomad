// Package seed нь хоосон өгөгдлийн санг эхлүүлэх өгөгдөл болон эрхийн
// жагсаалтыг хадгална. Эрх нэмэх бүрд migrations/-д мөн INSERT бичиж,
// аль хэдийн ажиллаж байгаа DB-д нэмэгдэхээр болго.
package seed

import (
	"slices"

	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/util"
)

// Permissions нь Тохиргоо › Ажилтны эрх дэлгэц дээр харагдах эрхүүд.
// Түлхүүр нь <entity>.<үйлдэл> хэлбэртэй — админ вебийн цэс, товчны эрх
// ижил түлхүүрийг ашиглана.
var Permissions = []models.CorePermission{
	// Хяналтын самбар
	{Key: "dashboard.list", Name: "Хяналтын самбар", PermissionGroup: "dashboard", Path: "dashboard", SortOrder: 1},

	// Каталог
	{Key: "category.list", Name: "Ангилал харах", PermissionGroup: "catalog", Path: "categories", SortOrder: 10},
	{Key: "category.create", Name: "Ангилал нэмэх", PermissionGroup: "catalog", SortOrder: 11},
	{Key: "category.update", Name: "Ангилал засах", PermissionGroup: "catalog", SortOrder: 12},
	{Key: "category.delete", Name: "Ангилал устгах", PermissionGroup: "catalog", SortOrder: 13},
	{Key: "product.list", Name: "Бараа харах", PermissionGroup: "catalog", Path: "products", SortOrder: 14},
	{Key: "product.create", Name: "Бараа нэмэх", PermissionGroup: "catalog", SortOrder: 15},
	{Key: "product.update", Name: "Бараа засах", PermissionGroup: "catalog", SortOrder: 16},
	{Key: "product.delete", Name: "Бараа устгах", PermissionGroup: "catalog", SortOrder: 17},

	// Агуулах
	{Key: "inventory.list", Name: "Үлдэгдэл харах", PermissionGroup: "inventory", Path: "inventory", SortOrder: 20},
	{Key: "inventory.update", Name: "Үлдэгдэл тохируулах", PermissionGroup: "inventory", SortOrder: 21},
	{Key: "warehouse.list", Name: "Агуулах харах", PermissionGroup: "inventory", Path: "warehouses", SortOrder: 22},
	{Key: "warehouse.create", Name: "Агуулах нэмэх", PermissionGroup: "inventory", SortOrder: 23},
	{Key: "warehouse.update", Name: "Агуулах засах", PermissionGroup: "inventory", SortOrder: 24},
	{Key: "warehouse.delete", Name: "Агуулах устгах", PermissionGroup: "inventory", SortOrder: 25},

	// Худалдаа
	{Key: "order.list", Name: "Захиалга харах", PermissionGroup: "sales", Path: "orders", SortOrder: 30},
	{Key: "order.update", Name: "Захиалгын төлөв солих", PermissionGroup: "sales", SortOrder: 31},
	{Key: "order.delete", Name: "Захиалга цуцлах", PermissionGroup: "sales", SortOrder: 32},
	{Key: "payment.list", Name: "Төлбөр харах", PermissionGroup: "sales", Path: "payments", SortOrder: 33},
	{Key: "payment.update", Name: "Төлбөр баталгаажуулах", PermissionGroup: "sales", SortOrder: 34},
	{Key: "customer.list", Name: "Хэрэглэгч харах", PermissionGroup: "sales", Path: "customers", SortOrder: 35},
	{Key: "customer.update", Name: "Хэрэглэгч засах", PermissionGroup: "sales", SortOrder: 36},

	// Маркетинг
	{Key: "coupon.list", Name: "Хөнгөлөлт харах", PermissionGroup: "marketing", Path: "coupons", SortOrder: 40},
	{Key: "coupon.create", Name: "Хөнгөлөлт нэмэх", PermissionGroup: "marketing", SortOrder: 41},
	{Key: "coupon.update", Name: "Хөнгөлөлт засах", PermissionGroup: "marketing", SortOrder: 42},
	{Key: "coupon.delete", Name: "Хөнгөлөлт устгах", PermissionGroup: "marketing", SortOrder: 43},
	{Key: "review.list", Name: "Сэтгэгдэл харах", PermissionGroup: "marketing", Path: "reviews", SortOrder: 44},
	{Key: "review.update", Name: "Сэтгэгдэл зөвшөөрөх", PermissionGroup: "marketing", SortOrder: 45},
	{Key: "review.delete", Name: "Сэтгэгдэл устгах", PermissionGroup: "marketing", SortOrder: 46},

	// Контент
	{Key: "banner.list", Name: "Баннер харах", PermissionGroup: "content", Path: "banners", SortOrder: 50},
	{Key: "banner.create", Name: "Баннер нэмэх", PermissionGroup: "content", SortOrder: 51},
	{Key: "banner.update", Name: "Баннер засах", PermissionGroup: "content", SortOrder: 52},
	{Key: "banner.delete", Name: "Баннер устгах", PermissionGroup: "content", SortOrder: 53},
	{Key: "cmsPage.list", Name: "Хуудас харах", PermissionGroup: "content", Path: "pages", SortOrder: 54},
	{Key: "cmsPage.create", Name: "Хуудас нэмэх", PermissionGroup: "content", SortOrder: 55},
	{Key: "cmsPage.update", Name: "Хуудас засах", PermissionGroup: "content", SortOrder: 56},
	{Key: "cmsPage.delete", Name: "Хуудас устгах", PermissionGroup: "content", SortOrder: 57},

	// Тохиргоо
	{Key: "shippingMethod.list", Name: "Хүргэлтийн арга харах", PermissionGroup: "settings", Path: "shipping", SortOrder: 60},
	{Key: "shippingMethod.update", Name: "Хүргэлтийн арга засах", PermissionGroup: "settings", SortOrder: 61},
	{Key: "setting.list", Name: "Тохиргоо харах", PermissionGroup: "settings", Path: "settings", SortOrder: 62},
	{Key: "setting.update", Name: "Тохиргоо засах", PermissionGroup: "settings", SortOrder: 63},
	{Key: "user.list", Name: "Ажилтан харах", PermissionGroup: "settings", Path: "users", SortOrder: 64},
	{Key: "user.create", Name: "Ажилтан нэмэх", PermissionGroup: "settings", SortOrder: 65},
	{Key: "user.update", Name: "Ажилтан засах", PermissionGroup: "settings", SortOrder: 66},
	{Key: "user.delete", Name: "Ажилтан устгах", PermissionGroup: "settings", SortOrder: 67},
	{Key: "role.list", Name: "Дүр харах", PermissionGroup: "settings", SortOrder: 68},
	{Key: "role.update", Name: "Дүр засах", PermissionGroup: "settings", SortOrder: 69},
	{Key: "role.delete", Name: "Дүр устгах", PermissionGroup: "settings", SortOrder: 70},
	{Key: "moduleLog.list", Name: "Өөрчлөлтийн түүх харах", PermissionGroup: "settings", Path: "logs", SortOrder: 71},
}

// EveryRole нь нэвтэрсэн ажилтан бүрийн суурь эрх: өөрийн мэдээллээ унших,
// лавлах жагсаалтуудыг татах. Эдгээргүйгээр админ панель ачаалж чадахгүй.
var EveryRole = []string{
	"category.list", "warehouse.list", "shippingMethod.list", "role.list",
}

// ApiGrants нь нэг эрх дагаад өгдөг нэмэлт API эрхүүд. Жишээ нь барааг
// засах эрхтэй хүн ангиллын жагсаалтыг татаж чаддаг байх ёстой.
var ApiGrants = map[string][]string{
	"product.create": {"category.list", "inventory.list"},
	"product.update": {"category.list", "inventory.list"},
	"order.update":   {"customer.list", "payment.list", "inventory.list"},
	"payment.update": {"order.list"},
	"user.create":    {"role.list"},
	"user.update":    {"role.list"},
}

// PermissionKeys нь бүх эрхийн түлхүүрийг буцаана.
func PermissionKeys() []string {
	keys := make([]string, len(Permissions))
	for i, p := range Permissions {
		keys[i] = p.Key
	}
	return keys
}

func init() { util.ExpandPermissions = TokenPermissions }

// TokenPermissions нь өгсөн эрхүүд дээр суурь эрх болон дагалдах эрхүүдийг
// нэмж, эрэмбэлж, давхардлыг арилгаад буцаана.
func TokenPermissions(portal []string) []string {
	out := append(slices.Clone(portal), EveryRole...)
	for _, k := range portal {
		out = append(out, ApiGrants[k]...)
	}
	slices.Sort(out)
	return slices.Compact(out)
}
