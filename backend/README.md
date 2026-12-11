# NOMAD backend

Монголын streetwear дэлгүүрийн backend. `back-core` загвараар бичигдсэн:
Go + Fiber + GORM + Postgres, нэг Go module (`nomad-core`), API бүр тусдаа
хавтас (одоогоор `core-admin`; дэлгүүрийн нийтийн API `core-shop` нь хожим).

## Бүтэц

```
core-common/pkg/   хуваалцсан логик — models, service, util, structz, seed
core-admin/        админ панелийн API (cmd/main.go, pkg/routing, pkg/service)
core-shop/         дэлгүүрийн нийтийн API (хоосон, Phase 2)
migrations/        дугаарласан SQL — гараар ажиллуулна
```

## Эхлүүлэх

```bash
cp .env.example .env          # утгуудаа тохируул
createdb nomad
make migrate                  # 36 хүснэгт үүснэ
make seed                     # эрх + Администратор дүр + анхны ажилтан
make run                      # http://localhost:9801
```

Анхны ажилтан: `ADMIN_USERNAME` (анхдагч `admin`) ба `ADMIN_PASSWORD`.
Нууц үг өгөөгүй бол түр `admin123` тавигдана — **нэвтэрсний дараа заавал соль**.

## Гэрээ

Бүх хариу HTTP 200, нэг хэлбэртэй:

```json
{ "responseCode": true, "responseMsg": "Success", "data": {}, "count": 0 }
```

Амжилтыг `responseCode`-оор шалгана, HTTP статусаар биш. Цорын ганц
үл хамаарах зүйл — token хүчингүй үед 401.

Жагсаалт бүр `POST /core/<entity>/list`, body нь `structz.ListRequest`
(`filter[]`, `pageNo`, `pageSize`, `sort`, `preloads`). `pageSize: 0` = бүгд.

Эрх: JWT (RS256) доторх `<entity>.list|create|update|delete` түлхүүрүүд.

## Аюулгүй байдал

`.env`, `*.key` файлыг **хэзээ ч commit хийхгүй** (`.gitignore`-д бий).
Production-д RS256 түлхүүрийг volume/secret-ээр өгнө, image дотор хуулахгүй.
