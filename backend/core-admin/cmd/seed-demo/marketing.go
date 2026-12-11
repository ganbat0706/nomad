package main

import (
	"fmt"
	"time"

	"nomad-core/core-common/pkg/models"

	"gorm.io/gorm"
)

// seedMarketing нь купон ба барааны сэтгэгдлийг үүсгэнэ.
func seedMarketing(
	tx *gorm.DB,
	customers []models.CoreCustomer,
	variants []models.CoreProductVariant,
) error {
	if err := seedCoupons(tx); err != nil {
		return err
	}
	return seedReviews(tx, customers, variants)
}

func seedCoupons(tx *gorm.DB) error {
	now := time.Now()
	starts := now.AddDate(0, -1, 0)
	ends := now.AddDate(0, 2, 0)
	expired := now.AddDate(0, 0, -7)
	expiredStart := expired.AddDate(0, 0, -7)

	rows := []models.CoreCoupon{
		{Code: "REDLINE10", Type: "percent", Value: 10, MinSubtotal: 0, StartsAt: &starts, EndsAt: &ends, UsageLimit: 0},
		{Code: "WELCOME15", Type: "percent", Value: 15, MinSubtotal: 150000, StartsAt: &starts, EndsAt: &ends, UsageLimit: 500},
		{Code: "FW26-20K", Type: "amount", Value: 20000, MinSubtotal: 200000, StartsAt: &starts, EndsAt: &ends, UsageLimit: 200},
		{Code: "SHIPFREE", Type: "amount", Value: 8000, MinSubtotal: 100000, StartsAt: &starts, EndsAt: &ends, UsageLimit: 0},
		{Code: "BLACKWEEK", Type: "percent", Value: 25, MinSubtotal: 0, StartsAt: &expiredStart, EndsAt: &expired, UsageLimit: 1000},
	}

	for _, row := range rows {
		var coupon models.CoreCoupon
		if err := tx.Where(models.CoreCoupon{Code: row.Code}).
			Assign(models.CoreCoupon{
				Type:        row.Type,
				Value:       row.Value,
				MinSubtotal: row.MinSubtotal,
				StartsAt:    row.StartsAt,
				EndsAt:      row.EndsAt,
				UsageLimit:  row.UsageLimit,
			}).FirstOrCreate(&coupon).Error; err != nil {
			return fmt.Errorf("купон %s: %w", row.Code, err)
		}
	}

	return nil
}

var reviewBodies = []string{
	"Exactly the weight I was hoping for. Holds its shape after a few washes.",
	"Fits true to size. The cut is relaxed without looking oversized.",
	"Good quality, but delivery took a little longer than expected.",
	"The colour is slightly darker than the photos. Still happy with it.",
	"Warm enough for -20°C with just a tee underneath.",
	"Second one I've bought. Nothing else in my wardrobe comes close.",
	"Stitching is clean and the fabric feels dense in a good way.",
	"Sizing runs a bit large — I'd go one size down next time.",
}

const demoReviewCount = 20

func seedReviews(
	tx *gorm.DB,
	customers []models.CoreCustomer,
	variants []models.CoreProductVariant,
) error {
	if len(customers) == 0 || len(variants) == 0 {
		return nil
	}

	now := time.Now()

	for index := 0; index < demoReviewCount; index++ {
		variant := variants[(index*17)%len(variants)]
		customer := customers[index%len(customers)]
		rating := 3 + index%3 // 3–5 од давамгайлна, зарим нь 3
		if index%7 == 0 {
			rating = 2
		}

		status := "approved"
		if index%5 == 0 {
			status = "pending" // хэсэг нь админ дээр хүлээгдэж байх ёстой
		}

		var review models.CoreReview
		if err := tx.Where(models.CoreReview{
			ProductId:  variant.ProductId,
			CustomerId: &customer.Id,
			Body:       reviewBodies[index%len(reviewBodies)],
		}).Assign(models.CoreReview{
			Rating:     rating,
			AuthorName: customer.Name,
			Status:     status,
			// Бүгд нэг хормын огноотой бол жагсаалт зохиомол харагдана —
			// сүүлийн 90 хоногт тарааж, эрэмбэ утгатай болгоно.
			CreatedAt: now.AddDate(0, 0, -(index * 90 / demoReviewCount)),
		}).FirstOrCreate(&review).Error; err != nil {
			return fmt.Errorf("сэтгэгдэл %d: %w", index, err)
		}
	}

	return nil
}

// seedSettings нь дэлгүүрийн үндсэн тохиргоог бичнэ. Бодит утга тодорхойгүй
// зүйлсийг [TBD] гэж үлдээнэ — зохиосон амлалт бичихгүй.
func seedSettings(tx *gorm.DB) error {
	rows := []struct {
		key         string
		value       any
		description string
	}{
		{"store.name", brandName, "Store name shown to shoppers"},
		{"store.tagline", "Cross the line.", "Brand tagline"},
		{"store.currency", "MNT", "Currency code for all amounts"},
		{"store.email", "[TBD]", "Customer service email"},
		{"store.phone", "[TBD]", "Customer service phone"},
		{"shipping.freeOver", 250000, "Free shipping threshold in tugriks"},
		{"shipping.flatFee", 8000, "Flat shipping fee in tugriks"},
		{"order.returnWindowDays", 14, "Days a customer may return an order"},
	}

	for _, row := range rows {
		var setting models.CoreSetting
		if err := tx.Where(models.CoreSetting{Key: row.key}).
			Assign(models.CoreSetting{Value: row.value, Description: row.description}).
			FirstOrCreate(&setting).Error; err != nil {
			return fmt.Errorf("тохиргоо %s: %w", row.key, err)
		}
	}

	return nil
}
