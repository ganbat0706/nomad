.PHONY: build vet fmt test migrate seed run swagger

build:
	go build ./...

vet:
	go vet ./...

fmt:
	gofmt -l .

test:
	go test ./...

# Migration-ийг дарааллаар ажиллуулна. DB_NAME-ийг орчноосоо өг.
DB_NAME ?= nomad
migrate:
	@for f in migrations/*.sql; do \
		echo "→ $$f"; \
		psql -q -d $(DB_NAME) -v ON_ERROR_STOP=1 -f $$f || exit 1; \
	done
	@echo "migration дууслаа"

# Анхны ажилтан, эрх, дүрийг үүсгэнэ. Нууц үгийг орчноос өг:
#   ADMIN_PASSWORD=... make seed
seed:
	go run ./core-admin/cmd/seed

run:
	go run ./core-admin/cmd

swagger:
	$$(go env GOPATH)/bin/swag init -g core-admin/cmd/main.go -o core-admin/docs --parseDependency
