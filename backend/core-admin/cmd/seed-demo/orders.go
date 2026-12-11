package main

import (
	"fmt"
	"time"

	"nomad-core/core-common/pkg/models"

	"gorm.io/gorm"
)

// Демо харилцагчид. Имэйл нь идемпотентын түлхүүр.
var demoCustomers = []struct {
	name     string
	email    string
	phone    string
	district string
	khoroo   string
	detail   string
}{
	{"Bat-Erdene Ganbold", "bat.erdene@example.mn", "+976 9911 2233", "Sukhbaatar", "1-р хороо", "Ikh Toiruu 15, apt 24"},
	{"Oyunchimeg Dorj", "oyunchimeg@example.mn", "+976 9911 4455", "Khan-Uul", "11-р хороо", "Zaisan, Sky Residence 3-401"},
	{"Temuujin Batbayar", "temuujin@example.mn", "+976 9911 6677", "Bayangol", "5-р хороо", "Ard Ayush Ave 42"},
	{"Saruul Enkhbat", "saruul@example.mn", "+976 9911 8899", "Chingeltei", "4-р хороо", "Baga Toiruu 7, apt 12"},
	{"Munkhjin Tseren", "munkhjin@example.mn", "+976 9922 1122", "Songinokhairkan", "20-р хороо", "Tolgoit, 3-р хороолол 9"},
	{"Khulan Nyamaa", "khulan@example.mn", "+976 9922 3344", "Bayanzurkh", "15-р хороо", "13-р хороолол, 5-р байр"},
	{"Ganzorig Sukhbat", "ganzorig@example.mn", "+976 9922 5566", "Sukhbaatar", "8-р хороо", "Seoul street 21"},
	{"Nomin Erdenebat", "nomin@example.mn", "+976 9922 7788", "Khan-Uul", "2-р хороо", "Yarmag, Nisekh 14"},
	{"Altantsetseg Bold", "altantsetseg@example.mn", "+976 9933 1133", "Bayangol", "16-р хороо", "3-р хороолол, 22-р байр"},
	{"Enkhjargal Tumur", "enkhjargal@example.mn", "+976 9933 2244", "Darkhan-Uul", "7-р баг", "Khuvisgalchdyn street 8"},
	{"Battsetseg Dulam", "battsetseg@example.mn", "+976 9933 3355", "Chingeltei", "11-р хороо", "Denjiin myanga, 4-р байр"},
	{"Otgonbayar Chuluun", "otgonbayar@example.mn", "+976 9933 4466", "Bayanzurkh", "26-р хороо", "Amgalan, 1-р хороолол 6"},
}

func seedCustomers(tx *gorm.DB) ([]models.CoreCustomer, error) {
	created := make([]models.CoreCustomer, 0, len(demoCustomers))
	now := time.Now()

	for index, row := range demoCustomers {
		var customer models.CoreCustomer
		if err := tx.Where(models.CoreCustomer{Email: row.email}).
			Assign(models.CoreCustomer{
				Name:   row.name,
				Phone:  row.phone,
				Locale: localeEn,
				// Бүгд нэг хормынх бол "Registered" багана утгагүй болно —
				// сүүлийн жилд тараана.
				CreatedAt: now.AddDate(0, 0, -(index*365/len(demoCustomers) + 3)),
			}).FirstOrCreate(&customer).Error; err != nil {
			return nil, fmt.Errorf("харилцагч %s: %w", row.email, err)
		}

		var address models.CoreAddress
		if err := tx.Where(models.CoreAddress{
			CustomerId: customer.Id,
			Detail:     row.detail,
		}).Assign(models.CoreAddress{
			ReceiverName: row.name,
			Phone:        row.phone,
			Province:     "Ulaanbaatar",
			District:     row.district,
			Khoroo:       row.khoroo,
			IsDefault:    true,
		}).FirstOrCreate(&address).Error; err != nil {
			return nil, fmt.Errorf("хаяг %s: %w", row.email, err)
		}

		created = append(created, customer)
	}

	return created, nil
}

