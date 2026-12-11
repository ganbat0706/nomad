// Package config reads the business settings from the environment.
package config

import (
	"os"
	"strings"
	"time"
)

// rtlZone is the time of RTL (Tianjin) and MLW (Ulaanbaatar): UTC+8, no DST.
var rtlZone = time.FixedZone("UTC+8", 8*60*60)

// Today is the real date in UTC+8 (YYYY-MM-DD); there is no fixed business
// date — the server's own zone (UTC in the image) would be a day behind
// until 08:00.
func Today() string {
	return time.Now().In(rtlZone).Format(time.DateOnly)
}

// SeedOnStart reports whether an empty database gets the initial data
// (DB_SEED, default true).
func SeedOnStart() bool {
	return strings.ToLower(strings.TrimSpace(os.Getenv("DB_SEED"))) != "false"
}

// SeedUserPassword is the initial password of every seeded user.
func SeedUserPassword() string {
	if v := os.Getenv("SEED_USER_PASSWORD"); v != "" {
		return v
	}
	return "rtl2026"
}
