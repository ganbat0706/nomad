# REDLINE админ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `apps/admin`-ыг REDLINE брэнд рүү шилжүүлж, UI-г англи болгож, `seed-demo`-оор бодит өгөгдөл дүүргэж, 17 маршрут бүгдийг ажиллах байдалд оруулах.

**Architecture:** Дизайн нь `globals.css`-ийн `@theme` токеноос урсана — эхлээд токен, дараа нь бүрхүүл (sidebar/topbar/login), дараа нь өгөгдөл, хамгийн сүүлд хэлний орчуулга. Ийм дарааллаар явбал алхам бүрийн төгсгөлд систем ажиллах чадвартай хэвээр үлдэж, харуулахад бэлэн үр дүн эрт гарна.

**Tech Stack:** Next.js 16.5 (App Router), React 19.3, TypeScript strict, Tailwind v4 `@theme`, `@tanstack/react-table`, `react-hook-form` + `zod`, `sonner`, `lucide-react`. Backend: Go + Fiber + GORM + Postgres (`:9801`).

**Spec:** `docs/superpowers/specs/2026-12-11-admin-redline-design.md`

## Global Constraints

- Админы **UI текст бүгд англиар**, `<html lang="en">`. Кодын тайлбар (`//`, JSDoc) **монголоор хэвээр** — сохор орлуулалт хийхгүй.
- **Шинэ npm/go багц суулгахгүй.** Montserrat бол `next/font/google`.
- Өнгө: rail `#111111` · canvas `#FBEFE1` · surface `#FFFFFF` · accent `#B60110` · accent-soft `#F2D3CC` · rail-text `#FBEFE1`. `success`/`warning`/`info` хэвээр.
- `--radius-control: 0.375rem` **хэвээр** (pill биш) — pill зөвхөн нэвтрэх хуудасны үндсэн товчинд.
- `--font-display` (Montserrat) зөвхөн `PageHeader` гарчиг, stat card-ийн тоо, login гарчигт. Хүснэгт/форм Inter 13px.
- Нэг файл 250 мөрөөс хэтэрвэл салга.
- Тест ажиллуулагч байхгүй. Даалгавар бүрийн гарц: `npx tsc --noEmit` + `npx eslint src` (admin) эсвэл `go build ./... && go vet ./...` (backend) + заасан grep.
- `seed-demo` **идемпотент** байх ёстой — дахин ажиллуулахад давхардуулахгүй.
- Backend `:9801`, админ `:3111` дээр аль хэдийн асаалттай. Тестийн ажилтан: `qa-admin` (нууц үг session-ийн scratchpad-д).

## Review Focus

Spec-ийн шууд бичээгүй ч хэрэглэгчийг хамгийн их гэмтээх 5 төлөв:

1. **Хар rail дээрх dropdown/popover** — `user-menu`, `mobile-nav` цагаан surface дээр нээгдэх ёстой; rail-ийн ivory текстийн класс нь дотогшоо алдвал цагаан дээр цагаан текст болно. → Task 3.
2. **Орчуулгад `aria-label` мартагдах** — дэлгэц уншигчид монгол хэвээр үлдэж, `lang="en"` тул буруу дуудагдана. → Task 7–9.
3. **`seed-demo` хоёр дахь удаа** — `FirstOrCreate`-гүй хэсэг байвал бараа/захиалга давхарлаж, үлдэгдэл буруу болно. → Task 5, 6.
4. **Variant/үлдэгдэл таарахгүй** — storefront-ын өнгө/хэмжээ хослол DB-ийн `core_product_variant`-тай таарахгүй бол админ дээр "0 variant" харагдана. → Task 5.
5. **`zod` валидацийн мессеж** — орчуулахад схемийн `.min(1, "...")` мартагдвал форм монголоор алдаа өгнө. → Task 8, 9.

---

## Task 1: Дизайн токен ба фонт

**Files:**
- Modify: `apps/admin/src/app/globals.css`
- Modify: `apps/admin/src/app/layout.tsx`

**Interfaces:**
- Produces: Tailwind класс `bg-rail` `text-rail-text` `text-rail-text-muted` `border-rail-line` `bg-canvas` `bg-surface` `text-ink` `text-ink-soft` `text-muted` `text-muted-soft` `border-line` `border-line-soft` `border-line-strong` `bg-accent` `bg-accent-soft`; CSS хувьсагч `--font-display`.

- [ ] **Step 1: Өнгөний токенуудыг солих**

`globals.css`-ийн `@theme` доторх өнгөний блокыг:

