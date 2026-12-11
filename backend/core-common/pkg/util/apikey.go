package util

import (
	"crypto/subtle"
	"os"
	"strings"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/structz"

	"github.com/gofiber/fiber/v2"
)

// APIKeyHeader carries a third-party client's key.
const APIKeyHeader = "X-API-Key"

// APIClient is a third party allowed to call core-third.
type APIClient struct {
	Name string
	Key  string
}

// APIClients reads THIRD_API_KEYS: "name:key" pairs separated by commas,
// e.g. "mlw:9f2c…,lms:41ab…". Entries without a name or a key of at least
// 16 characters are ignored.
func APIClients() []APIClient {
	var out []APIClient
	for _, part := range strings.Split(os.Getenv("THIRD_API_KEYS"), ",") {
		name, key, ok := strings.Cut(strings.TrimSpace(part), ":")
		name, key = strings.TrimSpace(name), strings.TrimSpace(key)
		if ok && name != "" && len(key) >= 16 {
			out = append(out, APIClient{Name: name, Key: key})
		}
	}
	return out
}

// APIKeyAuth lets a request through only with a known X-API-Key; the client
// name is kept in c.Locals("apiClient"). A missing or unknown key answers 401.
func APIKeyAuth(clients []APIClient) fiber.Handler {
	return func(c *fiber.Ctx) error {
		key := strings.TrimSpace(c.Get(APIKeyHeader))
		for _, cl := range clients {
			if key != "" && subtle.ConstantTimeCompare([]byte(key), []byte(cl.Key)) == 1 {
				c.Locals("apiClient", cl.Name)
				return c.Next()
			}
		}
		return c.Status(fiber.StatusUnauthorized).JSON(structz.ResponseObj{ResponseMsg: Msg(c, constant.MessageUnauthorized)})
	}
}

// APIClientFromCtx is the name of the calling third party.
func APIClientFromCtx(c *fiber.Ctx) string {
	s, _ := c.Locals("apiClient").(string)
	return s
}
