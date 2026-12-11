// Package constant holds the response messages shared by every API.
package constant

import "nomad-core/core-common/pkg/i18n"

var (
	MessageSuccess        = i18n.T("Success", "成功")
	MessageCreateSuccess  = i18n.T("Created", "已创建")
	MessageUpdateSuccess  = i18n.T("Updated", "已更新")
	MessageDeleteSuccess  = i18n.T("Deleted", "已删除")
	MessageBadRequest     = i18n.T("The request is malformed", "请求格式错误")
	MessageNotFound       = i18n.T("Not found", "未找到数据")
	MessageConflict       = i18n.T("Duplicate record", "数据重复")
	MessageFetchingError  = i18n.T("Could not load the data", "加载数据失败")
	MessageCreateError    = i18n.T("Could not create the record", "创建失败")
	MessageUpdateError    = i18n.T("Could not update the record", "更新失败")
	MessageCommonError    = i18n.T("Something went wrong", "出现错误")
	MessageUnauthorized   = i18n.T("Sign-in required", "请先登录")
	MessageTokenExpired   = i18n.T("Your session has expired. Please sign in again", "登录已过期，请重新登录")
	MessageForbidden      = i18n.T("You do not have permission for this action", "您无权执行此操作")
	MessageLoginError     = i18n.T("Wrong username or password", "用户名或密码错误")
	MessageVersionChanged = i18n.T("Someone else changed this record. The latest version is shown", "其他用户已修改此数据，已显示最新版本")
)
