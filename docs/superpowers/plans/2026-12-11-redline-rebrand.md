# REDLINE брэнд шилжилт — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `apps/web` storefront-ыг NOMAD-аас REDLINE брэнд рүү бүрэн шилжүүлж, mockup-ийн нүүр хуудас, шинэ функцууд (hero слайдер, хүслийн жагсаалт, түргэн нэмэх, locale modal, loader, гэрлийн шугам)-ийг хэрэгжүүлэх.

**Architecture:** Өнгө/фонтын токен нь `globals.css`-ийн `@theme` блок — бүх өөрчлөлт эндээс урсана. Эхлээд токенуудыг солиод кодын сангаар механик нэр солилт хийнэ (1-р даалгавар), дараа нь дээрээс доош: примитив → хүрээ (header/footer) → хуваалцсан карт → нүүрний модулиуд → эффект → үлдсэн маршрутууд. Ийм дарааллаар явбал алхам бүрийн төгсгөлд сайт эвдрэлгүй ажиллана.

**Tech Stack:** Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript strict, Tailwind CSS v4 (`@theme`), `motion/react`, `embla-carousel-react`, `lucide-react`, `next/font/google` (Montserrat + Inter).

**Spec:** `docs/superpowers/specs/2026-12-11-redline-rebrand-design.md`

## Global Constraints

- UI-д харагдах бүх текст **англиар**; `<html lang="en">`. Кодын тайлбар монголоор, *яагаад*-ыг тайлбарлана.
- **Шинэ npm багц суулгахгүй.** `embla-carousel-react`, `motion`, `lucide-react` суусан; Montserrat бол `next/font/google`.
- Нэг файл **250 мөрөөс** хэтрэхгүй — хэтэрвэл салгана.
- Өнгө: ivory `#FBEFE1` 60% · ink `#111111` 25% · red `#B60110` 10% · blush `#F2D3CC` 5% · charcoal `#323232` · muted `#5A524C` · line `#D9CBBE` · line-strong `#C9BFB5` · success `#2F6B4F`.
- Градиент, сүүдэр, 3D хэрэглэхгүй. Цорын ганц үл хамаарах зүйл: hero зургийн дээрх хар scrim (текст уншигдах ёстой).
- Улаан дэвсгэр дээр **зөвхөн** ivory/цагаан текст.
- Товч бүр pill (`rounded-full`), хамгийн багадаа **44px** өндөр.
- Энэ репод **тест ажиллуулагч байхгүй**. Даалгавар бүрийн гарц:
  `npx tsc --noEmit` цэвэр + заасан `grep` шалгалт + `npx eslint <файлууд>` цэвэр.
- Бодит өгөгдөл байхгүй газар `[TBD]` гэж бичнэ — зохиосон үнэ, хаяг, амлалт бичихгүй.
- `lib/catalog.ts`-ийн mock өгөгдөл, `lib/types.ts`-ийн гэрээ **өөрчлөгдөхгүй**.

## Review Focus

Spec-ийн шууд бичээгүй ч хэрэглэгчийг хамгийн их гэмтээх 5 төлөв:

1. **`localStorage`/`sessionStorage` боломжгүй үед** (Safari private, quota дүүрсэн) — wishlist ба loader `try/catch`-гүй бол бүх хуудас цагаан дэлгэц болно. → Task 4, Task 8.
2. **Hydration зөрчил** — wishlist-ийн тоо, loader SSR дээр нэг, клиент дээр өөр гарвал React алдаа өгнө. Эхний render үргэлж "хоосон" төлөв байх ёстой. → Task 4, Task 8.
3. **Агуулахгүй хэмжээг түргэн нэмэх** — `findVariant` `undefined` буцаахад сагс эвдэрнэ. Товч `disabled` байх ёстой. → Task 6.
4. **`prefers-reduced-motion`** — loader, слайдер, гэрлийн шугам гурвуулаа хүндэтгэх ёстой; шугам нь "харагдахгүй" биш **"бүтэн, хөдөлгөөнгүй"** байна. → Task 7, Task 8.
5. **Карт доторх үүрлэсэн товч** — `<Link>` дотор `<button>` байвал HTML буруу, зүрх дарахад хуудас солигдоно. Бүтэц overlay-link болж өөрчлөгдөх ёстой. → Task 6.

---

## Task 1: Дизайн токен ба фонт

