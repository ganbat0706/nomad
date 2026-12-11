// Package database owns the global GORM connection.
package database

import (
	"fmt"
	"log"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
	"gorm.io/gorm/schema"
)

// DB is the shared connection; services use it directly.
var DB *gorm.DB

// NamingStrategy keeps table names exactly as TableName() returns them.
func NamingStrategy() schema.Namer {
	return schema.NamingStrategy{SingularTable: true}
}

// DSN builds the connection string from PSQL_HOST, PSQL_PORT, PSQL_USER,
// PSQL_PASS and PSQL_DBNAME.
func DSN() string {
	get := func(k, def string) string {
		if v := os.Getenv(k); v != "" {
			return v
		}
		return def
	}
	dsn := fmt.Sprintf("host=%s port=%s user=%s dbname=%s sslmode=%s TimeZone=UTC",
		get("PSQL_HOST", "localhost"), get("PSQL_PORT", "5432"), get("PSQL_USER", "postgres"),
		get("PSQL_DBNAME", "rtl_portal"), get("PSQL_SSLMODE", "disable"))
	if pass := os.Getenv("PSQL_PASS"); pass != "" {
		dsn += " password=" + pass
	}
	return dsn
}

// Open connects to dsn with the project's GORM settings.
func Open(dsn string) (*gorm.DB, error) {
	level := logger.Warn
	if os.Getenv("DB_LOG") == "info" {
		level = logger.Info
	}
	return gorm.Open(postgres.Open(dsn), &gorm.Config{
		NamingStrategy: NamingStrategy(),
		Logger:         logger.Default.LogMode(level),
	})
}

// ConnectToDB opens DB or stops the process.
func ConnectToDB() {
	db, err := Open(DSN())
	if err != nil {
		log.Fatalf("PostgreSQL-д холбогдож чадсангүй: %v", err)
	}
	DB = db
}
