package util

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/golang-jwt/jwt/v5"
)

// TestGenerateKeyPair covers what docker-compose.preview.yml relies on: a
// container without keys gets a usable pair, a mounted key is never
// overwritten, and an unwritable path fails loudly.
func TestGenerateKeyPair(t *testing.T) {
	const existing = "already here"

	cases := []struct {
		name  string
		setup func(t *testing.T, dir string) (privPath, pubPath string)
		// wantGenerated means both files must hold a fresh, parseable key.
		wantGenerated bool
		wantErr       bool
	}{
		{
			name: "both missing: a usable pair is written",
			setup: func(_ *testing.T, dir string) (string, string) {
				return filepath.Join(dir, "private.key"), filepath.Join(dir, "public.key")
			},
			wantGenerated: true,
		},
		{
			name: "private key present: nothing is written",
			setup: func(t *testing.T, dir string) (string, string) {
				priv := filepath.Join(dir, "private.key")
				if err := os.WriteFile(priv, []byte(existing), 0o600); err != nil {
					t.Fatal(err)
				}
				return priv, filepath.Join(dir, "public.key")
			},
		},
		{
			name: "public key present: nothing is written",
			setup: func(t *testing.T, dir string) (string, string) {
				pub := filepath.Join(dir, "public.key")
				if err := os.WriteFile(pub, []byte(existing), 0o644); err != nil {
					t.Fatal(err)
				}
				return filepath.Join(dir, "private.key"), pub
			},
		},
		{
			name: "unwritable directory: error",
			setup: func(_ *testing.T, dir string) (string, string) {
				missing := filepath.Join(dir, "no-such-dir")
				return filepath.Join(missing, "private.key"), filepath.Join(missing, "public.key")
			},
			wantErr: true,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			dir := t.TempDir()
			privPath, pubPath := tc.setup(t, dir)

			err := generateKeyPair(privPath, pubPath)
			if tc.wantErr {
				if err == nil {
					t.Fatal("generateKeyPair() = nil, want error")
				}
				return
			}
			if err != nil {
				t.Fatalf("generateKeyPair() = %v", err)
			}
			if !tc.wantGenerated {
				// Whatever was on disk stays, and the missing half stays missing.
				for _, path := range []string{privPath, pubPath} {
					body, err := os.ReadFile(path)
					if os.IsNotExist(err) {
						continue
					}
					if err != nil {
						t.Fatal(err)
					}
					if string(body) != existing {
						t.Fatalf("%s was written over: %q", filepath.Base(path), body)
					}
				}
				return
			}

			priv, err := os.ReadFile(privPath)
			if err != nil {
				t.Fatalf("private key: %v", err)
			}
			key, err := jwt.ParseRSAPrivateKeyFromPEM(priv)
			if err != nil {
				t.Fatalf("parse private key: %v", err)
			}
			if got := key.N.BitLen(); got != 2048 {
				t.Errorf("key size = %d bit, want 2048", got)
			}
			pub, err := os.ReadFile(pubPath)
			if err != nil {
				t.Fatalf("public key: %v", err)
			}
			if _, err := jwt.ParseRSAPublicKeyFromPEM(pub); err != nil {
				t.Fatalf("parse public key: %v", err)
			}
			info, err := os.Stat(privPath)
			if err != nil {
				t.Fatal(err)
			}
			if perm := info.Mode().Perm(); perm != 0o600 {
				t.Errorf("private key mode = %o, want 600", perm)
			}
		})
	}
}