**Files:**
- Modify: `apps/web/src/app/globals.css`
- Modify: `apps/web/src/app/layout.tsx`
- Modify: бүх `apps/web/src/**/*.tsx` (механик нэр солилт)

**Interfaces:**
- Produces: Tailwind класс `bg-ivory` `text-ink` `bg-red` `bg-blush` `bg-charcoal` `text-muted` `border-line` `border-line-strong` `text-success`; CSS класс `.container-page`, `.kick`, `.h`; CSS хувьсагч `--font-display`, `--font-sans`, `--ease-out-soft`.

- [ ] **Step 1: `@theme` блокыг солих**

`globals.css`-ийн `@theme` доторх өнгөний хэсгийг бүтнээр нь:

```css
@theme {
  /* REDLINE brandbook V1 — ivory 60 / ink 25 / red 10 / blush 5 */
  --color-ivory: #fbefe1;
  --color-ink: #111111;
  --color-red: #b60110;
  --color-blush: #f2d3cc;
  --color-charcoal: #323232;
  --color-muted: #5a524c;
  --color-line: #d9cbbe;
  --color-line-strong: #c9bfb5;
  --color-success: #2f6b4f;

  /* Pliant-ийн .woff2 ирэхэд доорх @font-face-ийг нээхэд автоматаар солигдоно */
  --font-display: Pliant, var(--font-montserrat), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;

  --ease-out-soft: cubic-bezier(0.16, 1, 0.3, 1);
  --spacing-gutter: 1.25rem;
}
```

`body` → `background-color: var(--color-ivory)`. `:focus-visible` → `outline: 3px solid var(--color-red); outline-offset: 2px`. `::selection` → улаан дэвсгэр, ivory текст.

- [ ] **Step 2: `.eyebrow`-г `.kick` болгох, `.h` нэмэх**

```css
@layer components {
  /* Хэсгийн жижиг шошго — өмнө нь брэндийн улаан зураас */
  .kick {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 0.8125rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    line-height: 1;
  }
  .kick::before {
    content: "";
    width: 1.5rem;
    height: 0.25rem;
    background-color: var(--color-red);
    flex: none;
  }
  /* Brandbook-ийн гарчиг: Pliant 800, том үсэг, шахсан мөрийн зай */
  .h {
    font-family: var(--font-display);
    font-weight: 800;
    text-transform: uppercase;
    line-height: 1.02;
    letter-spacing: -0.01em;
  }
}
```

- [ ] **Step 3: Фонтыг солих (`layout.tsx`)**

`Unbounded` import-ыг `Montserrat`-аар солино:

```ts
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800"],
  display: "swap",
});
```

`<html className={`${inter.variable} ${montserrat.variable} h-full`}>`.

- [ ] **Step 4: Механик нэр солилт**

```bash
cd apps/web
FILES=$(grep -rlE "bone|accent|ink-soft|paper|eyebrow|unbounded" src)
sed -i '' \
  -e 's/\bbg-bone\b/bg-ivory/g; s/\btext-bone\b/text-ivory/g; s/\bborder-bone\b/border-ivory/g' \
  -e 's/bone\//ivory\//g; s/-bone\b/-ivory/g' \
  -e 's/accent-soft/blush/g; s/\baccent\b/red/g' \
  -e 's/ink-soft/charcoal/g' \
  -e 's/\bbg-paper\b/bg-ivory/g; s/\btext-paper\b/text-ivory/g' \
  -e 's/eyebrow/kick/g' \
  $FILES
```

`sed` нь бүдүүлэг тул дараа нь гараар шалгана: `font-unbounded` → `font-display`, `variant="red"` гэх мэт буруу орлуулалт, `bg-red/10` зэрэг тунгалаг хувилбарууд.

- [ ] **Step 5: Шалгах**

```bash
cd apps/web
grep -rniE "bone|accent|ink-soft|unbounded|eyebrow|color-paper" src   # 0 илэрц байх ёстой
npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add apps/web/src docs/superpowers
git commit -m "feat(web): REDLINE өнгө, фонтын токен"
```

---

## Task 2: Брэндийн эд зүйлс (лого, site.ts, metadata)

**Files:**
- Create: `apps/web/src/components/brand/redline-mark.tsx`
- Create: `apps/web/src/components/brand/redline-wordmark.tsx`
- Create: `apps/web/src/components/brand/redline-pattern.tsx`
- Create: `apps/web/public/logo/redline-logo.svg`, `redline-logo-dark.svg`
- Modify: `apps/web/src/lib/site.ts`, `apps/web/src/app/layout.tsx`

