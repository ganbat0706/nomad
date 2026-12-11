// Package util holds the helpers every service uses: responses, lists,
// authentication, permissions, passwords and the module log.
package util

import (
	"nomad-core/core-common/pkg/i18n"
	"nomad-core/core-common/pkg/structz"

	"github.com/gofiber/fiber/v2"
)

// DoSuccessResponse answers HTTP 200 with data.
func DoSuccessResponse(c *fiber.Ctx, code bool, msg any, data any, count int64) error {
	return c.Status(fiber.StatusOK).JSON(structz.ResponseObj{ResponseCode: code, ResponseMsg: Msg(c, msg), Data: data, Count: count})
}

// DoErrorResponse answers HTTP 200 with responseCode false; clients read the
// outcome from responseCode, not from the HTTP status.
func DoErrorResponse(c *fiber.Ctx, code bool, msg any) error {
	return c.Status(fiber.StatusOK).JSON(structz.ResponseObj{ResponseCode: code, ResponseMsg: Msg(c, msg)})
}

// DoErrorResponseData answers like DoErrorResponse and carries data, e.g. the
// current version of a record that changed under the caller.
func DoErrorResponseData(c *fiber.Ctx, msg any, data any) error {
	return c.Status(fiber.StatusOK).JSON(structz.ResponseObj{ResponseCode: false, ResponseMsg: Msg(c, msg), Data: data})
}

// Msg is a response message (an i18n.Text, an error or a string) in the
// caller's language (Accept-Language: English, Chinese or both).
func Msg(c *fiber.Ctx, msg any) string {
	return i18n.Msg(i18n.Lang(c.Get(fiber.HeaderAcceptLanguage)), msg)
}