// Захиалгын төлвүүд — админы жагсаалтын шүүлтүүр бүр мөртэй байхын тулд
// тэнцүү тараана.
var orderStatuses = []string{"pending", "confirmed", "shipped", "delivered", "cancelled"}

const (
	demoOrderCount = 25
	shippingFee    = 8000
	freeOver       = 250000
)

// seedOrders нь сүүлийн 60 хоногт тарсан захиалга үүсгэнэ — dashboard-ийн
// "өнөөдөр" ба "энэ сар" хоёул мөртэй болно.
func seedOrders(
	tx *gorm.DB,
	customers []models.CoreCustomer,
	variants []models.CoreProductVariant,
) (int, error) {
	if len(customers) == 0 || len(variants) == 0 {
		return 0, fmt.Errorf("захиалга үүсгэх харилцагч эсвэл variant байхгүй")
	}

	now := time.Now()

	for index := 0; index < demoOrderCount; index++ {
		customer := customers[index%len(customers)]
		status := orderStatuses[index%len(orderStatuses)]
		orderNumber := fmt.Sprintf("RL-%05d", 1001+index)

		// Эхний 3 захиалга өнөөдөр, үлдсэн нь 60 хоногт тарна
		var placedAt time.Time
		if index < 3 {
			placedAt = now.Add(-time.Duration(index+1) * time.Hour)
		} else {
			placedAt = now.AddDate(0, 0, -(index * 60 / demoOrderCount))
		}

		lineCount := 1 + index%4
		items := make([]models.CoreOrderItem, 0, lineCount)
		var subtotal int64

		for line := 0; line < lineCount; line++ {
			variant := variants[(index*7+line*13)%len(variants)]
			quantity := 1 + (line+index)%2
			lineTotal := variant.Price * int64(quantity)
			subtotal += lineTotal

			items = append(items, models.CoreOrderItem{
				VariantId:    &variant.Id,
				ProductId:    &variant.ProductId,
				Sku:          variant.Sku,
				NameSnapshot: variant.Sku,
				UnitPrice:    variant.Price,
				Quantity:     quantity,
				LineTotal:    lineTotal,
			})
		}

		shipping := int64(shippingFee)
		if subtotal >= freeOver {
			shipping = 0
		}

		order := models.CoreOrder{
			OrderNumber:       orderNumber,
			CustomerId:        &customer.Id,
			Status:            status,
			PaymentStatus:     paymentStatusFor(status),
			FulfillmentStatus: fulfillmentStatusFor(status),
			Currency:          "MNT",
			Subtotal:          subtotal,
			ShippingTotal:     shipping,
			GrandTotal:        subtotal + shipping,
			CustomerEmail:     customer.Email,
			ReceiverName:      customer.Name,
			ReceiverPhone:     customer.Phone,
			Province:          "Ulaanbaatar",
			District:          "Sukhbaatar",
			Khoroo:            "1-р хороо",
			AddressDetail:     "[TBD]",
			CreatedAt:         placedAt,
		}

		var existing models.CoreOrder
		err := tx.Where(models.CoreOrder{OrderNumber: orderNumber}).First(&existing).Error
		if err == nil {
			continue // аль хэдийн үүссэн — мөрүүдийг нь дахин нэмэхгүй
		}
		if err != gorm.ErrRecordNotFound {
			return 0, fmt.Errorf("захиалга %s шалгах: %w", orderNumber, err)
		}

		if err := tx.Create(&order).Error; err != nil {
			return 0, fmt.Errorf("захиалга %s: %w", orderNumber, err)
		}
		for i := range items {
			items[i].OrderId = order.Id
		}
		if err := tx.Create(&items).Error; err != nil {
			return 0, fmt.Errorf("захиалгын мөр %s: %w", orderNumber, err)
		}
	}

	return demoOrderCount, nil
}

func paymentStatusFor(status string) string {
	switch status {
	case "pending":
		return "pending"
	case "cancelled":
		return "refunded"
	default:
		return "paid"
	}
}

func fulfillmentStatusFor(status string) string {
	switch status {
	case "shipped":
		return "shipped"
	case "delivered":
		return "delivered"
	default:
		return "unfulfilled"
	}
}
