package util

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/pem"
	"errors"
	"fmt"
	"os"
	"strings"
	"sync"
	"time"

	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/structz"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

// Claims are carried by the access token. Roles are the user's role keys;
// Permissions are their portal permissions plus the "<entity>.<action>" API
// rights those imply (seed.TokenPermissions).
type Claims struct {
	UserID      string   `json:"userId"`
	Username    string   `json:"username"`
	Email       string   `json:"email,omitempty"`
	Roles       []string `json:"roles"`
	Permissions []string `json:"permissions"`
	jwt.RegisteredClaims
}

var (
	keyOnce    sync.Once
	privateKey *rsa.PrivateKey
	publicKey  *rsa.PublicKey
	keyErr     error
)

// loadKeys reads the RS256 key pair from PRIVATE_KEY_PATH / PUBLIC_KEY_PATH
// (default private.key / public.key in the working directory).
func loadKeys() error {
	keyOnce.Do(func() {
		privPath := envOr("PRIVATE_KEY_PATH", "private.key")
		pubPath := envOr("PUBLIC_KEY_PATH", "public.key")
		priv, err := os.ReadFile(privPath)
		if err != nil {
			keyErr = fmt.Errorf("read %s: %w", privPath, err)
			return
		}
		if privateKey, err = jwt.ParseRSAPrivateKeyFromPEM(priv); err != nil {
			keyErr = fmt.Errorf("parse %s: %w", privPath, err)
			return
		}
		pub, err := os.ReadFile(pubPath)
		if err != nil {
			keyErr = fmt.Errorf("read %s: %w", pubPath, err)
			return
		}
		if publicKey, err = jwt.ParseRSAPublicKeyFromPEM(pub); err != nil {
			keyErr = fmt.Errorf("parse %s: %w", pubPath, err)
		}
	})
	return keyErr
}

// SetKeys installs a key pair directly (tests).
func SetKeys(priv *rsa.PrivateKey) {
	keyOnce.Do(func() {})
	privateKey, publicKey, keyErr = priv, &priv.PublicKey, nil
}

// CheckKeys reports whether the key pair can be loaded; main calls it at start.
func CheckKeys() error { return loadKeys() }

// KeySecret is a 32-byte secret for purpose derived from the JWT private key
// (SHA-256 of purpose and the key): what the server encrypts its stored
// secrets with when no own secret is set. A new key pair makes them
// unreadable (the users enter them again).
func KeySecret(purpose string) ([]byte, error) {
	if err := loadKeys(); err != nil {
		return nil, err
	}
	sum := sha256.Sum256(append([]byte(purpose+"\x00"), x509.MarshalPKCS1PrivateKey(privateKey)...))
	return sum[:], nil
}

// EnsureKeys loads the key pair, first generating a throwaway one when
// JWT_KEY_AUTOGEN is true and either file is missing. Only containers and
// local runs (docker-compose.preview.yml) set it: a restart then mints a new
// key, which invalidates the tokens handed out before it.
func EnsureKeys() error {
	if strings.EqualFold(strings.TrimSpace(os.Getenv("JWT_KEY_AUTOGEN")), "true") {
		privPath := envOr("PRIVATE_KEY_PATH", "private.key")
		pubPath := envOr("PUBLIC_KEY_PATH", "public.key")
		if err := generateKeyPair(privPath, pubPath); err != nil {
			return err
		}
	}
	return loadKeys()
}

// generateKeyPair writes a fresh RS256 key pair to privPath and pubPath. It
// keeps whatever is already on disk: if either file exists, nothing is
// written, so a mounted key always wins.
func generateKeyPair(privPath, pubPath string) error {
	if fileExists(privPath) || fileExists(pubPath) {
		return nil
	}
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return fmt.Errorf("generate RSA key: %w", err)
	}
	priv := pem.EncodeToMemory(&pem.Block{Type: "RSA PRIVATE KEY", Bytes: x509.MarshalPKCS1PrivateKey(key)})
	if err := os.WriteFile(privPath, priv, 0o600); err != nil {
		return fmt.Errorf("write %s: %w", privPath, err)
	}
	der, err := x509.MarshalPKIXPublicKey(&key.PublicKey)
	if err != nil {
		return fmt.Errorf("marshal public key: %w", err)
	}
	pub := pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: der})
	if err := os.WriteFile(pubPath, pub, 0o644); err != nil {
		return fmt.Errorf("write %s: %w", pubPath, err)
	}
	return nil
}