**Interfaces:**
- Produces:
  - `<RedlineMark className?: string />` — `viewBox="54 28 1019 437"`, `currentColor`
  - `<RedlineWordmark className?: string />` — `viewBox="6 8 2006 238"`, `currentColor`
  - `<RedlinePattern count?: number />` — хар дэвсгэр дээрх хээ, `aria-hidden`
  - `site.name === "REDLINE"`, `site.tagline === "Cross the line."`

- [ ] **Step 1: Mark компонент**

SVG өгөгдөл `redline-homepage (2).html`-ийн `<symbol id="rl-mark">`-оос. `mask` id нь глобал тул `useId()`-ээр давхардахаас хамгаална:

```tsx
export function RedlineMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="54 28 1019 437" className={className} aria-hidden focusable="false">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="500">
        <rect width="1200" height="500" fill="#fff" />
        <path d={STAR} fill="#000" stroke="#000" strokeWidth="24" strokeMiterlimit="10" />
      </mask>
      {/* Шугам одны эргэн тойронд тасарна — "шугамаа давах" санаа */}
      <rect x="54" y="207" width="1019" height="80" fill="currentColor" mask={`url(#${id})`} />
      <path d={STAR} fill="currentColor" />
    </svg>
  );
}
```

`STAR` нь модулийн дээд талд тогтмол: `"M733.5 28 767.7 213.8 856 246 767.7 278.2 733.5 465 699.3 278.2 611 246 699.3 213.8Z"`.

- [ ] **Step 2: Wordmark компонент** — `<symbol id="rl-word">`-ийн ганц `path`, `fillRule="evenodd"`, `fill="currentColor"`.

- [ ] **Step 3: Pattern компонент** — 4 баганатай сүлжээ, 12 `RedlineMark`; индекс 6 нь `text-red`, бусад нь `text-charcoal`. `absolute inset-0 pointer-events-none`.

- [ ] **Step 4: `public/logo/*.svg`** — wordmark-ийн path-ыг standalone SVG болгон. `redline-logo.svg` нь `fill="#111111"`, `redline-logo-dark.svg` нь `fill="#FBEFE1"`.

- [ ] **Step 5: `site.ts`**

```ts
export const site = {
  name: "REDLINE",
  fullName: "REDLINE",
  tagline: "Cross the line.",
  description:
    "REDLINE — streetwear made to keep you free, comfortable and in style every day.",
  email: "[TBD]",
  phone: "[TBD]",
  address: "[TBD]",
  social: { instagram: "https://instagram.com", facebook: "https://facebook.com", tiktok: "https://tiktok.com", youtube: "https://youtube.com" },
  freeShippingAbove: 250_000,
  currency: "MNT",
} as const;
```

- [ ] **Step 6: `layout.tsx` metadata** — `metadataBase: new URL("https://redline.mn")`, `title.default: "REDLINE — Cross the line."`, `template: "%s | REDLINE"`.

- [ ] **Step 7: Шалгах ба commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src/components/brand src/lib/site.ts
git commit -am "feat(web): REDLINE лого, брэндийн мета"
```

---

## Task 3: UI примитив (pill товч, badge, toast)

**Files:**
- Modify: `apps/web/src/components/ui/button.tsx`, `badge.tsx`
- Create: `apps/web/src/components/ui/toast.tsx`
- Modify: `apps/web/src/app/layout.tsx`

**Interfaces:**
- Consumes: Task 1-ийн токен.
- Produces:
  - `Button`/`ButtonLink` `variant: "dark" | "light" | "outline" | "ghost"`, `size: "sm" | "md" | "lg"`
  - `useToast()` → `{ show(message: string): void }`; `<ToastProvider>` нь `layout.tsx`-д.

- [ ] **Step 1: Button-ыг pill болгох**

```tsx
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "transition-colors duration-200 ease-[var(--ease-out-soft)] " +
  "disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  dark: "bg-ink text-ivory border border-ink hover:bg-red hover:border-red",
  light: "bg-ivory text-ink border border-ivory hover:bg-blush hover:border-blush",
  outline: "border border-ink text-ink hover:bg-ink hover:text-ivory",
  ghost: "text-ink hover:text-red",
};

// Brandbook: товч хамгийн багадаа 44px өндөр
const sizes: Record<Size, string> = {
  sm: "h-11 px-5 text-sm",
  md: "h-12 px-6 text-[15px]",
  lg: "h-14 px-8 text-[15px]",
};
```

Хуучин `primary|secondary|accent` нэрийг ашигласан бүх газрыг `dark|outline|dark` болгож солино:

```bash
cd apps/web && grep -rn 'variant="' src | grep -vE 'dark|light|outline|ghost'
```

- [ ] **Step 2: Badge** — `rounded-full bg-red text-ivory` + `outline` хувилбар `border-line text-muted`.

- [ ] **Step 3: Toast**

Client компонент: context + `useState<string|null>` + 2400ms `setTimeout`.
Markup: `fixed left-1/2 bottom-6 -translate-x-1/2 z-[70] rounded-full bg-ink text-ivory px-5 py-3 text-sm font-semibold`, `role="status"`.
`prefers-reduced-motion`-д хамаарахгүй (зөвхөн opacity).

- [ ] **Step 4: `layout.tsx`-д ороох** — `<ToastProvider>` нь `<CartProvider>`-ийн гадна талд (сагс toast дуудна).

- [ ] **Step 5: Шалгах ба commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src/components/ui src/app/layout.tsx
git commit -am "feat(web): pill товч, badge, toast примитив"
```

---

## Task 4: Хүслийн жагсаалтын provider

**Files:**
- Create: `apps/web/src/components/wishlist/wishlist-provider.tsx`
- Modify: `apps/web/src/app/layout.tsx`

**Interfaces:**
- Produces: `useWishlist()` → `{ ids: string[]; has(id: string): boolean; toggle(id: string): void; count: number }`

- [ ] **Step 1: Provider бичих**

`cart-provider.tsx`-ийн загварыг дагана. Чухал хоёр зүйл:

```tsx
const KEY = "redline.wishlist";

// SSR ба эхний render үргэлж хоосон — hydration зөрчил гаргахгүй
const [ids, setIds] = useState<string[]>([]);

useEffect(() => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) setIds(JSON.parse(raw) as string[]);
  } catch {
    // Private mode / quota — хүслийн жагсаалт санах ойд л амьдарна
  }
}, []);
```

Бичих үед мөн `try/catch`. `toggle` нь `Set`-ээр ажиллаад массив болгон хадгална.

- [ ] **Step 2: `layout.tsx`-д ороох** — `<CartProvider>`-ийн дотор.

- [ ] **Step 3: Шалгах**

Гар аргаар: `npm run dev` → зүрх дарах → хуудас дахин ачаалах → төлөв хадгалагдсан байна. DevTools → Application → Local Storage-д `redline.wishlist` түлхүүр.

- [ ] **Step 4: Commit**

```bash
git commit -am "feat(web): хүслийн жагсаалтын provider"
```

---

## Task 5: Хуудасны хүрээ — зарлал, header, footer, locale

**Files:**
- Modify: `apps/web/src/components/layout/announcement-bar.tsx`
- Modify: `apps/web/src/components/layout/site-header.tsx`
- Create: `apps/web/src/components/layout/header-top-links.tsx`, `header-tools.tsx`
- Modify: `apps/web/src/components/layout/mega-menu.tsx`, `mobile-menu.tsx`
- Modify: `apps/web/src/components/layout/site-footer.tsx`
- Create: `apps/web/src/components/layout/locale-modal.tsx`
- Create: `apps/web/src/lib/navigation.ts`

**Interfaces:**
- Consumes: `RedlineWordmark`, `useWishlist`, `useToast`, pill `Button`.
- Produces: `MENU: MenuGroup[]` (`lib/navigation.ts`) — `{ id, label, columns: { title, links: { label, href, tag? }[] }[] }`; `FOOTER_COLUMNS`.

- [ ] **Step 1: `lib/navigation.ts`** — brand guide §5-ийн цэсийг англиар, `/collections/...` руу чиглүүлсэн тогтмол. Header ба mobile menu хоёул үүнийг л уншина (DRY).

- [ ] **Step 2: Зарлалын мөр** — `bg-red text-ivory`, `font-display font-extrabold text-xs tracking-[0.12em] uppercase`, 4000ms. Мессеж: `"Cross the line."`, `"[TBD: delivery info]"`, `` `Free shipping over ${formatPrice(site.freeShippingAbove)}` ``.

- [ ] **Step 3: Header** — `bg-ink text-ivory`. Grid `auto 1fr auto`: зүүнд burger+nav, голд wordmark, баруунд tools. Дээд талд `<HeaderTopLinks>` (`hidden xl:flex`). Mega menu нээлттэй товч: `text-blush shadow-[inset_0_-3px_var(--color-red)]`.

- [ ] **Step 4: `header-tools.tsx`** — хайлт · нэвтрэх (`hidden sm:inline-flex`) · **зүрх + тоо** · сагс + тоо. Тоо нь `bg-red text-ivory` 18px дугуй. Зүрх дарахад `useToast().show(...)`.

- [ ] **Step 5: Mega menu** — `bg-ivory text-ink border-b-[6px] border-red`, 4 багана grid; багана дутвал `aspect-[4/5] bg-blush` кампанит хавтан нөхнө.

- [ ] **Step 6: Mobile menu** — `MENU`-г `<details>` accordion болгоно, толгойд wordmark.

- [ ] **Step 7: Footer** — 4 багана → `<RedlineWordmark className="w-full text-red" />` → legal мөр + locale pill товч.

- [ ] **Step 8: Locale modal** — `use-overlay.ts`-ийн focus trap/Escape-ийг ашиглана. `Shipping country` + `Language` `<select>`, `Save` товч хаана. Сонголт **хадгалагдахгүй** (`[TBD]` гэж тайлбарт бич).

- [ ] **Step 9: Шалгах ба commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src/components/layout src/lib/navigation.ts
wc -l src/components/layout/site-header.tsx   # < 250
git commit -am "feat(web): REDLINE header, footer, зарлал, locale"
```

---

## Task 6: Барааны карт — зүрх ба түргэн нэмэх *(хуваалцсан файл)*

**Files:**
- Modify: `apps/web/src/components/product/product-card.tsx`
- Create: `apps/web/src/components/product/card-quick-add.tsx`, `card-wish-button.tsx`

**Interfaces:**
- Consumes: `useWishlist`, `useCart`, `useToast`, `findVariant`.
- Produces: `ProductCard` props гэрээ **хэвээр** (`product`, `priority?`, `className?`) — collection, search, related бүгд өөрчлөлтгүй ажиллана.

- [ ] **Step 1: Бүтцийг overlay-link болгох**

`<Link>` дотор `<button>` байж болохгүй. Шинэ бүтэц:

```tsx
<article className="group relative">
  <div className="relative aspect-[3/4] overflow-hidden bg-blush">
    {/* зураг, hover зураг, шошго */}
    <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0">
      <span className="sr-only">{product.name}</span>
    </Link>
    <CardWishButton productId={product.id} />   {/* z-10 */}
    <CardQuickAdd product={product} />          {/* z-10 */}
  </div>
  {/* мета — энд нэр нь энгийн текст, холбоос давхардахгүй */}
