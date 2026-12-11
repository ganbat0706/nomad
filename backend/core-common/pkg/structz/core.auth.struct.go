package structz

import "nomad-core/core-common/pkg/models"

// CoreLoginInput is the body of POST /core/auth/login.
type CoreLoginInput struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

// CorePasswordChangeInput changes the signed-in user's own password.
type CorePasswordChangeInput struct {
	CurrentPassword string `json:"currentPassword"`
	NewPassword     string `json:"newPassword"`
}

// CoreAuthResult is the data of a successful login (and of /me, without the
// token).
type CoreAuthResult struct {
	Token       string          `json:"token,omitempty"`
	ExpiresAt   string          `json:"expiresAt,omitempty"`
	User        models.CoreUser `json:"user"`
	Permissions []string        `json:"permissions"`
}
