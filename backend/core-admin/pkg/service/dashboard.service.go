package service

import (
	dashboardService "nomad-core/core-common/pkg/service/dashboard"

	"github.com/gofiber/fiber/v2"
)

// GetCoreDashboard godoc
// @Summary      Хяналтын самбар (өнөөдөр, энэ сар, төлөв, сүүлийн захиалга, дуусаж буй бараа, борлуулалтын тэргүүлэгч)
// @Tags         Dashboard
// @Accept       json
// @Produce      json
// @Security     BearerAuth
// @Success      200  {object}  structz.ResponseObj{}
// @Router       /core/dashboard [get]
func GetCoreDashboard(c *fiber.Ctx) error {
	return dashboardService.GetCoreDashboard(c)
}
