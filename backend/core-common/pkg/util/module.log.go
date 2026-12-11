package util

import (
	"log"

	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"

	"github.com/gofiber/fiber/v2"
)

// Module log actions.
const (
	ModuleLogActionCreate = "create"
	ModuleLogActionUpdate = "update"
	ModuleLogActionDelete = "delete"
)

// WriteModuleLog records who changed what. A failure is only logged; it
// never fails the request.
func WriteModuleLog(c *fiber.Ctx, module, action, recordID, recordName string, oldValue, newValue any) {
	entry := models.CoreModuleLog{Module: module, Action: action, RecordId: recordID, RecordName: recordName,
		OldValue: oldValue, NewValue: newValue}
	if claims := ClaimFromCtx(c); claims != nil && claims.UserID != "" {
		uid := claims.UserID
		entry.UserId = &uid
	}
	if err := database.DB.Create(&entry).Error; err != nil {
		log.Printf("module log %s/%s %s: %v", module, action, recordID, err)
	}
}
