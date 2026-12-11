package models

import "time"

// CoreNotificationLog records one email or SMS the shop sent: which
// template, to whom, and how it went. ReferenceId is what it was about,
// usually a core_order row. It is a log, so it has no updated or deleted
// columns.
type CoreNotificationLog struct {
	Id            string     `json:"id" gorm:"type:uuid;primaryKey;default:(gen_random_uuid())"`
	Channel       string     `json:"channel" gorm:"not null;size:20;default:''"`
	Template      string     `json:"template" gorm:"not null;size:100;default:''"`
	Recipient     string     `json:"recipient" gorm:"not null;size:200;default:''"`
	Status        string     `json:"status" gorm:"not null;size:20;default:''"`
	ReferenceId   *string    `json:"referenceId" gorm:"type:uuid"`
	Payload       any        `json:"payload" gorm:"serializer:json;type:jsonb"`
	Error         string     `json:"error" gorm:"type:text;not null;default:''"`
	SentAt        *time.Time `json:"sentAt"`
	CreatedAt     time.Time  `json:"createdAt" gorm:"autoCreateTime"`
	CreatedUserId *string    `json:"createdUserId" gorm:"type:uuid"`
}

func (CoreNotificationLog) TableName() string {
	return "core_notification_log"
}
