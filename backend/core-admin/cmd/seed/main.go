// Хоосон өгөгдлийн санг ажиллах чадвартай болгоно: эрхүүдийг бүртгэж,
// бүх эрхтэй Administrator дүр болон анхны ажилтны бүртгэлийг үүсгэнэ.
// Дахин ажиллуулахад аюулгүй — байгаа мөрийг давхардуулахгүй, шинэчилнэ.
//
//	go run ./core-admin/cmd/seed
//	ADMIN_USERNAME=admin ADMIN_PASSWORD=<нууц үг> go run ./core-admin/cmd/seed
package main

import (
	"log"
	"os"
	"strings"

	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/models"
	"nomad-core/core-common/pkg/seed"
	"nomad-core/core-common/pkg/util"

	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

const adminRoleKey = "admin"

func main() {
	_ = godotenv.Load()
	database.ConnectToDB()

	if err := database.DB.Transaction(run); err != nil {
		log.Fatalf("seed амжилтгүй: %v", err)
	}
	log.Println("seed амжилттай")
}

func run(tx *gorm.DB) error {
	permissions, err := syncPermissions(tx)
	if err != nil {
		return err
	}
	role, err := syncAdminRole(tx, permissions)
	if err != nil {
		return err
	}
	return syncAdminUser(tx, role)
}

// syncPermissions нь seed.Permissions-ийг DB-тэй тэнцүүлнэ. Байхгүйг нэмж,
// байгаагийн харагдах нэр/бүлгийг шинэчилнэ. Устгахгүй — хуучин эрх дүрд
// холбоостой байж болно.
func syncPermissions(tx *gorm.DB) ([]models.CorePermission, error) {
	for _, p := range seed.Permissions {
		var existing models.CorePermission
		res := tx.Where("key = ?", p.Key).First(&existing)
		if res.RowsAffected == 0 {
			if err := tx.Create(&models.CorePermission{
				Key: p.Key, Name: p.Name, Type: "api",
				PermissionGroup: p.PermissionGroup, Path: p.Path, SortOrder: p.SortOrder,
			}).Error; err != nil {
				return nil, err
			}
			continue
		}
		existing.Name = p.Name
		existing.PermissionGroup = p.PermissionGroup
		existing.Path = p.Path
		existing.SortOrder = p.SortOrder
		if err := tx.Save(&existing).Error; err != nil {
			return nil, err
		}
	}

	var all []models.CorePermission
	if err := tx.Where("key IN ?", seed.PermissionKeys()).Find(&all).Error; err != nil {
		return nil, err
	}
	return all, nil
}

// syncAdminRole нь бүх эрхтэй Administrator дүрийг үүсгэж, эрхийн холбоосыг
// одоогийн жагсаалттай тэнцүүлнэ.
func syncAdminRole(tx *gorm.DB, permissions []models.CorePermission) (*models.CoreRole, error) {
	var role models.CoreRole
	res := tx.Where("key = ?", adminRoleKey).First(&role)
	if res.RowsAffected == 0 {
		role = models.CoreRole{Key: adminRoleKey, Label: "Администратор", Builtin: true}
		if err := tx.Create(&role).Error; err != nil {
			return nil, err
		}
	}

	if err := tx.Where("role_id = ?", role.Id).Delete(&models.CoreRolePermission{}).Error; err != nil {
		return nil, err
	}
	links := make([]models.CoreRolePermission, 0, len(permissions))
	for _, p := range permissions {
		links = append(links, models.CoreRolePermission{RoleId: role.Id, PermissionId: p.Id})
	}
	if len(links) > 0 {
		if err := tx.Create(&links).Error; err != nil {
			return nil, err
		}
	}
	return &role, nil
}

// syncAdminUser нь анхны ажилтныг үүсгэнэ. Нууц үг зөвхөн ШИНЭЭР үүсгэх үед
// тавигдана — байгаа хэрэглэгчийн нууц үгийг дарж бичихгүй.
func syncAdminUser(tx *gorm.DB, role *models.CoreRole) error {
	username := strings.TrimSpace(os.Getenv("ADMIN_USERNAME"))
	if username == "" {
		username = "admin"
	}
	password := os.Getenv("ADMIN_PASSWORD")
	if password == "" {
		password = "admin123"
		log.Printf("ADMIN_PASSWORD тохируулаагүй тул түр нууц үг '%s' ашиглав — нэвтэрсний дараа заавал соль", password)
	}

	var user models.CoreUser
	res := tx.Where("username = ?", username).First(&user)
	if res.RowsAffected == 0 {
		hash, err := util.HashPassword(password)
		if err != nil {
			return err
		}
		user = models.CoreUser{
			Username: username, PasswordHash: hash,
			Name: "Администратор", Initials: "AD", Active: true,
		}
		if err := tx.Create(&user).Error; err != nil {
			return err
		}
		log.Printf("ажилтан '%s' үүслээ", username)
	}

	var link models.CoreUserRole
	if r := tx.Where("user_id = ? AND role_id = ?", user.Id, role.Id).First(&link); r.RowsAffected == 0 {
		return tx.Create(&models.CoreUserRole{UserId: user.Id, RoleId: role.Id}).Error
	}
	return nil
}