```css
@theme {
  /* Текст */
  --color-ink: #111111;
  --color-ink-soft: #323232;
  --color-muted: #5a524c;
  --color-muted-soft: #8a8178;

  /* Гадаргуу */
  --color-canvas: #fbefe1;
  --color-surface: #ffffff;

  /* Хар бүрхүүл — зүүн цэс ба дээд мөр */
  --color-rail: #111111;
  --color-rail-text: #fbefe1;
  --color-rail-text-muted: #8d8781;
  --color-rail-line: #262626;
  --color-rail-hover: #1c1c1c;

  /* Хүрээ */
  --color-line: #e5dccf;
  --color-line-soft: #f0e7da;
  --color-line-strong: #d9cbbe;

  /* Утга заасан өнгө — улаан нь зөвхөн брэнд/CTA, ногоон нь амжилт */
  --color-accent: #b60110;
  --color-accent-soft: #f2d3cc;
  --color-success: #2d6549;
  --color-success-soft: #e6f0ea;
  --color-warning: #90640f;
  --color-warning-soft: #faf0dc;
  --color-info: #295778;
  --color-info-soft: #e7eff5;

  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-display: Pliant, var(--font-montserrat), ui-sans-serif, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
}
```

`--radius-*`, `--shadow-*`, `--rail-width*`, `--topbar-height`, `--ease-out-soft` **хэвээр**.

- [ ] **Step 2: `:focus-visible` ба `::selection`-ыг брэндийн улаан болгох**

```css
  :focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
    border-radius: var(--radius-control);
  }

  ::selection {
    background-color: var(--color-accent);
    color: var(--color-surface);
  }

  /* Checkbox/radio брэндийн улаан */
  input[type="checkbox"],
  input[type="radio"] {
    accent-color: var(--color-accent);
    cursor: pointer;
  }
```

- [ ] **Step 3: Montserrat нэмэх (`layout.tsx`)**

```ts
import { Inter, Montserrat } from "next/font/google";

// Pliant ирэх хүртэлх орлуулагч — зөвхөн гарчиг, тоон үзүүлэлтэд
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800"],
  display: "swap",
});
```

`<html lang="en" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>`,
`metadata` → `{ title: "REDLINE Admin", description: "REDLINE online store management system" }`.

