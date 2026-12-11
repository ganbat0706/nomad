package models

import "time"

// CoreUserRole gives a role to a user; Position keeps the order they were
// given in.
type CoreUserRole struct {
	Id        string    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	UserId    string    `json:"userId" gorm:"type:uuid;not null"`
	RoleId    string    `json:"roleId" gorm:"type:uuid;not null"`
	Position  int       `json:"-" gorm:"not null;default:0"`
	CreatedAt time.Time `json:"createdAt" gorm:"autoCreateTime"`
}

func (CoreUserRole) TableName() string {
	return "core_user_role"
}