</article>
```

- [ ] **Step 2: `card-wish-button.tsx`** — `aria-pressed`, идэвхтэй үед `fill-red stroke-red`. `absolute right-2 top-2 h-10 w-10 rounded-full bg-ivory`.

- [ ] **Step 3: `card-quick-add.tsx`**

```tsx
const sizes = product.sizes.map((size) => {
  const variant = findVariant(product, size, product.colors[0]);
  return { size, variant, inStock: !!variant && variant.stock > 0 };
});
```

Агуулахгүй хэмжээ `disabled` + `line-through`. Дарахад `add(product, variant)` + `show(\`${product.name} added to cart\`)`.
Хавтан: `absolute inset-x-2 bottom-2 translate-y-[120%] transition-transform group-hover:translate-y-0 group-focus-within:translate-y-0 lg:block` — утсанд (`max-lg`) үргэлж харагдана.

- [ ] **Step 4: Шалгах**

```bash
cd apps/web && npx tsc --noEmit
grep -rn "ProductCard" src | wc -l      # хэрэглэгчид өөрчлөгдөөгүйг батлах
```

Гар аргаар: карт дээр hover → хэмжээ гарна → S дарах → сагсны тоо нэмэгдэнэ → toast гарна. Картын нэр дээр дарахад барааны хуудас руу орно.

- [ ] **Step 5: Commit**

```bash
git commit -am "feat(web): карт дээр зүрх, түргэн нэмэх"
```

---

## Task 7: Нүүр хуудасны модулиуд

**Files:**
- Create: `apps/web/src/components/home/hero-slider.tsx`, `red-line.tsx`, `category-tiles.tsx`, `brand-duo.tsx`, `store-list.tsx`, `newsletter.tsx`
- Modify: `apps/web/src/components/home/product-rail.tsx`, `section-head.tsx`, `reveal.tsx`
- Modify: `apps/web/src/app/page.tsx`
- Delete: `home/hero.tsx`, `hero-motion.tsx`, `marquee.tsx`, `lookbook.tsx`, `brand-story.tsx`, `sale-spotlight.tsx`, `trust-bar.tsx`, `community.tsx`, `category-showcase.tsx`

- [ ] **Step 1: `hero-slider.tsx`**

`useEmblaCarousel({ loop: true })`. 3 слайд (`eyebrow`, `title`, 2 товч). 6000ms авто:

```tsx
// Хөдөлгөөн багасгах тохиргоотой хэрэглэгчид слайд өөрөө солигдохгүй
const still = useReducedMotion();
useEffect(() => {
  if (!embla || still) return;
  const id = setInterval(() => embla.scrollNext(), 6000);
  return () => clearInterval(id);
}, [embla, still]);
```

Сум + цэг баруун доод буланд. Эхний слайдын зураг `priority` (LCP).

- [ ] **Step 2: `red-line.tsx`** — `h-1.5 bg-red relative` + `RedlineMark` 66.67% цэгт, `-translate-x-1/2 -top-3`, `aria-hidden`.

- [ ] **Step 3: `category-tiles.tsx`** — `getCategories()`-ээс 6, `grid gap-[3px]`, `aspect-square bg-blush`, hover дээр `outline outline-[3px] outline-red -outline-offset-[3px]`.

- [ ] **Step 4: `brand-duo.tsx`** — 2 багана: `bg-ink text-ivory` + `<RedlinePattern />`, `bg-blush`. Текст `[TBD]`, товч light/dark.

- [ ] **Step 5: `store-list.tsx`** — 3 дэлгүүр, `border-t-2 border-ink`, зураг 3/2, нэр `font-display`, хаяг/цаг `[TBD]`.

- [ ] **Step 6: `newsletter.tsx`** — `bg-blush`. Radio (Men/Women/Both) pill, имэйл талбар `border-b`, checkbox, `novalidate` + гар валидаци: буруу имэйл → `"Please enter a valid email address."`, зөвшөөрөлгүй → `"Please accept the privacy policy."`. Амжилттай үед форм алга болж талархлын мессеж гарна.

- [ ] **Step 7: `page.tsx`-ийг дахин угсрах** — spec §6-ийн дараалал. Хэсэг бүрт `data-beam-anchor` атрибут (Task 8-д хэрэгтэй): `red-line`, `rail-0`, `rail-2`, `duo`, `news`.

- [ ] **Step 8: Шалгах ба commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src/components/home src/app/page.tsx
grep -rn "marquee\|lookbook\|brand-story\|sale-spotlight\|trust-bar\|category-showcase" src   # 0
git add -A && git commit -m "feat(web): REDLINE нүүр хуудасны модулиуд"
```

---

## Task 8: Loader ба гэрлийн шугам

**Files:**
- Create: `apps/web/src/components/layout/brand-loader.tsx`
- Create: `apps/web/src/components/home/light-beams.tsx`
- Create: `apps/web/src/lib/beam-geometry.ts`
- Modify: `apps/web/src/app/globals.css` (keyframes), `layout.tsx`, `page.tsx`

- [ ] **Step 1: Loader keyframes** — `globals.css`-д `ldLine` (0.7s `scaleX`), `ldStar` (1.2s `translateX(-680px) rotate(-450deg)` → 0), `ldUp`, `ldOut` (2.5s дараа).

- [ ] **Step 2: `brand-loader.tsx`**

```tsx
"use client";
export function BrandLoader() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      // Нэг session-д нэг удаа — хуудас бүр дээр 3 секунд хүлээлгэхгүй
      if (window.sessionStorage.getItem("redline.loaded")) return;
      window.sessionStorage.setItem("redline.loaded", "1");
    } catch {
      return;   // Storage боломжгүй бол loader огт үзүүлэхгүй
    }
    setShow(true);
    const id = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  /* ivory бүтэн дэлгэц, mark + wordmark + "CROSS THE LINE." */
}
```

SSR-д юу ч render хийхгүй тул hydration зөрчилгүй, LCP-д нөлөөлөхгүй.

- [ ] **Step 3: `lib/beam-geometry.ts`** — цэвэр функцууд:

```ts
export function beamTransform(top: number, scrollY: number, vh: number, still: boolean)
  : { rotate: number; progress: number }
