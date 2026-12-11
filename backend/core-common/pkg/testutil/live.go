// Package testutil holds helpers for the live tests (TEST_PSQL_DSN).
package testutil

import (
	"bytes"
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/textproto"
	"os"
	"strings"
	"sync"
	"testing"

	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var keysOnce sync.Once

// Live points database.DB at a transaction of TEST_PSQL_DSN that is rolled
// back when the test ends, so nothing stays in the database. It skips the
// test when TEST_PSQL_DSN is not set. The database must be migrated
// (migrations/*.sql) and seeded.
func Live(t *testing.T) *gorm.DB {
	t.Helper()
	dsn := os.Getenv("TEST_PSQL_DSN")
	if dsn == "" {
		t.Skip("TEST_PSQL_DSN is not set; skipping")
	}
	g, err := database.Open(dsn)
	if err != nil {
		t.Fatal(err)
	}
	g.Logger = logger.Default.LogMode(logger.Silent)
	tx := g.Begin()
	prev := database.DB
	database.DB = tx
	t.Cleanup(func() {
		tx.Rollback()
		database.DB = prev
		if sql, err := g.DB(); err == nil {
			sql.Close()
		}
	})
	keysOnce.Do(func() {
		k, err := rsa.GenerateKey(rand.Reader, 2048)
		if err != nil {
			t.Fatal(err)
		}
		util.SetKeys(k)
	})
	return tx
}

// Response is a decoded answer.
type Response struct {
	Status       int
	ResponseCode bool            `json:"responseCode"`
	ResponseMsg  string          `json:"responseMsg"`
	Data         json.RawMessage `json:"data"`
	Count        int64           `json:"count"`
}

// Call runs handler as method path with body; claims (may be nil) act as the
// signed-in user.
func Call(t *testing.T, method, route, path string, handler fiber.Handler, claims *util.Claims, body string) Response {
	t.Helper()
	app := fiber.New()
	app.Add(method, route, func(c *fiber.Ctx) error {
		if claims != nil {
			c.Locals("claim", claims)
		}
		return c.Next()
	}, handler)
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	res, err := app.Test(req, -1)
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := io.ReadAll(res.Body)
	var r Response
	if err := json.Unmarshal(raw, &r); err != nil {
		t.Fatalf("decode %s: %v", raw, err)
	}
	r.Status = res.StatusCode
	return r
}

// File is a file of a multipart call.
type File struct {
	Name, ContentType string
	Data              []byte
}

// CallMultipart runs handler with a multipart/form-data body of fields and
// files (any number under one field).
func CallMultipart(t *testing.T, method, route, path string, handler fiber.Handler, claims *util.Claims, fields map[string]string, files map[string][]File) Response {
	t.Helper()
	var b bytes.Buffer
	w := multipart.NewWriter(&b)
	for k, v := range fields {
		_ = w.WriteField(k, v)
	}
	for k, fs := range files {
		for _, f := range fs {
			h := textproto.MIMEHeader{}
			h.Set("Content-Disposition", `form-data; name="`+k+`"; filename="`+f.Name+`"`)
			h.Set("Content-Type", f.ContentType)
			p, _ := w.CreatePart(h)
			_, _ = p.Write(f.Data)
		}
	}
	_ = w.Close()
	status, _, raw := CallRaw(t, method, route, path, handler, claims, w.FormDataContentType(), b.Bytes())
	var r Response
	if err := json.Unmarshal(raw, &r); err != nil {
		t.Fatalf("decode %s: %v", raw, err)
	}
	r.Status = status
	return r
}

// CallRaw runs handler and returns the status, headers and body as they are.
func CallRaw(t *testing.T, method, route, path string, handler fiber.Handler, claims *util.Claims, contentType string, body []byte) (int, http.Header, []byte) {
	t.Helper()
	app := fiber.New(fiber.Config{BodyLimit: 25 * 1024 * 1024})
	app.Add(method, route, func(c *fiber.Ctx) error {
		if claims != nil {
			c.Locals("claim", claims)
		}
		return c.Next()
	}, handler)
	req := httptest.NewRequest(method, path, bytes.NewReader(body))
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	res, err := app.Test(req, -1)
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := io.ReadAll(res.Body)
	return res.StatusCode, res.Header, raw
}
