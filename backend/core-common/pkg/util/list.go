package util

import (
	"fmt"
	"strings"
	"sync"
	"unicode"

	"nomad-core/core-common/pkg/database"
	"nomad-core/core-common/pkg/structz"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
	"gorm.io/gorm/schema"
)

// MaxPageSize caps a page; PageSize 0 still means "every row".
const MaxPageSize = 1000

// ParseListRequest reads the ListRequest body; an empty body lists all.
func ParseListRequest(c *fiber.Ctx) (structz.ListRequest, error) {
	var input structz.ListRequest
	if len(c.Body()) == 0 {
		return input, nil
	}
	if err := c.BodyParser(&input); err != nil {
		return input, err
	}
	if input.PageNo < 1 {
		input.PageNo = 1
	}
	if input.PageSize < 0 {
		input.PageSize = 0
	}
	if input.PageSize > MaxPageSize {
		input.PageSize = MaxPageSize
	}
	return input, nil
}

// SnakeCase turns a camelCase field name into its snake_case column.
func SnakeCase(s string) string {
	var b strings.Builder
	for i, r := range s {
		if unicode.IsUpper(r) {
			if i > 0 {
				b.WriteByte('_')
			}
			r = unicode.ToLower(r)
		}
		b.WriteRune(r)
	}
	return b.String()
}

var schemaCache sync.Map

// columns returns the DB columns of model; filters and sorts may only name
// these, which keeps user input out of the SQL text.
func columns(model any) map[string]bool {
	s, err := schema.Parse(model, &schemaCache, database.NamingStrategy())
	if err != nil {
		return map[string]bool{}
	}
	cols := make(map[string]bool, len(s.DBNames))
	for _, n := range s.DBNames {
		cols[n] = true
	}
	return cols
}

// ApplyListFilters adds the input's filters on known columns of model.
// Unknown fields and operations are ignored.
func ApplyListFilters(db *gorm.DB, input structz.ListRequest, model any) *gorm.DB {
	cols := columns(model)
	for _, f := range input.Filter {
		col := SnakeCase(f.FieldName)
		if !cols[col] {
			continue
		}
		q := fmt.Sprintf("%q", col)
		switch strings.ToLower(f.Operation) {
		case "=", "":
			db = db.Where(q+" = ?", f.Value)
		case "!=":
			db = db.Where(q+" <> ?", f.Value)
		case "<", ">", "<=", ">=":
			db = db.Where(q+" "+f.Operation+" ?", f.Value)
		case "like":
			db = db.Where(q+"::text ILIKE ?", "%"+fmt.Sprint(f.Value)+"%")
		case "in":
			db = db.Where(q+" IN ?", toSlice(f.Value))
		case "notin":
			db = db.Where(q+" NOT IN ?", toSlice(f.Value))
		case "between":
			if v := toSlice(f.Value); len(v) == 2 {
				db = db.Where(q+" BETWEEN ? AND ?", v[0], v[1])
			}
		case "isnull":
			db = db.Where(q + " IS NULL")
		case "notnull":
			db = db.Where(q + " IS NOT NULL")
		}
	}
	return db
}

func toSlice(v any) []any {
	if s, ok := v.([]any); ok {
		return s
	}
	return []any{v}
}

// ApplyListSort orders by the requested known column, else by def.
func ApplyListSort(db *gorm.DB, sort structz.Sort, def string, model ...any) *gorm.DB {
	col := SnakeCase(sort.FieldName)
	if col == "" || (len(model) > 0 && !columns(model[0])[col]) {
		return db.Order(def)
	}
	dir := "ASC"
	if strings.EqualFold(sort.SortType, "desc") {
		dir = "DESC"
	}
	return db.Order(fmt.Sprintf("%q %s", col, dir))
}

// ApplyListPagination limits the query to the requested page.
func ApplyListPagination(db *gorm.DB, input structz.ListRequest) *gorm.DB {
	if input.PageSize == 0 {
		return db
	}
	page := input.PageNo
	if page < 1 {
		page = 1
	}
	return db.Offset((page - 1) * input.PageSize).Limit(input.PageSize)
}
