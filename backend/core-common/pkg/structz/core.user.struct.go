package structz

// CoreUserCreateInput is the body of POST /core/user. Password is hashed
// before it is stored and never leaves the server again. Roles are role
// keys (core_role.key); the user gets the permissions of all of them.
type CoreUserCreateInput struct {
	Username string   `json:"username"`
	Password string   `json:"password"`
	Name     string   `json:"name"`
	Initials string   `json:"initials"`
	Active   bool     `json:"active"`
	Roles    []string `json:"roles"`
}

// CoreUserUpdateInput is the body of PUT /core/user/{id}. An empty
// Password keeps the current one; Roles, when sent, replace the roles the
// user had.
type CoreUserUpdateInput struct {
	Username string   `json:"username"`
	Password string   `json:"password"`
	Name     string   `json:"name"`
	Initials string   `json:"initials"`
	Active   bool     `json:"active"`
	Roles    []string `json:"roles"`
}

// CoreRoleCreateInput is the body of POST /core/role. Permissions are
// permission keys ("<entity>.<action>"); an unknown key is refused.
type CoreRoleCreateInput struct {
	Key         string   `json:"key"`
	Label       string   `json:"label"`
	NameZh      string   `json:"nameZh"`
	Permissions []string `json:"permissions"`
}

// CoreRoleUpdateInput is the body of PUT /core/role/{id}. The permissions
// it carries replace the ones the role had.
type CoreRoleUpdateInput struct {
	Key         string   `json:"key"`
	Label       string   `json:"label"`
	NameZh      string   `json:"nameZh"`
	Permissions []string `json:"permissions"`
}
