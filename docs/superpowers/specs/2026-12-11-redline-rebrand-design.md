# REDLINE брэнд шилжилт — Дизайн / Spec

- **Огноо:** 2026-12-11
- **Төлөв:** Батлагдсан
- **Хамрах хүрээ:** `apps/web` (storefront) бүхэлдээ
- **Эх сурвалж:** `redline-homepage (2).html` (ажиллагаатай mockup), `redline-web-brand-guide.md`

---

## 1. Зорилго

`apps/web` дээр одоо байгаа **NOMAD** брэндийн storefront-ыг **REDLINE** брэнд рүү
бүрэн шилжүүлэх: өнгөний систем, фонт, лого, хуудасны хүрээ (header/footer),
нүүр хуудасны модулиуд болон mockup дээрх шинэ функцууд.

**Амжилтын шалгуур**

- Нүүр хуудас mockup-ийн дараалал, өнгө, хэмнэлийг давтана.
- Бусад 12 маршрут шинэ брэндийн өнгө/фонтоор зөрчилгүй харагдана.
- `npx tsc --noEmit` цэвэр, хуучин токен нэрсийн grep 0 илэрц.
- Vercel дээр build хийгдэж production-д гарна.

**Хамрах хүрээнээс гадуур**

- Backend холболт (`lib/catalog.ts` mock хэвээр).
- i18n (хоёр хэл) — UI текст **зөвхөн англи**.
- Бодит гэрэл зураг, бодит бараа/үнэ — эдгээр `[TBD]` хэвээр.

---

## 2. Шийдэгдсэн сонголтууд

| Асуулт | Шийдвэр |
|---|---|
| Хүрээ | Бүтэн брэнд солих (бүх маршрут) |
| UI хэл | **Англи** (`lang="en"`) — CLAUDE.md-ийн дүрэм. Mockup-ийн монгол текстийг орчуулна |
| Mock өгөгдөл | Одоогийн `catalog.ts` хэвээр, зөвхөн брэндийн нэр/мета солигдоно |
| Loader + гэрлийн шугам | Хоёуланг нь хэрэгжүүлнэ |
| Шинэ функц | Hero слайдер, хүслийн жагсаалт, түргэн нэмэх, улс/валют modal — бүгд |

---

## 3. Дизайн систем

### 3.1 Өнгөний токен (`src/app/globals.css`)

Токенуудын **нэр ба утга хоёулаа** солигдоно. Брэндийн нэршил кодонд
шууд уншигдахын тулд `bone`/`accent` гэх NOMAD-ийн нэрс үлдэхгүй.

| Хуучин токен | Шинэ токен | Утга | Хувь |
|---|---|---|---|
| `--color-bone` | `--color-ivory` | `#FBEFE1` | 60% — хуудасны дэвсгэр |
| `--color-ink` | `--color-ink` | `#111111` | 25% — header, текст, хар хэсэг |
| `--color-accent` | `--color-red` | `#B60110` | 10% — шугам, од, шошго, товчны hover |
| `--color-accent-soft` | `--color-blush` | `#F2D3CC` | 5% — ангиллын хавтан, Members |
| `--color-ink-soft` | `--color-charcoal` | `#323232` | хар дээрх хээ, hero дэвсгэр |
| `--color-muted` | `--color-muted` | `#5A524C` | хоёрдогч текст |
| `--color-line` | `--color-line` | `#D9CBBE` | 1px хүрээ |
| `--color-line-strong` | `--color-line-strong` | `#C9BFB5` | тод хүрээ |
| `--color-paper` | *(устгах)* | — | ivory дэвсгэртэй цагаан хэрэггүй |
| `--color-success` | `--color-success` | `#2F6B4F` | хэвээр (checkout-ийн төлөв) |

**Контрастын дүрэм:** улаан дэвсгэр дээр зөвхөн ivory/цагаан текст.
Градиент, сүүдэр, 3D хэрэглэхгүй — цорын ганц үл хамаарах зүйл нь hero
зургийн уншигдах байдлыг хангах хар scrim.

### 3.2 Фонт

```
--font-display: Pliant, var(--font-montserrat), ui-sans-serif, sans-serif  /* 800, UPPERCASE */
--font-sans:    var(--font-inter), ui-sans-serif, sans-serif               /* 400–700 */
```

