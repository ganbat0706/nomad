// Package modulelog reads the audit trail every create, update and delete
// writes (util.WriteModuleLog). It is read-only: a log nobody can change
// is the point of a log.
package modulelog

import (
	"nomad-core/core-common/pkg/constant"
	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
)

// GetCoreModuleLogList answers POST /core/module/log/list. The usual
// filters work on module, recordId, userId and createdAt (between two
// dates); the newest change comes first. Nothing is preloaded: the old
// and new values are already in the row.
func GetCoreModuleLogList(c *fiber.Ctx) error {
	input, err := util.ParseListRequest(c)
	if err != nil {
		return util.DoErrorResponse(c, false, constant.MessageBadRequest)
	}
	var list []models.CoreModuleLog
	base := util.ApplyListFilters(database.DB.Model(&models.CoreModuleLog{}), input, &models.CoreModuleLog{})
	var count int64
	if err := base.Count(&count).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	q := util.ApplyListSort(base, input.Sort, "created_at DESC", &models.CoreModuleLog{})
	q = util.ApplyListPagination(q, input)
	if err := q.Find(&list).Error; err != nil {
		return util.DoErrorResponse(c, false, constant.MessageFetchingError)
	}
	return util.DoSuccessResponse(c, true, constant.MessageSuccess, list, count)
}
