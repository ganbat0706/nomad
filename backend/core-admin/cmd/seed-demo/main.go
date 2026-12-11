// seed-demo нь админыг үзүүлэх/турших зорилгоор өгөгдлийн санг бодит шинжтэй
// өгөгдлөөр дүүргэнэ: каталог, агуулах, үлдэгдэл, харилцагч, захиалга, купон,
// сэтгэгдэл, тохиргоо.
//
// Идемпотент — дахин ажиллуулахад давхардуулахгүй, байгаа мөрийг шинэчилнэ.
//
//	go run ./core-admin/cmd/seed-demo
//
// АНХААР: энэ бол ДЕМО өгөгдөл. Бодит худалдаанд орсон өгөгдлийн сан дээр
// ажиллуулахгүй.
package main

import (
	"log"

	"nomad-core/core-common/pkg/database"

	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

const (
	localeEn  = "en"
	brandName = "REDLINE"
)

func main() {
	_ = godotenv.Load()
	database.ConnectToDB()

	if err := database.DB.Transaction(run); err != nil {
		log.Fatalf("seed-demo амжилтгүй: %v", err)
	}
	log.Println("seed-demo дууслаа")
}

func run(tx *gorm.DB) error {
	categoryIDs, variants, err := seedCatalog(tx)
	if err != nil {
		return err
	}
	log.Printf("каталог: %d ангилал, %d variant", len(categoryIDs), len(variants))

	customerIDs, err := seedCustomers(tx)
	if err != nil {
		return err
	}
	log.Printf("харилцагч: %d", len(customerIDs))

	orderCount, err := seedOrders(tx, customerIDs, variants)
	if err != nil {
		return err
	}
	log.Printf("захиалга: %d", orderCount)

	if err := seedMarketing(tx, customerIDs, variants); err != nil {
		return err
	}

	return seedSettings(tx)
}
