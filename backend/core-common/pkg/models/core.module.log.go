package models

import "time"

// CoreModuleLog is the audit trail of create, update and delete actions.
type CoreModuleLog struct {
	Id         string    `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Module     string    `json:"module" gorm:"not null"`
	Action     string    `json:"action" gorm:"not null"`
	RecordId   string    `json:"recordId" gorm:"not null;default:''"`
	RecordName string    `json:"recordName" gorm:"type:text;not null;default:''"`
	OldValue   any       `json:"oldValue" gorm:"serializer:json;type:jsonb"`
	NewValue   any       `json:"newValue" gorm:"serializer:json;type:jsonb"`
	UserId     *string   `json:"userId" gorm:"type:uuid"`
	CreatedAt  time.Time `json:"createdAt" gorm:"autoCreateTime"`
}

func (CoreModuleLog) TableName() string {
	return "core_module_log"
}