```

`rel = (top - scrollY) / vh`; `progress = clamp((1.02 - rel) / 0.42)`; `rotate = still ? -1 : -(0.5 + 2.4 * clamp(rel))`. `still` үед `progress = 1`.

- [ ] **Step 4: `light-beams.tsx`** — `data-beam-anchor` элементүүдийг олж, `rAF` + `scroll`/`resize`/`ResizeObserver`-оор дахин зурна. Хэвтээ цацраг (`clip-path: inset(0 X% 0 0)`), зүүн босоо шугам (`scaleY`), од унаач. `pointer-events-none`, `aria-hidden`, `z-30`.

- [ ] **Step 5: reduced-motion шалгах**

DevTools → Rendering → `prefers-reduced-motion: reduce` → хуудас дахин ачаалах.
Хүлээлт: loader **огт гарахгүй**, бүх гэрлийн шугам **эхнээсээ бүтэн, хөдөлгөөнгүй**, слайдер өөрөө солигдохгүй.

- [ ] **Step 6: Commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src/components/layout/brand-loader.tsx src/components/home/light-beams.tsx src/lib/beam-geometry.ts
git commit -am "feat(web): брэндийн loader, scroll-ын гэрлийн шугам"
```

---

## Task 9: Үлдсэн маршрутуудын цэвэрлэгээ