- [ ] **Step 4: Шалгах**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src/app/globals.css src/app/layout.tsx
grep -n "cf3f28\|f2f0eb\|16150f" src/app/globals.css   # 0 илэрц
```

- [ ] **Step 5: Commit**

```bash
git add apps/admin/src && git commit -m "feat(admin): REDLINE өнгөний токен, Montserrat"
```

---

## Task 2: Брэндийн эд зүйлс

**Files:**
- Create: `apps/admin/src/components/brand/redline-shapes.ts`, `redline-mark.tsx`, `redline-wordmark.tsx`, `redline-pattern.tsx`
- Create: `apps/admin/src/app/icon.svg`
- Delete: `apps/admin/src/app/favicon.ico`

**Interfaces:**
- Produces: `<RedlineMark className?>`, `<RedlineWordmark className? label? preserveAspectRatio?>`, `<RedlinePattern count? accentIndex?>` — storefront-ынхтой **яг ижил гэрээ**.

- [ ] **Step 1: Хуулах**

```bash
cp apps/web/src/components/brand/*.ts apps/web/src/components/brand/*.tsx \
   apps/admin/src/components/brand/
```

- [ ] **Step 2: `redline-pattern.tsx`-ийн өнгийг админд тохируулах**

Storefront-д `text-charcoal` байсан — админд тийм токен байхгүй. `text-rail-text-muted`
болгон солино (хар дэвсгэр дээрх сул тэмдэг), улаан нь `text-accent`.

- [ ] **Step 3: Favicon**

`src/app/icon.svg` — тэмдэг (шугам + од) `#B60110` өнгөөр, 48×48 viewBox `54 28 1019 437`.
Хуучин `favicon.ico`-г устгана (Next.js `icon.svg`-г автоматаар авна).

- [ ] **Step 4: Шалгах ба commit**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src/components/brand
git add apps/admin/src && git commit -m "feat(admin): REDLINE лого компонент, favicon"
```

---

## Task 3: Бүрхүүл — sidebar, topbar, mobile nav, user menu

**Files:**
- Modify: `apps/admin/src/components/layout/sidebar.tsx`, `sidebar-nav.tsx`, `topbar.tsx`, `mobile-nav.tsx`, `user-menu.tsx`, `dashboard-shell.tsx`, `breadcrumbs.tsx`

- [ ] **Step 1: `Brand` компонентыг солих (`sidebar.tsx`)**

`N` үсгийн хайрцгийн оронд:

```tsx
<Link href="/" aria-label="REDLINE Admin — home" className={...}>
  {collapsed ? (
    <RedlineMark className="h-5 w-7 text-accent" />
  ) : (
    <RedlineWordmark className="h-[14px] w-[108px] text-rail-text" label="REDLINE" />
  )}
</Link>
```

- [ ] **Step 2: Sidebar дэвсгэрийг хар болгох**

`sidebar.tsx`, `mobile-nav.tsx`-ийн гадна хайрцаг: `bg-rail text-rail-text border-rail-line`.
Хумих товч: `text-rail-text-muted hover:text-rail-text`.

- [ ] **Step 3: `sidebar-nav.tsx` — идэвхтэй төлөв**

```tsx
// Идэвхтэй цэс: бага зэрэг цайвар дэвсгэр + зүүн талд брэндийн улаан зураас
active
  ? "bg-rail-hover text-rail-text before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:bg-accent"
  : "text-rail-text-muted hover:bg-rail-hover hover:text-rail-text"
```

Эцэг элементэд `relative` байх ёстой (`before` байрлахын тулд).
Бүлгийн гарчиг: `text-rail-text-muted text-[11px] uppercase tracking-[0.12em]`.

- [ ] **Step 4: `topbar.tsx` — мөн хар**

`bg-rail text-rail-text border-b border-rail-line`. Breadcrumb холбоос
`text-rail-text-muted hover:text-rail-text`, одоогийн хуудас `text-rail-text`.

- [ ] **Step 5: `user-menu.tsx` — dropdown цагаан хэвээр**

Товч нь rail дээр (`text-rail-text`), **нээгдэх хэсэг нь** `bg-surface text-ink
border-line shadow-[var(--shadow-pop)]` байх ёстой. Rail-ийн текстийн класс
dropdown руу **унаж болохгүй** — цагаан дээр ivory текст уншигдахгүй.

- [ ] **Step 6: Шалгах**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src/components/layout
```

Гар аргаар `http://localhost:3111` дээр: цэс хар, идэвхтэй мөрөнд улаан зураас,
хэрэглэгчийн цэс нээхэд цагаан дээр хар текст.

- [ ] **Step 7: Commit**

```bash
git add apps/admin/src && git commit -m "feat(admin): хар бүрхүүл — цэс, дээд мөр, хэрэглэгчийн цэс"
```

---

## Task 4: Нэвтрэх хуудас

**Files:**
- Modify: `apps/admin/src/app/login/page.tsx`, `login-form.tsx`

- [ ] **Step 1: Хоёр баганат байрлал (`page.tsx`)**

```tsx
<div className="grid min-h-dvh md:grid-cols-2">
  {/* Зүүн тал — брэндийн талбай. Утсанд нуугдана. */}
  <div className="relative hidden flex-col justify-between overflow-hidden bg-rail p-10 text-rail-text md:flex">
    <RedlinePattern count={12} />
    <RedlineWordmark className="relative h-5 w-[150px]" label="REDLINE" />
    <p className="relative font-display text-xs font-extrabold uppercase tracking-[0.3em]">
      Cross the line.
    </p>
  </div>
  <div className="flex items-center justify-center bg-canvas p-6">{/* форм */}</div>
</div>
```

- [ ] **Step 2: Формын гарчиг ба товч**

Гарчиг `font-display text-2xl font-extrabold uppercase` → "Sign in".
Үндсэн товч: `rounded-full h-11` (энэ бол pill ашиглах цорын ганц газар).
Утсанд формын дээр жижиг wordmark (`md:hidden`).

- [ ] **Step 3: Шалгах ба commit**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src/app/login
```

`http://localhost:3111/login` дээр 1440px ба 390px-д нүдээр шалгана.

```bash
git add apps/admin/src && git commit -m "feat(admin): REDLINE нэвтрэх дэлгэц"
```

---

## Task 5: Демо өгөгдөл — каталог

**Files:**
- Create: `backend/core-admin/cmd/seed-demo/main.go`, `catalog.go`, `data/catalog.json`
- Create: `apps/web/scripts/export-catalog.ts`

**Interfaces:**
- Produces: `seedCatalog(tx *gorm.DB) (categoryIDs map[string]uuid.UUID, productIDs map[string]uuid.UUID, err error)` — Task 6 эдгээр ID-г ашиглана.

- [ ] **Step 1: Storefront-ын каталогийг JSON болгож гаргах**

`apps/web/scripts/export-catalog.ts` — `catalog.ts`-ээс `categories` ба `products`-ыг
уншиж `backend/core-admin/cmd/seed-demo/data/catalog.json` руу бичнэ.

