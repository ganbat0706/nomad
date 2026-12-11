package util

import (
	"crypto/rand"
	"crypto/rsa"
	"testing"
)

func TestSnakeCase(t *testing.T) {
	for in, want := range map[string]string{"rateVersionId": "rate_version_id", "ref": "ref", "isAdmin": "is_admin", "": ""} {
		if got := SnakeCase(in); got != want {
			t.Errorf("SnakeCase(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestPassword(t *testing.T) {
	hash, err := HashPassword("rtl2026")
	if err != nil {
		t.Fatal(err)
	}
	if !CheckPassword(hash, "rtl2026") || CheckPassword(hash, "rtl2027") {
		t.Fatal("CheckPassword does not tell right from wrong")
	}
	for _, bad := range []string{"", "plain", "pbkdf2-sha256$x$a$b"} {
		if CheckPassword(bad, "x") {
			t.Errorf("CheckPassword(%q) = true", bad)
		}
	}
}

func TestToken(t *testing.T) {
	k, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	SetKeys(k)
	tok, _, err := GenerateToken(Claims{UserID: "u1", Roles: []string{"r_ops"}, Permissions: []string{"order.list"}})
	if err != nil {
		t.Fatal(err)
	}
	c, err := ParseToken(tok)
	if err != nil || c.UserID != "u1" || len(c.Permissions) != 1 {
		t.Fatalf("ParseToken() = %+v, %v", c, err)
	}
	if _, err := ParseToken(tok + "x"); err == nil {
		t.Fatal("a tampered token was accepted")
	}
}
