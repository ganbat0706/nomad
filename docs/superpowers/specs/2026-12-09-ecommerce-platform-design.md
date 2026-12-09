# Ecommerce платформ — Дизайн / Spec

- **Огноо:** 2026-12-09
- **Төлөв:** Батлагдсан (архитектур A)
- **Лавлах сайт:** https://nude-project.com/ (Shopify дээрх streetwear дэлгүүр)

---

## 1. Зорилго ба хамрах хүрээ

Монголын зах зээлд зориулсан fashion/streetwear онлайн дэлгүүр. Бодит худалдаанд
орох систем — demo биш.

**Амжилтын шалгуур (нээлтийн өдөр):**
хэрэглэгч бараа сонгоно → хэмжээ/өнгө сонгоно → сагсална → QPay-ээр төлнө →
захиалга админ дээр орж ирнэ → агуулахын үлдэгдэл автоматаар хасагдана.

**Хамрах хүрээнээс гадуур (одоохондоо):**
- Odoo-тэй холболт (хожим нягтлан бодох тал руу)
- Олон улсын хүргэлт, олон валют
- Картын шууд төлбөр (Golomt/Хаан eCommerce) — банктай гэрээ хийсний дараа
- Рассрочка (Storepay/Pocket)
- Мобайл апп

## 2. Систем архитектур

```
                    ┌──────────────────────┐
   Худалдан авагч ──│  apps/web (Next.js)  │──┐
                    │  Vercel              │  │
                    └──────────────────────┘  │  HTTPS / REST
                                              ├──────▶  backend (Go + Fiber)
                    ┌──────────────────────┐  │        api.<domain>.mn
   Ажилтан     ─────│ apps/admin (Next.js) │──┘        танай сервер, Docker
                    │  Vercel              │                  │
                    └──────────────────────┘                  │
                                                    ┌─────────┴─────────┐
                                                    │                   │
                                              PostgreSQL 17        MinIO (S3)
                                                                   зураг/медиа
    QPay  ───webhook──▶  backend
```

Гурван систем бие даан deploy хийгдэнэ. Хоорондоо зөвхөн HTTP REST API-гаар
харьцана. Next.js хоёулаа Go API руу шууд ханддаг — дунд давхарга байхгүй.

### Яагаад монорепо
Гурван систем тусдаа deploy хийгдэх боловч нэг Git repo дотор сууна. Шалтгаан:
backend-ийн OpenAPI тодорхойлолтоос TypeScript client автоматаар үүсгэж,
`packages/api-client` дотор хуваалцана. API өөрчлөгдвөл веб талд compile
алдаа гарч, production дээр биш хөгжүүлэлтийн үед илэрнэ.

## 3. Repo бүтэц

```
ecommerce/
├── backend/                  Go workspace
│   ├── go.work
│   ├── core-common/          хуваалцсан сан (DB, auth, logger, errors, config)
│   ├── api-shop/             storefront-д зориулсан нийтийн API
│   ├── api-admin/            админд зориулсан API
│   └── migrations/           SQL migration файлууд
├── apps/
│   ├── web/                  Next.js 16 storefront       → Vercel
│   └── admin/                Next.js 16 админ панель     → Vercel
├── packages/
│   ├── api-client/           OpenAPI-аас үүссэн TS client
│   └── ui/                   хуваалцсан UI (Tailwind preset, components)
├── docker/                   docker-compose, Dockerfile, nginx
├── docs/
└── .gitlab-ci.yml
```

**Яагаад api-shop ба api-admin тусдаа:** нийтийн API болон админ API нь өөр
эрхийн загвар, өөр rate limit, өөр гадагш харах гадаргуутай. Тусдаа binary
болгосноор админ endpoint нь интернэтэд огт гарахгүй байх сонголт үлдэнэ.
Хоёулаа `core-common`-г хуваалцана.

## 4. Өгөгдлийн загвар

Бүх хүснэгт `id uuid`, `created_at`, `updated_at`, `deleted_at` (soft delete)
талбартай.

### Каталог
| Хүснэгт | Гол талбарууд |
|---|---|
| `categories` | slug, parent_id, sort_order, is_active, image_url |
| `category_translations` | category_id, locale, name, description |
| `products` | slug, category_id, brand, status(draft/active/archived), base_price, compare_at_price, is_featured |
| `product_translations` | product_id, locale, name, description, care_info |
| `product_images` | product_id, url, alt, sort_order, variant_id (nullable) |
| `product_options` | product_id, name (Хэмжээ/Өнгө), sort_order |
| `product_option_values` | option_id, value, hex (өнгөнд), sort_order |
| `product_variants` | product_id, sku, price, compare_at_price, barcode, weight_gram, is_active |
| `variant_option_values` | variant_id, option_value_id (M:N холбоос) |

