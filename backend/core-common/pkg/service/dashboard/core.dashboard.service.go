// Package dashboard answers the admin's first screen in one call: today's
// and this month's sales, the orders waiting in each status, the last
// orders, the stock that is running out and what sold best this month.
// Every figure is a grouped query over one table — no heavy joins, so the
// screen stays fast as the shop grows.
package dashboard

import (
	"time"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// lowStockThreshold is the quantity from which a variant counts as running
// out, and lowStockLimit and topProductLimit cap the two lists.
const (
	lowStockThreshold = 5
	lowStockLimit     = 10
	topProductLimit   = 5
	recentOrderLimit  = 10
)

// CoreOrderStat is a number of orders and what they are worth, in whole
// tugriks. Cancelled orders are left out, so the amount is money the shop
// can count on.
type CoreOrderStat struct {
	OrderCount  int64 `json:"orderCount"`
	TotalAmount int64 `json:"totalAmount"`
}

// CoreStatusCount is how many orders stand in one status.
type CoreStatusCount struct {
	Status string `json:"status"`
	Count  int64  `json:"count"`
}

// CoreLowStockItem is a variant that is running out: Available is
// quantity - reserved_quantity over every warehouse.
type CoreLowStockItem struct {
	VariantId string `json:"variantId"`
	ProductId string `json:"productId"`
	Sku       string `json:"sku"`
	Available int    `json:"available"`
}

// CoreTopProduct is a product and how much of it was sold this month.
// Name is the name the order kept, so it reads the same as the order.
type CoreTopProduct struct {
	ProductId string `json:"productId"`
	Name      string `json:"name"`
	Quantity  int    `json:"quantity"`
	Amount    int64  `json:"amount"`
}

// CoreDashboard is the whole first screen, the way the admin shows it.
type CoreDashboard struct {
	Today        CoreOrderStat      `json:"today"`
	Month        CoreOrderStat      `json:"month"`
	StatusCounts []CoreStatusCount  `json:"statusCounts"`
	RecentOrders []models.CoreOrder `json:"recentOrders"`
	LowStock     []CoreLowStockItem `json:"lowStock"`
	TopProducts  []CoreTopProduct   `json:"topProducts"`
}

// GetCoreDashboard answers GET /core/dashboard.
func GetCoreDashboard(c *fiber.Ctx) error {
	now := time.Now()
	dayStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())

	out := CoreDashboard{
		StatusCounts: []CoreStatusCount{},
		RecentOrders: []models.CoreOrder{},
		LowStock:     []CoreLowStockItem{},
		TopProducts:  []CoreTopProduct{},
	}

	if err := orderStat(dayStart, &out.Today); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	if err := orderStat(monthStart, &out.Month); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}

	if err := database.DB.Model(&models.CoreOrder{}).
		Select("status, COUNT(*) AS count").Group("status").Order("status").
		Scan(&out.StatusCounts).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}

	if err := database.DB.Model(&models.CoreOrder{}).
		Order("created_at DESC").Limit(recentOrderLimit).
		Find(&out.RecentOrders).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}

	if err := lowStock(&out.LowStock); err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}

	if err := database.DB.Model(&models.CoreOrderItem{}).
		Select("product_id, MAX(name_snapshot) AS name, SUM(quantity) AS quantity, SUM(line_total) AS amount").
		Where("product_id IS NOT NULL AND created_at >= ?", monthStart).
		Group("product_id").Order("quantity DESC").Limit(topProductLimit).
		Scan(&out.TopProducts).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}

	return util.DoSuccessResponse(c, true, constant.MessageSuccess, out, 1)
}

// orderStat counts the orders placed since from and adds up what they are
// worth, leaving cancelled orders out.
func orderStat(from time.Time, out *CoreOrderStat) error {
	return database.DB.Model(&models.CoreOrder{}).
		Select("COUNT(*) AS order_count, COALESCE(SUM(grand_total), 0) AS total_amount").
		Where("created_at >= ? AND status <> ?", from, "cancelled").
		Scan(out).Error
}

// lowStock lists the variants whose free stock has fallen to the
// threshold, the emptiest first. It is two plain queries — the stock per
// variant, then the SKUs of those variants — instead of a join.
func lowStock(out *[]CoreLowStockItem) error {
	var rows []CoreLowStockItem
	if err := database.DB.Model(&models.CoreInventory{}).
		Select("variant_id, SUM(quantity - reserved_quantity) AS available").
		Group("variant_id").
		Having("SUM(quantity - reserved_quantity) <= ?", lowStockThreshold).
		Order("available").Limit(lowStockLimit).
		Scan(&rows).Error; err != nil {
		return err
	}
	if len(rows) == 0 {
		return nil
	}
	ids := make([]string, len(rows))
	for i, r := range rows {
		ids[i] = r.VariantId
	}
	var variants []models.CoreProductVariant
	if err := database.DB.Model(&models.CoreProductVariant{}).
		Select("id, product_id, sku").Where("id IN ?", ids).Find(&variants).Error; err != nil {
		return err
	}
	for i := range rows {
		for _, v := range variants {
			if v.Id == rows[i].VariantId {
				rows[i].ProductId, rows[i].Sku = v.ProductId, v.Sku
				break
			}
		}
	}
	*out = rows
	return nil
}
