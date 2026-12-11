package util

import (
	"slices"

	"nomad-core/core-common/pkg/constant"

	"github.com/gofiber/fiber/v2"
)

// ExpandPermissions adds the API rights the current code grants to a token's
// permissions (seed sets it to seed.TokenPermissions), so a right added after
// the token was issued works without signing in again.
var ExpandPermissions = func(p []string) []string { return p }

// CurrentPermissions returns the permissions the user's roles grant now (with
// the API rights they imply; auth sets it). A token keeps the permissions of
// its sign-in, so a permission given to a role later (Settings › User roles,
// or a new menu such as Crawl) would wait for the next sign-in; asked when
// the token lacks key. nil: only the token counts.
var CurrentPermissions func(userId string) []string

// HasPermission reports whether the request's token grants key, or else the
// user's roles grant it now.
func HasPermission(c *fiber.Ctx, key string) bool {
	claims := ClaimFromCtx(c)
	if claims == nil {
		return false
	}
	if slices.Contains(claims.Permissions, key) || slices.Contains(ExpandPermissions(claims.Permissions), key) {
		return true
	}
	return CurrentPermissions != nil && claims.UserID != "" && slices.Contains(CurrentPermissions(claims.UserID), key)
}

// CheckPermissionFromToken lets the request through only when the token
// grants key ("<entity>.<action>"); it must follow SecureAuth.
func CheckPermissionFromToken(key string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		if !HasPermission(c, key) {
			return DoErrorResponse(c, false, constant.MessageForbidden)
		}
		return c.Next()
	}
}