Үнэ **variant дээр** байна — ижил цамцны XL нь илүү үнэтэй байж болно.
`products.base_price` нь зөвхөн жагсаалтад "эхлэх үнэ" харуулахад.

### Агуулах
| Хүснэгт | Гол талбарууд |
|---|---|
| `warehouses` | code, name, address, is_default |
| `inventory` | variant_id, warehouse_id, quantity, reserved_quantity |
| `inventory_movements` | variant_id, warehouse_id, delta, reason, reference_id |

Боломжит үлдэгдэл = `quantity - reserved_quantity`. Бүх өөрчлөлт
`inventory_movements` дээр мөр үлдээнэ — хэзээ, яагаад өөрчлөгдсөн нь мөрдөгдөнө.

### Хэрэглэгч ба захиалга
| Хүснэгт | Гол талбарууд |
|---|---|
| `customers` | email, phone, password_hash, name, email_verified_at, locale |
| `addresses` | customer_id, receiver_name, phone, province, district, khoroo, detail, is_default |
| `admin_users` | email, password_hash, name, role(owner/manager/staff), is_active |
| `carts` | token, customer_id (nullable), currency, expires_at |
| `cart_items` | cart_id, variant_id, quantity, unit_price_snapshot |
| `orders` | order_number, customer_id, status, payment_status, fulfillment_status, subtotal, discount_total, shipping_total, grand_total, address snapshot, note |
| `order_items` | order_id, variant_id, sku, name_snapshot, unit_price, quantity, line_total |
| `order_status_history` | order_id, from_status, to_status, actor, note |
| `payments` | order_id, provider(qpay/bank_transfer/cod), provider_invoice_id, amount, status, raw_payload |

Захиалгад барааны нэр/үнэ **snapshot** хэлбэрээр хадгална — дараа бараа
өөрчлөгдсөн ч хуучин захиалга хэвээрээ харагдана.

**Захиалгын төлөв:** `pending → confirmed → packed → shipped → delivered`
(+ `cancelled`, `refunded`)
**Төлбөрийн төлөв:** `unpaid → pending → paid → failed → refunded`

### Маркетинг / нэмэлт
| Хүснэгт | Гол талбарууд |
|---|---|
| `coupons` | code, type(percent/fixed/free_shipping), value, min_subtotal, starts_at, ends_at, usage_limit, used_count |
| `coupon_redemptions` | coupon_id, order_id, customer_id |
| `wishlists` | customer_id, variant_id |
| `reviews` | product_id, customer_id, order_id, rating, body, status(pending/approved/rejected) |
| `shipping_methods` | code, name, price, free_above, estimated_days, zones |
| `banners` | placement, image_url, link_url, sort_order, starts_at, ends_at |
| `cms_pages` | slug, is_published + `cms_page_translations` |
| `settings` | key, value (jsonb) |
| `notification_log` | channel(email/sms), template, recipient, status, payload |

### Олон хэл
Орчуулагдах текст бүр тусдаа `*_translations` хүснэгтэд (`locale` = `mn` | `en`).
JSONB багана биш шалтгаан: хэлээр хайх, орчуулга дутуу барааг олох, админ дээр
хэл тус бүрээр засварлах нь хүснэгттэй бол хялбар.

## 5. API гэрээ

Үндсэн зам: `/api/v1`. Хариултын стандарт хэлбэр:

```jsonc
// Амжилттай
{ "data": { ... }, "meta": { "page": 1, "limit": 20, "total": 134 } }
// Алдаа
{ "error": { "code": "VARIANT_OUT_OF_STOCK", "message": "...", "details": { ... } } }
```

Алдааны `code` нь тогтмол мөр — веб тал түүгээр нь салгаж монгол мэдэгдэл
харуулна. HTTP статус код нь ангиллыг л заана.

### api-shop (нийтийн)
```
GET    /v1/categories                      модны мод
GET    /v1/products                        шүүлт: category, size, color, price, sort, q
GET    /v1/products/:slug                  variant, зураг, option-той бүтнээр
POST   /v1/cart                            сагс үүсгэх (guest token буцаана)
GET    /v1/cart/:token
POST   /v1/cart/:token/items
PATCH  /v1/cart/:token/items/:id
DELETE /v1/cart/:token/items/:id
POST   /v1/cart/:token/coupon
POST   /v1/checkout                        захиалга үүсгэх + үлдэгдэл барих
POST   /v1/payments/qpay/invoice           QR үүсгэх
POST   /v1/payments/qpay/callback          QPay webhook (гарын үсэг шалгана)
GET    /v1/orders/track/:number            нэвтрэхгүйгээр хаяг хөөх
POST   /v1/auth/register | login | refresh | logout | forgot | reset
GET    /v1/me | /v1/me/orders | /v1/me/addresses | /v1/me/wishlist
GET    /v1/shipping-methods
GET    /v1/pages/:slug | /v1/banners
```

