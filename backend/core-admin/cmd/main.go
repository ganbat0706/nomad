package main

import (
	"log"
	"os"

	adminRouter "nomad-core/core-admin/pkg/routing"
	"nomad-core/core-common/pkg/database"
	_ "nomad-core/core-common/pkg/seed" // эрхийн жагсаалтыг util-д бүртгэнэ (init)
	"nomad-core/core-common/pkg/util"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/joho/godotenv"
)

// @title           NOMAD Admin API
// @version         1.0
// @BasePath        /
// @securityDefinitions.apikey BearerAuth
// @in              header
// @name            Authorization
// @description     "Bearer {token}" хэлбэрээр оруулна
func main() {
	_ = godotenv.Load()

	// RS256 түлхүүр байхгүй бол (JWT_KEY_AUTOGEN=true үед) үүсгэнэ — түлхүүргүй
	// бол token гаргаж чадахгүй тул энд зогсох нь зөв.
	if err := util.EnsureKeys(); err != nil {
		log.Fatalf("JWT түлхүүр ачаалж чадсангүй: %v", err)
	}

	database.ConnectToDB()

	app := fiber.New(fiber.Config{BodyLimit: 50 * 1024 * 1024})
	app.Use(cors.New(cors.Config{
		AllowOriginsFunc: func(string) bool { return true },
		AllowMethods:     "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS",
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		MaxAge:           86400,
	}))

	// Load balancer /監視-д зориулсан хөнгөн шалгалт — DB-д хүрэхгүй.
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"responseCode": true, "responseMsg": "OK"})
	})

	adminRouter.CoreAuthRouter(app)

	// Каталог
	adminRouter.CoreCategoryRouter(app)
	adminRouter.CoreProductRouter(app) // variant-ууд үүн дотор

	// Худалдаа ба агуулах
	adminRouter.CoreOrderRouter(app)
	adminRouter.CorePaymentRouter(app)
	adminRouter.CoreCustomerRouter(app)
	adminRouter.CoreInventoryRouter(app)
	adminRouter.CoreWarehouseRouter(app)

	// Маркетинг ба контент
	adminRouter.CoreCouponRouter(app)
	adminRouter.CoreReviewRouter(app)
	adminRouter.CoreBannerRouter(app)
	adminRouter.CoreCmsPageRouter(app)

	// Тохиргоо ба ажилтан
	adminRouter.CoreSettingRouter(app)
	adminRouter.CoreShippingMethodRouter(app)
	adminRouter.CoreUserRouter(app)
	adminRouter.CoreRoleRouter(app) // /core/role + /core/permission/list
	adminRouter.CoreModuleLogRouter(app)

	// Хяналтын самбар
	adminRouter.CoreDashboardRouter(app)

	app.Use(func(c *fiber.Ctx) error { return c.SendStatus(404) })

	port := os.Getenv("PORT")
	if port == "" {
		port = ":9999"
	}
	log.Fatal(app.Listen(port))
}