`next/font/google`-ийн `Unbounded` → `Montserrat` (`weight: ["700","800"]`,
`subsets: ["latin","cyrillic"]`). Pliant-ийн `.woff2` ирэхэд `globals.css`-д
`@font-face` нэмэхэд автоматаар солигдоно — тэр оронд тайлбар үлдээнэ.

Бүх `h1/h2` болон `.rl-heading` том үсэг, `line-height: 1.02`, `font-weight: 800`.

### 3.3 Хэлбэр

- Товч бүр **pill** (`rounded-full`), хамгийн багадаа 44px өндөр.
- Хувилбар: `dark` (ink дэвсгэр, ivory текст, hover улаан), `light` (ivory дэвсгэр),
  `outline` (1px ink хүрээ).
- `.eyebrow` → `.kick` болж өөрчлөгдөнө: өмнө нь 24×4px улаан зураастай
  (`::before`), Montserrat 800, 13px, `0.14em`.
- `:focus-visible` тойрог улаан (`3px solid var(--color-red)`).

---

## 4. Брэндийн эд зүйлс

### 4.1 `src/components/brand/` (шинэ)

| Файл | Үүрэг |
|---|---|
| `redline-mark.tsx` | Шугам + 4 хошуут од. SVG `mask`-аар одны эргэн тойронд шугам тасарна. Од зүүн захаас **66.7%** цэгт. `color` prop-гүй — `currentColor` |
| `redline-wordmark.tsx` | REDLINE үгийн тэмдэг (нэг `path`, `fill-rule="evenodd"`) |
| `redline-pattern.tsx` | 12 тэмдгийн сүлжээ — хар дээр charcoal, нэг нь улаан |

SVG өгөгдөл mockup-ийн `<symbol id="rl-mark">` / `<symbol id="rl-word">`-оос
шууд хуулагдана. Эдгээрийг `public/logo/redline-logo.svg` ба
`redline-logo-dark.svg` болгон статикаар мөн гаргана (og:image, favicon-д).

> **Анхааруулга:** одоогийн вектор нь brandbook-ийн PDF-ээс зурсан ойролцоо
> хуулбар. Дизайнерын эх файл ирэхэд эдгээр 3 компонентыг солиход хангалттай.

### 4.2 `src/lib/site.ts`

```ts
name: "REDLINE", fullName: "REDLINE", tagline: "Cross the line.",
email/phone/address: "[TBD]", freeShippingAbove: 250_000, currency: "MNT"
```

`metadataBase` → `https://redline.mn` (`[TBD]` — бодит домэйн тодорхой болоход).

---

## 5. Хуудасны хүрээ (chrome)

### 5.1 Зарлалын мөр (`announcement-bar.tsx`)

Хар → **улаан** дэвсгэр, ivory текст, Montserrat 800, 12px, `0.12em`, том үсэг.
Мессежүүд: `CROSS THE LINE.` · `[TBD: delivery info]` · `Free shipping over 250,000₮`.
4 сек тутам эргэлдэнэ (одоогийн эргэлтийн логик, таб нуугдахад зогсох зан хэвээр).

### 5.2 Header (`site-header.tsx`)

- Хар дэвсгэр, ivory текст, `position: sticky`.
- **Дээд мөр** (шинэ, ≥1100px): New arrivals · Women · FW26 · Gift ideas `[New]`.
- Голд wordmark (190×22px, утсанд 156×18px).
- Баруун талд: хайлт · нэвтрэх · **хүслийн жагсаалт (шинэ, тоотой)** · сагс (тоотой).
- Mega menu: ivory дэвсгэр, доод талдаа **6px улаан хил**, 4 багана
  (сүүлийн багана(ууд) кампанит зургийн blush хавтан 4/5).
- Цэсний бүтэц brand guide-ын §5 хүснэгтээр, англиар:
  Clothing · Accessories · Women · Collections · REDLINE World · Help.
  Холбоосууд одоо байгаа `/collections/[slug]` маршрут руу чиглэнэ; бодит
  ангилал байхгүй бол `/collections` руу.

### 5.3 Footer (`site-footer.tsx`)

4 багана (Brand · Help · Legal · Social) → дэлгэцийн өргөнтэй **том улаан
REDLINE** (`clamp(64px, 15.6vw, 236px)`) → legal мөр `© 2026 REDLINE` +
**улс/валют товч** (pill, modal нээнэ).