```bash
cd apps/web && npx tsx scripts/export-catalog.ts
```

`tsx` байхгүй бол: `node --experimental-strip-types scripts/export-catalog.ts`.

- [ ] **Step 2: Go бүтцүүд**

`catalog.go` дотор JSON-ы бүтцийг тусгасан struct (`demoCategory`, `demoProduct`,
`demoVariant`) + `//go:embed data/catalog.json`.

- [ ] **Step 3: Ангилал ба бараа үүсгэх (идемпотент)**

```go
// Slug-аар давхардуулахгүй — дахин ажиллуулахад шинэчилнэ, хувилахгүй
if err := tx.Where(models.CoreCategory{Slug: c.Slug}).
    Assign(models.CoreCategory{Name: c.Name, SortOrder: c.SortOrder}).
    FirstOrCreate(&category).Error; err != nil {
    return err
}
```

Бараа бүрт variant-уудыг `(product_id, color, size)`-аар `FirstOrCreate`.

- [ ] **Step 4: Агуулах ба үлдэгдэл**

2 агуулах (`REDLINE Central`, `REDLINE Darkhan`). Variant бүрт үлдэгдэл —
storefront-ын `stock` утгыг төв агуулахад, 30%-ийг Дархан руу.

- [ ] **Step 5: Шалгах**

```bash
cd backend && go build ./... && go vet ./...
go run ./core-admin/cmd/seed-demo
go run ./core-admin/cmd/seed-demo   # ХОЁР ДАХЬ УДАА — тоо өөрчлөгдөх ёсгүй
psql -h localhost -p 5432 -U bajuu -d nomad -tAc \
  "select (select count(*) from core_category), (select count(*) from core_product), (select count(*) from core_product_variant), (select count(*) from core_inventory);"
```

Хүлээлт: хоёр дахь ажиллуулалтын дараа тоо нь эхнийхтэй **яг ижил**.

- [ ] **Step 6: Commit**

```bash
git add backend apps/web/scripts && git commit -m "feat(backend): seed-demo — каталог, агуулах, үлдэгдэл"
```

---

## Task 6: Демо өгөгдөл — худалдаа ба маркетинг

**Files:**
- Create: `backend/core-admin/cmd/seed-demo/orders.go`, `marketing.go`
- Modify: `backend/core-admin/cmd/seed-demo/main.go`

**Interfaces:**
- Consumes: Task 5-ийн `seedCatalog` буцаасан `productIDs`, `categoryIDs`.

- [ ] **Step 1: Харилцагч (12)**

Монгол нэр, имэйл (`example.mn`), утас. `email`-ээр `FirstOrCreate`.

- [ ] **Step 2: Захиалга (25)**

Төлвүүд: `new`, `confirmed`, `shipped`, `delivered`, `cancelled` — тэнцүү тарааж.
Захиалга бүрт 1–4 мөр, бодит бараа/variant/үнээр. Огноог сүүлийн 60 хоногт
тараана (dashboard-ийн "өнөөдөр"/"энэ сар" хоёулаа мөртэй байхын тулд).
`orderNo`-оор идемпотент.

- [ ] **Step 3: Купон (5), сэтгэгдэл (20), тохиргоо (~8)**

Купон: 2 хувиар, 2 дүнгээр, 1 хугацаа дууссан. Сэтгэгдэл: 1–5 од, зарим нь
хүлээгдэж буй төлөвт. Тохиргоо: дэлгүүрийн нэр `REDLINE`, валют `MNT`,
хүргэлт үнэгүй болох босго `250000`.

- [ ] **Step 4: Шалгах**

```bash
cd backend && go build ./... && go vet ./... && go run ./core-admin/cmd/seed-demo
```

API-аар баталгаажуулах (token нь scratchpad-д):

```bash
for p in order customer coupon review setting; do
  echo -n "$p: "; curl -s -X POST "http://localhost:9801/core/$p/list" \
    -H "Authorization: Bearer $(cat <scratchpad>/qa-token.txt)" \
    -H "Content-Type: application/json" -d '{"pageNo":1,"pageSize":5}' \
    | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['count'])"
done
```

Хүлээлт: `order` 25, `customer` 12, `coupon` 5, `review` 20, `setting` ≥8.

- [ ] **Step 5: Commit**

```bash
git add backend && git commit -m "feat(backend): seed-demo — харилцагч, захиалга, купон, сэтгэгдэл"
```

---

## Task 7: Англи орчуулга A — бүрхүүл, нүүр, хуваалцсан компонент

