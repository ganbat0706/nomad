package util

import (
	"net/http/httptest"
	"testing"

	"github.com/gofiber/fiber/v2"
)

func TestAPIClients(t *testing.T) {
	t.Setenv("THIRD_API_KEYS", " mlw:0123456789abcdef0123 , short:abc, :nokeyname1234567890, lms:fedcba9876543210fedc")
	got := APIClients()
	if len(got) != 2 || got[0].Name != "mlw" || got[1].Name != "lms" {
		t.Fatalf("clients = %+v", got)
	}
}

func TestAPIKeyAuth(t *testing.T) {
	app := fiber.New()
	app.Get("/x", APIKeyAuth([]APIClient{{Name: "mlw", Key: "0123456789abcdef0123"}}), func(c *fiber.Ctx) error {
		return c.SendString(APIClientFromCtx(c))
	})
	for _, tc := range []struct {
		key  string
		code int
	}{{"", 401}, {"wrong-key-wrong-key", 401}, {"0123456789abcdef0123", 200}} {
		req := httptest.NewRequest("GET", "/x", nil)
		if tc.key != "" {
			req.Header.Set(APIKeyHeader, tc.key)
		}
		res, err := app.Test(req)
		if err != nil || res.StatusCode != tc.code {
			t.Errorf("key %q: status %v, err %v", tc.key, res.StatusCode, err)
		}
	}
}