---

## 6. Нүүр хуудас (`src/app/page.tsx`)

**Шинэ дараалал** (brand guide §5):

1. `<HeroSlider>` — 3 слайд
2. `<RedLine>` — 6px улаан зурвас, голд нь од (цэвэр дүрслэл)
3. `<ProductRail>` × 3 — New Arrivals · Hoodies & Sweats · Outerwear
4. `<CategoryTiles>` — 6 хавтан, blush дэвсгэр, 3px зайтай сүлжээ
5. `<BrandDuo>` — Community (ink + хээ) | Members (blush)
6. `<StoreList>` — зураг, нэр, хаяг, цагийн хуваарь, газрын зургийн холбоос
7. `<Newsletter>` — сонирхол (Men/Women/Both), имэйл, зөвшөөрөл, алдааны мессеж

**Устгагдах файлууд** (brand guide-ын дарааллад байхгүй, үхмэл код үлдээхгүй):
`home/marquee.tsx`, `home/lookbook.tsx`, `home/brand-story.tsx`,
`home/sale-spotlight.tsx`, `home/trust-bar.tsx`, `home/community.tsx`,
`home/category-showcase.tsx`, `home/hero.tsx`, `home/hero-motion.tsx`.

`home/product-rail.tsx`, `home/section-head.tsx`, `home/reveal.tsx` — үлдэнэ,
шинэ токен/`.kick`-д тохируулж засагдана.

---

## 7. Шинэ функцууд

### 7.1 Hero слайдер — `home/hero-slider.tsx`

`embla-carousel-react` (бэлэн багц). 3 слайд, 6 сек авто, сум + цэг,
клавиатурын сум, `aria-roledescription="carousel"`.
`prefers-reduced-motion` → авто зогсоно (слайдер өөрөө гараар ажиллана).
Слайдын агуулга: eyebrow, том гарчиг, 2 товч (light + outline).

### 7.2 Хүслийн жагсаалт — `wishlist/wishlist-provider.tsx`

`CartProvider`-ийн загвараар: `useWishlist()` → `{ ids, has, toggle, count }`.
`localStorage["redline.wishlist"]`, SSR-д хоосон, hydrate хийгдсэний дараа
уншина (hydration зөрчил гаргахгүй). Backend хэрэггүй.
`layout.tsx`-д `CartProvider`-ийн дотор ороодог.

Header-т зүрхний товч + тоо; `/wishlist` маршрут **энэ ажилд ороогүй** —
товч дарахад одоогоор toast гарна (mockup-тай ижил).

### 7.3 Түргэн нэмэх + зүрх — `product/product-card.tsx` *(хуваалцсан файл)*

- Зураг дээр баруун дээд буланд зүрх (`aria-pressed`).
- Доод талд `.quick` хавтан: `translateY(120%)` → hover/focus-within дээр гарна.
  Утсанд үргэлж харагдана.
- Хэмжээний товч: `product.sizes`-аас, `findVariant`-аар агуулах шалгана,
  `stock === 0` бол `disabled`. Дарахад `useCart().add(...)` + toast.
- Карт `<Link>` дотор товч байж болохгүй тул бүтэц өөрчлөгдөнө: гадна талд
  `<article>`, зурган дээр `<Link className="absolute inset-0">` давхарга,
  товчнууд түүний дээр (`z-10`).

**Toast**: `components/ui/toast.tsx` (шинэ) — нэг глобал `ToastProvider`,
2.4 сек, `role="status"`, pill хэлбэр.

### 7.4 Улс/валют modal — `layout/locale-modal.tsx`

Footer-ийн товчоор нээгдэнэ. Хүргэх улс + хэл сонгох `<select>`.
Одоогоор зөвхөн дүрслэл (сонголт хадгалагдахгүй) — `[TBD]`.
Одоо байгаа `use-overlay.ts`-ийн focus trap/Escape логикийг дахин ашиглана.

### 7.5 Loader — `layout/brand-loader.tsx`

Ivory бүтэн дэлгэц: улаан шугам зүүнээс татагдана (0.7 сек) → од эргэлдэн
гүйж 2/3 цэгт зогсоно (1.2 сек) → wordmark → `CROSS THE LINE.` → 2.5 сек дээр
бүдгэрнэ. Цэвэр CSS keyframes.