**Files:**
- Modify: `src/lib/nav.ts`, `src/components/layout/*`, `src/app/login/*`, `src/app/(dashboard)/page.tsx`, `src/components/{page-header,stat-card,data-table*,empty-state,confirm-dialog,permission-denied,form-field,status-badge,tabs,density-toggle}.tsx`, `src/components/ui/*`

- [ ] **Step 1: `nav.ts`-ийн label-уудыг толийн дагуу солих** (Spec §6)

- [ ] **Step 2: Бүрхүүл ба хуваалцсан компонентуудын текст, `aria-label`, placeholder**

- [ ] **Step 3: `PageHeader`-т `font-display` залгах**

```tsx
<h1 className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">
```

`StatCard`-ийн тоонд мөн `font-display`.

- [ ] **Step 4: Шалгах**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src
grep -rlE "[а-яөүёА-ЯӨҮЁ]" src/components/layout src/lib/nav.ts src/app/login
```

Үлдсэн илэрц бүр **зөвхөн кодын тайлбар** байх ёстой — файл бүрийг нүдээр шалга.

- [ ] **Step 5: Commit**

```bash
git add apps/admin/src && git commit -m "feat(admin): англи UI — бүрхүүл, нүүр, хуваалцсан компонент"
```

---

## Task 8: Англи орчуулга B — захиалга, харилцагч, бараа

**Files:**
- Modify: `src/app/(dashboard)/orders/**`, `customers/**`, `products/**`, `src/components/orders/**`, `src/components/customers/**` (байгаа бол)

- [ ] **Step 1: Хүснэгтийн багана, шүүлтүүр, төлвийн нэрс**

Захиалгын төлөв: `new` → "New", `confirmed` → "Confirmed", `shipped` → "Shipped",
`delivered` → "Delivered", `cancelled` → "Cancelled".

- [ ] **Step 2: Формын талбар, `zod` мессеж**

`product-schema.ts` доторх бүх `.min(1, "...")`, `.email("...")` мессежийг англи болгох.

- [ ] **Step 3: `metadata.title` бүх page.tsx-д** — `"Orders · REDLINE Admin"` хэлбэрээр.

- [ ] **Step 4: Шалгах ба commit**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src
git add apps/admin/src && git commit -m "feat(admin): англи UI — захиалга, харилцагч, бараа"
```

---

## Task 9: Англи орчуулга C — үлдсэн домэйнүүд

**Files:**
- Modify: `src/components/{categories,inventory,coupons,reviews,content,staff,settings}/**`, `src/app/(dashboard)/{categories,inventory,coupons,reviews,content,staff,settings}/**`

- [ ] **Step 1: Домэйн бүрийн view, dialog, columns, types**

- [ ] **Step 2: `PermissionDenied`-ийн тайлбар бүрийг англи болгох**

- [ ] **Step 3: Шалгах**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src && npm run build
grep -rn "lang=\"mn\"" src                      # 0
grep -ri "nomad" src                            # 0
```

Үлдсэн кирилл илэрц бүрийг нэг бүрчлэн шалгаж, **зөвхөн тайлбар** болохыг батал.

- [ ] **Step 4: Commit**

```bash
git add apps/admin/src && git commit -m "feat(admin): англи UI — үлдсэн домэйнүүд"
```

---

## Task 10: Баримт ба эцсийн шалгалт

**Files:**
- Modify: `apps/admin/AGENTS.md`, `backend/README.md`, `CLAUDE.md`

- [ ] **Step 1: `apps/admin/AGENTS.md`** — stack, бүтэц, дизайн токен, брэндийн хуулбарын анхааруулга, `seed-demo`-ийн заавар.

- [ ] **Step 2: `backend/README.md`** — `seed-demo` хэсэг + **"бодит худалдаанд битгий ажиллуул"** анхааруулга.

- [ ] **Step 3: `CLAUDE.md`** — админ "хараахан эхлээгүй" гэснийг засах.

- [ ] **Step 4: Эцсийн шалгалт**

```bash
cd apps/admin && npx tsc --noEmit && npx eslint src && npm run build
cd ../../backend && go build ./... && go vet ./...
```

- [ ] **Step 5: End-to-end — `qa-admin`-аар нэвтэрч 17 маршрут**

`/` `/orders` `/orders/[id]` `/customers` `/customers/[id]` `/products`
`/products/new` `/products/[id]` `/categories` `/inventory`
`/inventory/warehouses` `/coupons` `/reviews` `/content` `/staff` `/settings` `/login`

Маршрут бүрт: хүснэгт мөртэй, console цэвэр, монгол текст харагдахгүй.

- [ ] **Step 6: Commit**

```bash
git add -A apps/admin backend docs CLAUDE.md
git commit -m "docs: REDLINE админы баримт"
```