### api-admin (эрх шаардана)
```
CRUD   /v1/admin/products, variants, categories, banners, pages, coupons
GET    /v1/admin/orders                    шүүлт: төлөв, огноо, хэрэглэгч
PATCH  /v1/admin/orders/:id/status
POST   /v1/admin/orders/:id/payment/confirm   дансаар төлсөн гар баталгаажуулалт
GET    /v1/admin/inventory | POST /v1/admin/inventory/adjust
GET    /v1/admin/reviews | PATCH /v1/admin/reviews/:id/status
GET    /v1/admin/dashboard                 борлуулалт, захиалга, топ бараа
CRUD   /v1/admin/users                     зөвхөн owner
```

## 6. Нэвтрэлт ба эрх

- **Нууц үг:** bcrypt (cost 12)
- **Token:** JWT, **RS256** (танай back-core-той ижил). Access 15 мин,
  refresh 30 хоног.
- **Storefront:** token нь `httpOnly` + `Secure` + `SameSite=Lax` cookie дотор.
  localStorage ашиглахгүй — XSS-ээс хамгаална.
- **Admin:** тусдаа түлхүүрийн хос, тусдаа cookie домэйн. Худалдан авагчийн
  token админ API-д хүчингүй.
- **Эрх (RBAC):** `owner` (бүгд + хэрэглэгч удирдах), `manager` (бараа,
  захиалга, хөнгөлөлт), `staff` (зөвхөн захиалга харах/төлөв солих).
- **Rate limit:** нэвтрэх/бүртгүүлэх endpoint дээр IP тутамд 5/мин.

## 7. Төлбөрийн урсгал (QPay)

```
1. Хэрэглэгч checkout дарна
2. backend: захиалга pending төлөвтэй үүснэ + үлдэгдлийг 15 мин барина (reserve)
3. backend → QPay: нэхэмжлэх үүсгэнэ → QR зураг + deeplink буцаана
4. Хэрэглэгч банкны аппаар төлнө
5. QPay → backend webhook: гарын үсэг шалгана → төлбөр paid
6. backend: reserved → quantity-с хасна, захиалга confirmed, и-мэйл/SMS илгээнэ
7. 15 мин дотор төлөөгүй бол: reserve суларна, захиалга cancelled
```

**Чухал:** webhook нь нэг захиалгад олон удаа ирж болно (idempotent байх ёстой).
`provider_invoice_id` дээр unique index тавьж, давхар боловсруулалтаас сэргийлнэ.
Мөн webhook-д найдахгүй — хэрэглэгчийн дэлгэц дээр 3 секунд тутам статус асууна
(polling), аль нь түрүүлнэ тэр баталгаажуулна.

**Дансаар шилжүүлэх / бэлнээр:** захиалга `pending`/`unpaid` төлөвтэй үүснэ,
үлдэгдэл баригдана (24 цаг), админ гараар баталгаажуулсны дараа `confirmed`.

## 8. Зураг ба медиа

MinIO (S3-нийцтэй) танай сервер дээр, docker-compose дотор. Орчны хувьсагч
солиод Cloudflare R2 эсвэл AWS S3 руу шилжих боломжтой.

- Админ зураг оруулахад **presigned URL**-ээр шууд MinIO руу илгээнэ — Go API
  дундуур том файл дамжуулахгүй.
- Next.js `next/image` ашиглан хэмжээ өөрчилж, WebP/AVIF болгоно.
- Fashion сайтад зураг хамгийн хүнд ачаалал тул `remotePatterns` зөв тохируулж,
  CDN кэш 1 жилээр тавина.

## 9. Storefront дизайн чиглэл

Орчин үеийн streetwear/editorial шинж:
- **Фрэймворк:** Next.js 16 App Router, Server Components, Tailwind v4, shadcn/ui
- **Өнгө:** хар-цагаан суурь, нэг өргөлтийн өнгө. Dark mode дэмжинэ.
- **Typography:** том, зоригтой гарчиг (display font) + цэвэр sans body.
  Монгол кирилл сайн дэмждэг фонт сонгоно (Inter / Geist).
- **Layout:** бүтэн дэлгэцийн hero, 2-4 баганын бараанд зориулсан сүлжээ,
  hover дээр 2 дахь зураг гарч ирэх, зөөлөн transition.
