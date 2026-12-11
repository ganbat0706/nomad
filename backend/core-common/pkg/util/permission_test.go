package util

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v2"
)

// A permission given to a role after the token was issued (a new menu such as
// Crawl) works without signing in again: the token lacks it, the user's
// current permissions have it.
func TestHasPermissionAsksCurrentPermissions(t *testing.T) {
	defer func(f func(string) []string) { CurrentPermissions = f }(CurrentPermissions)
	asked := ""
	CurrentPermissions = func(id string) []string { asked = id; return []string{"v.crawl", "crawl.list"} }
	check := func(key string) bool {
		app := fiber.New()
		ok := false
		app.Get("/", func(c *fiber.Ctx) error {
			c.Locals("claim", &Claims{UserID: "u1", Permissions: []string{"order.list"}})
			ok = HasPermission(c, key)
			return nil
		})
		if _, err := app.Test(httptest.NewRequest("GET", "/", nil)); err != nil {
			t.Fatal(err)
		}
		return ok
	}
	if !check("order.list") || asked != "" {
		t.Fatalf("token right: asked %q", asked)
	}
	if !check("crawl.list") || asked != "u1" {
		t.Fatalf("current right: asked %q", asked)
	}
	if check("user.delete") {
		t.Fatal("a right neither the token nor the roles grant")
	}
}