- **`sessionStorage["redline.loaded"]`** — нэг session-д зөвхөн нэг удаа.
- `prefers-reduced-motion` → огт харагдахгүй.
- SSR-д markup гарахгүй (`useEffect`-ээр л mount хийгдэнэ) — LCP-д нөлөөлөхгүй.

### 7.6 Scroll-ын гэрлийн шугам — `layout/light-beams.tsx`

Client компонент. Хуудасны хэсгүүдийн зааг дээр (`data-beam-anchor` атрибутаар
тэмдэглэсэн элементүүд) 4 хэвтээ цацраг + зүүн захын босоо шугам + од унаач.

- `requestAnimationFrame`-ээр scroll-д хариулна, `ResizeObserver`-ээр дахин барина.
- Налуу −3° → −0.5° (дээш гарах тусам хавтгайрна), `clip-path`-аар зүүнээс зурагдана.
- `prefers-reduced-motion` → бүх шугам анхнаасаа бүтэн, хөдөлгөөнгүй.
- Зөвхөн нүүр хуудсанд (`page.tsx` дотор), `pointer-events: none`, `aria-hidden`.

---

## 8. Бусад маршрутууд

Токен солигдсоноор ихэнх нь автоматаар шинэ өнгөтэй болно. Гар ажиллагаа:

| Файл/хэсэг | Ажил |
|---|---|
| `ui/button.tsx`, `ui/badge.tsx` *(хуваалцсан)* | pill хэлбэр, улаан hover, шинэ токен |
| `collection/*` | шүүлтүүр, sort, chip — pill болон улаан идэвхтэй төлөв |
| `product/*` | gallery, variant-selector, add-to-cart — улаан өргөлт |
| `checkout/*` | талбар доогуур зураас (`border-bottom`), улаан алдаа |
| `content/*` | page-hero, accordion, info-table — `.kick` ашиглана |
| `cart/*` | drawer-т хүргэлт/буцаалтын таб нэмэгдэнэ (mockup-тай ижил) |

---

## 9. Файлын зохион байгуулалт

CLAUDE.md-ийн 250 мөрийн дүрэм хүчинтэй. Том болох магадлалтай хоёр файл:

- `site-header.tsx` (219 мөр) — дээд мөр + хүслийн товч нэмэгдэхэд
  `header-top-links.tsx` ба `header-tools.tsx` болж сална.
- `light-beams.tsx` — геометр тооцоолол `lib/beam-geometry.ts` руу гарна
  (цэвэр функц, тусад нь уншигдана).

---

## 10. Баталгаажуулалт

1. `npx tsc --noEmit` — алдаагүй.
2. `grep -rniE "bone|accent|ink-soft|unbounded|eyebrow|nomad" apps/web/src` — **0 илэрц**
   (Tailwind класс типээр шалгагддаггүй тул энэ нь цорын ганц найдвартай шалгалт).
3. `npx eslint src` — цэвэр.
4. `npm run build` — Vercel дээр гарахын өмнө локалд амжилттай.
5. Нүдээр: 1440px ба 390px, `prefers-reduced-motion` асаалттай/унтраалттай.

---

## 11. Эрсдэл ба нөхөх зүйлс (`[TBD]`)

| Зүйл | Нөлөө |
|---|---|
| Pliant фонтын `.woff2` + лиценз | Montserrat 800 түр орлоно |
| Дизайнерын эх лого вектор | Одоогийнх PDF-ээс зурсан хуулбар |
| Кампанит гэрэл зураг | Unsplash-ийн зураг түр үлдэнэ |
| Дэлгүүрийн хаяг, цагийн хуваарь, газрын зураг | `[TBD]` текст харагдана |
| Хүргэлт/буцаалтын нөхцөл | Зарлалын мөр, сагсны таб `[TBD]` |
| Цуглуулгын нэр (FW26 · 01–03) | Цэсэнд `[TBD]` |
| Бодит бараа, үнэ, ангилал | Одоогийн mock catalog харагдана |

**Шинэ npm багц шаардлагагүй** — `embla-carousel-react`, `motion`,
`lucide-react` аль хэдийн суусан; Montserrat бол `next/font/google`.