- **Mobile-first** — Монголд урсгалын 80%+ нь утас.
- **Гүйцэтгэл:** каталог бүхэлдээ server-side render + ISR, LCP < 2.5s.
- **Хүртээмж:** клавиатураар бүрэн ажиллана, зөв contrast, alt текст.

## 10. Админ панель

- Next.js 16, shadcn/ui, өгөгдөлд баялаг хүснэгт (TanStack Table)
- Дэлгэцүүд: Dashboard, Бараа, Ангилал, Захиалга, Хэрэглэгч, Агуулах,
  Купон, Сэтгэгдэл, Баннер/CMS, Тохиргоо, Ажилтан
- Барааны засварлах дэлгэц: option-оос variant-ууд автоматаар үүсгэх
  (Хэмжээ: S/M/L/XL × Өнгө: Хар/Цагаан → 8 variant)
- Захиалгын дэлгэц: бүтэн түүх, төлбөр баталгаажуулах, төлөв солих,
  хэвлэх хуудас

## 11. Алдаа боловсруулалт

- Go талд typed error: `AppError{Code, Message, HTTPStatus, Cause}`.
  Handler-ууд үүнийг буцаана, нэг middleware HTTP хариу болгож хөрвүүлнэ.
- **Хэрэглэгчид дотоод алдааны дэлгэрэнгүйг хэзээ ч харуулахгүй** — лог руу
  бүтнээр, хэрэглэгчид код + ойлгомжтой монгол мэдэгдэл.
- Бүх хүсэлтэд `X-Request-ID`, логт бүтэцтэй (JSON) бичнэ.
- Next.js талд `error.tsx` / `not-found.tsx` бүх route сегментэд.

## 12. Тест

- **Go:** домэйн логикт (үнэ бодох, үлдэгдэл барих, купон хэрэглэх) нэгжийн
  тест; handler-уудад testcontainers дээр жинхэнэ Postgres-тэй
  integration тест. TDD — тест эхэлж бичнэ.
- **Next.js:** Vitest + Testing Library гол компонентод; Playwright-аар
  "бараа сонгох → сагслах → захиалах" гэсэн гол урсгалд e2e тест.
- **CI:** merge бүрд бүх тест гүйнэ.

## 13. Deploy ба CI/CD

| Юу | Хаана | Яаж |
|---|---|---|
| `apps/web` | Vercel project #1 | Root Directory = `apps/web`, GitLab холболт |
| `apps/admin` | Vercel project #2 | Root Directory = `apps/admin` |
| `backend` | танай сервер | GitLab CI → Docker image → registry → SSH deploy |
| Postgres, MinIO | танай сервер | docker compose, өдөр тутмын нөөцлөлт |

`.gitlab-ci.yml` үе шатууд: `lint → test → build → deploy`.
Backend-ийн өөрчлөлт зөвхөн `backend/**` өөрчлөгдсөн үед л гүйнэ.

**Орчны хувьсагч:** `.env.example` файл repo дотор, бодит утга нь GitLab CI
variable болон Vercel environment дээр. Нууц утга Git дотор хэзээ ч орохгүй.

## 14. Үе шатууд

### Phase 1 — Зарж эхлэх чадвар (хамгийн чухал)
Монорепо + Go workspace + Postgres migration
каталог (ангилал, бараа, variant, зураг)
сагс + checkout + захиалга
хэрэглэгчийн бүртгэл/нэвтрэлт
админ: бараа CRUD, захиалга харах/төлөв солих
storefront: нүүр, каталог, барааны хуудас, сагс, checkout
төлбөр: дансаар шилжүүлэх (гар баталгаажуулалт)

### Phase 2 — Автоматжуулалт
QPay холболт (QR, webhook, polling, idempotency)
агуулахын үлдэгдэл барих/хасах, хөдөлгөөний түүх
хүргэлтийн төлбөр, бүсчлэл
и-мэйл/SMS мэдэгдэл (захиалга баталгаажсан, илгээсэн)
админ: агуулах, dashboard

### Phase 3 — Өсөлт
олон хэл (mn/en) бүрэн
wishlist, купон/хөнгөлөлт, сэтгэгдэл
захиалга хаана явааг харах хуудас
SEO (sitemap, structured data, OG зураг), баннер/CMS админаас
гүйцэтгэлийн тааруулалт

## 15. Нээлттэй асуултууд

- QPay merchant эрх, API түлхүүр хэзээ гарах вэ?
- Хүргэлтийг өөрсдөө хийх үү, эсвэл түнш компани (Shuurhai, Tuvshin) ашиглах уу?
- SMS үйлчилгээ аль нь (Mobicom/Unitel API)?
- Домэйн нэр юу вэ?
- Эхний барааны тоо хэд вэ (каталог оруулах ажлын хэмжээг тодорхойлно)?