**Files:**
- Modify: `apps/web/src/components/collection/*`, `product/*`, `cart/*`, `checkout/*`, `content/*`
- Modify: `apps/web/src/app/**/page.tsx` (metadata дахь брэндийн нэр)

- [ ] **Step 1: Маршрут бүрийг нүдээр шалгах** — `npm run dev`, 13 хуудас: `/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/checkout/success`, `/search`, `/about`, `/contact`, `/stores`, `/tracking`, `/faq`, `/shipping-returns`.

- [ ] **Step 2: Олдсон асуудлыг засах** — дөрвөлжин товч → pill, хуучин улаан өргөлт → `text-red`, `.kick` ашиглаагүй шошго, цагаан дэвсгэртэй хайрцаг → `bg-ivory`.

- [ ] **Step 3: Сагсны drawer-т хүргэлт/буцаалтын таб нэмэх** — `[TBD]` текстээр.

- [ ] **Step 4: Брэндийн үлдэгдэл текст** — `grep -rni "nomad" apps/web` → 0.

- [ ] **Step 5: Шалгах ба commit**

```bash
cd apps/web && npx tsc --noEmit && npx eslint src
git commit -am "feat(web): үлдсэн хуудсуудыг REDLINE системд тохируулав"
```

---

## Task 10: Баримтжуулалт, build, deploy

**Files:**
- Modify: `docs/UI-BRIEF.md`, `apps/web/AGENTS.md`, `CLAUDE.md`

- [ ] **Step 1: `UI-BRIEF.md`-г REDLINE-ээр шинэчлэх** — өнгөний хүснэгт, фонт, `.kick`, pill товч, шинэ компонентуудын жагсаалт.

- [ ] **Step 2: `AGENTS.md` ба `CLAUDE.md`** — брэндийн нэр, `home/` доторх шинэ файлууд, wishlist/toast provider.

- [ ] **Step 3: Эцсийн баталгаажуулалт**

```bash
cd apps/web
npx tsc --noEmit
npx eslint src
grep -rniE "bone|accent|ink-soft|unbounded|eyebrow|nomad" src   # 0 илэрц
npm run build
```

- [ ] **Step 4: Commit ба push**

```bash
git add -A
git commit -m "docs: REDLINE дизайн системийн баримт"
git push origin main
```

- [ ] **Step 5: Vercel deploy** — `vercel:deploy` skill эсвэл `npx vercel --prod`. Build log-д алдаа байхгүйг шалгаад production URL-ыг хэрэглэгчид өгнө.