func fileExists(path string) bool {
	_, err := os.Stat(path)
	return err == nil
}

func envOr(name, def string) string {
	if v := strings.TrimSpace(os.Getenv(name)); v != "" {
		return v
	}
	return def
}

// TokenTTL is how long an access token lasts (TOKEN_TTL, default 12h).
func TokenTTL() time.Duration {
	if d, err := time.ParseDuration(os.Getenv("TOKEN_TTL")); err == nil && d > 0 {
		return d
	}
	return 12 * time.Hour
}

// GenerateToken signs claims with the private key.
func GenerateToken(claims Claims) (string, time.Time, error) {
	if err := loadKeys(); err != nil {
		return "", time.Time{}, err
	}
	now := time.Now()
	exp := now.Add(TokenTTL())
	claims.RegisteredClaims = jwt.RegisteredClaims{
		Subject:   claims.UserID,
		IssuedAt:  jwt.NewNumericDate(now),
		ExpiresAt: jwt.NewNumericDate(exp),
		Issuer:    "core-admin",
	}
	tok, err := jwt.NewWithClaims(jwt.SigningMethodRS256, claims).SignedString(privateKey)
	return tok, exp, err
}

// ParseToken verifies a token and returns its claims.
func ParseToken(raw string) (*Claims, error) {
	if err := loadKeys(); err != nil {
		return nil, err
	}
	claims := &Claims{}
	_, err := jwt.ParseWithClaims(raw, claims, func(t *jwt.Token) (any, error) { return publicKey, nil },
		jwt.WithValidMethods([]string{"RS256"}))
	if err != nil {
		return nil, err
	}
	return claims, nil
}

// SecureAuth requires a valid "Authorization: Bearer <token>" and stores its
// claims under c.Locals("claim"). Like the API-key middleware it answers 401,
// so that clients know to sign in again.
func SecureAuth() fiber.Handler {
	return func(c *fiber.Ctx) error {
		raw := strings.TrimSpace(strings.TrimPrefix(c.Get(fiber.HeaderAuthorization), "Bearer "))
		if raw == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(structz.ResponseObj{ResponseMsg: Msg(c, constant.MessageUnauthorized)})
		}
		claims, err := ParseToken(raw)
		if err != nil {
			msg := constant.MessageUnauthorized
			if errors.Is(err, jwt.ErrTokenExpired) {
				msg = constant.MessageTokenExpired
			}
			return c.Status(fiber.StatusUnauthorized).JSON(structz.ResponseObj{ResponseMsg: Msg(c, msg)})
		}
		// A deactivated or deleted user loses access at once, not when the
		// token expires.
		if database.DB != nil {
			var n int64
			database.DB.Model(&models.CoreUser{}).Where("id = ? AND active", claims.UserID).Count(&n)
			if n == 0 {
				return c.Status(fiber.StatusUnauthorized).JSON(structz.ResponseObj{ResponseMsg: Msg(c, constant.MessageUnauthorized)})
			}
		}
		c.Locals("claim", claims)
		return c.Next()
	}
}

// ClaimFromCtx returns the request's claims, or nil.
func ClaimFromCtx(c *fiber.Ctx) *Claims {
	claims, _ := c.Locals("claim").(*Claims)
	return claims
}

// UserIdFromToken writes the signed-in user's id into uid.
func UserIdFromToken(c *fiber.Ctx, uid *string) error {
	claims := ClaimFromCtx(c)
	if claims == nil || claims.UserID == "" {
		return errors.New("no user in token")
	}
	*uid = claims.UserID
	return nil
}

// UserNameFromToken returns the signed-in user's name (the username when the
// user has none, "" without a user) — the "by" / "who" of change logs.
func UserNameFromToken(c *fiber.Ctx) string {
	claims := ClaimFromCtx(c)
	if claims == nil || claims.UserID == "" {
		return ""
	}
	var names []string
	if database.DB != nil {
		database.DB.Model(&models.CoreUser{}).Where("id = ?", claims.UserID).Limit(1).Pluck("name", &names)
	}
	if len(names) > 0 && strings.TrimSpace(names[0]) != "" {
		return strings.TrimSpace(names[0])
	}
	return claims.Username
}
