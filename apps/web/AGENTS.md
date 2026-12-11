# apps/web — REDLINE storefront

Next.js storefront (худалдан авагчийн тал). Одоогоор **mock өгөгдөлтэй** (`src/lib/catalog.ts`);
Go backend холбогдоход lib доторх функцүүдийн *дотор тал* л fetch болж солигдоно —
компонентууд өөрчлөгдөхгүй. Энэ гэрээг эвдэхгүй.

**UI ажил бүрийн өмнө `../../docs/UI-BRIEF.md`-г унш** — дизайн систем, өнгөний токен, typography, хөдөлгөөний дүрэм тэнд.

## Stack

Next.js 16.5 (App Router, **`cacheComponents: true`**), React 19.3, TypeScript strict, Tailwind CSS v4
(`@theme` токен `src/app/globals.css`), `motion` (`motion/react`), `lucide-react`, `embla-carousel-react`.
Turbopack. Фонт: Montserrat 800 (`font-display`, Pliant-ийн орлуулагч), Inter (`font-sans`) — `next/font/google`.

## Командууд

```bash
npm run dev            # хөгжүүлэлт (localhost:3000)
npx tsc --noEmit       # ТИПИЙН ШАЛГАЛТ — ажил бүрийн төгсгөлд заавал
npx eslint src/<path>  # зөвхөн өөрийн файлаа lint хий
npm run build          # олон агент зэрэг ажиллаж байвал БҮҮ ажиллуул (.next дээр мөргөлдөнө)
```

`npm install` ажиллуулахгүй — шинэ багц хэрэгтэй бол тайландаа бич.

## Бүтэц

```
src/
├── app/                    маршрутууд (бүгд оршин байна — шинээр нэмэхдээ асуу)
│   ├── layout.tsx          фонт, metadata, ToastProvider/CartProvider, Loader/Header/Footer/CartDrawer
│   ├── globals.css         дизайн токен (@theme), .container-page, .h, .eyebrow, .kick, loader/beam
│   ├── page.tsx            нүүр
│   ├── collections/[slug]  ангиллын жагсаалт (searchParams шүүлтүүр, Suspense)
│   ├── products/[slug]     барааны дэлгэрэнгүй (generateStaticParams, JSON-LD)
│   ├── cart, checkout, checkout/success, search
│   └── about, contact, stores, tracking, faq, shipping-returns
├── components/
│   ├── ui/                 Button, ButtonLink, Badge, ToastProvider — примитив
│   ├── brand/              RedlineMark, RedlineWordmark, RedlinePattern + вектор өгөгдөл
│   ├── wishlist/           useWishlist (localStorage, provider-гүй)
│   ├── layout/             header, mega-menu, mobile-menu, footer, search-overlay
│   ├── product/            product-card (ХУВААЛЦСАН), gallery, variant-selector, add-to-cart ...
│   ├── cart/               cart-provider (useCart), drawer, line-item, totals
│   ├── collection/         filter-panel, results, sort, search
│   ├── checkout/           форм хэсгүүд, validation.ts
│   ├── home/               hero-slider, red-line, product-rail, category-tiles,
│   │                       brand-duo, store-list, newsletter, light-beams
│   └── content/            статик хуудсуудын блокууд (page-hero, accordion, info-table)
└── lib/
    ├── types.ts            Product, Variant, CartLine, Category, SizeValue — backend-тэй тохирсон
    ├── catalog.ts          mock өгөгдөл + getProducts/getProductBySlug/findVariant ...
    ├── format.ts           formatPrice, discountPercent, sizeLabel
    ├── site.ts             брэндийн нэр, утас, хаяг, freeShippingAbove
    ├── navigation.ts       цэсний бүтэц (header, mobile, footer нэг эх сурвалж)
    ├── stores.ts           дэлгүүрийн жагсаалт (нүүр + /stores)
    ├── beam-geometry.ts    scroll-ын гэрлийн шугамын цэвэр функцууд
    └── cn.ts               clsx + tailwind-merge
```

## Бэлэн API — дахин бичихгүй

```ts
import { getProducts, getProductBySlug, getCategories, getCategoryBySlug, getFeaturedProducts,
         getNewArrivals, getRelatedProducts, findVariant, getAllColors, getAllSizes, products } from "@/lib/catalog";
import type { Product, Category, Variant, CartLine, SizeValue } from "@/lib/types";
import { formatPrice, discountPercent, sizeLabel } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/product/product-card";
import { useCart } from "@/components/cart/cart-provider"; // зөвхөн "use client" дотор
```

`useCart()` → `lines, itemCount, subtotal, shipping, total, freeShippingRemaining, isOpen, isHydrating,
addLine, removeLine, setQuantity, clear, openCart, closeCart`. `addLine` сагсыг автоматаар нээнэ,
`maxQuantity`-аас хэтрүүлэхгүй. Сагс localStorage (`redline.cart.v1`) дээр хадгалагдана.

Үлдэгдэл үргэлж **variant түвшинд**: `findVariant(product, color, size)?.stock`. Бараа түвшний
`price`/`compareAtPrice` нь жагсаалтад зориулсан "эхлэх үнэ"; худалдаанд variant-ын үнийг ашигла.

## Cache Components дүрэм (эвдвэл build унана)

- `params`, `searchParams` нь **Promise** — `await` хий. Төрлийг өөрөө бич
  (`{ params: Promise<{ slug: string }> }`); `PageProps<...>` global нь `.next/types` шинэчлэгдээгүй үед алдаа өгнө.
- `searchParams`, `useSearchParams()`, `cookies()`, `headers()` ашигладаг аливаа зүйлийг
  **`<Suspense fallback={...}>` дотор ороо**, бүрхүүлийг (толгой, breadcrumb) статик үлдээ.
  Жишээ: `app/collections/[slug]/page.tsx` → `CollectionResults`.
- Статик динамик маршрутад `generateStaticParams` нэм (`products` массиваас).
- Server Component анхдагч. `"use client"`-ийг зөвхөн state/event/hook хэрэгтэй **хамгийн жижиг** хэсэгт.
  Жишээ: `products/[slug]/page.tsx` сервер, сонголтын төлөв `product-panel.tsx`-д л байна.

## Кодын конвенц

- **Хэрэглэгчид харагдах текст бүгд АНГЛИАР.** `lang="en"`. Кодын тайлбар монголоор байж болно.
- Зураг үргэлж `next/image` + `fill` + зөв `sizes`; барааны зураг `aspect-[3/4]`. Дэлгэцэнд эхэлж
  харагдах зурагт `priority`. Зөвшөөрөгдсөн домэйн `next.config.ts` → `images.remotePatterns`.
- Өнгийг **зөвхөн токеноор** (`bg-ivory`, `text-ink`, `bg-red`, `bg-blush`, `bg-charcoal`,
  `text-muted`, `border-line`) — hex бичихгүй. Улааныг хомсоор: шугам, од, шошго, hover.
- Градиент, сүүдэр, 3D байхгүй. Товч бүр pill, хамгийн багадаа 44px.
- Хөдөлгөөн: 400–700ms, `ease-[var(--ease-out-soft)]`. `prefers-reduced-motion` globals.css-д шийдэгдсэн.
- Хажуугийн зай: `.container-page` л ашиглана. Хэсэг хоорондын зай `py-20 md:py-28`.
- Хүртээмж: товч бүр нэртэй (`aria-label` эсвэл текст), зураг бүр `alt`, toggle-д `aria-pressed`,
  accordion-д `aria-expanded`/`aria-controls`, modal-д `role="dialog" aria-modal` + Esc + фокус буцаах.
  Native `disabled`-ийг уншигдах ёстой төлөвт (ж: "Хэмжээгээ сонгоно уу") биш, `aria-disabled` ашигла.
- Хуваалцсан файл (`lib/*`, `ui/*`, `product-card.tsx`, `layout/*`) өөрчлөхийн өмнө асуу —
  нүүр, ангилал, бараа бүгд тэднээс хамаарна.
- Файл 250 мөрөөс хэтэрвэл салга. Тайлбар нь *яагаад*-ыг бичнэ.
- `AGENTS.md` доторх `nextjs-agent-*` блокуудыг `next dev` өөрөө дахин бичдэг — устгахгүй.

## Ажил дуусахын өмнөх чеклист

- [ ] `npx tsc --noEmit` цэвэр (өөрийн файлд)
- [ ] `npx eslint <өөрийн файлууд>` цэвэр
- [ ] Утсан дээр (375px) харагдац шалгасан — Монголд урсгалын 80%+ утас
- [ ] Бүх UI текст англиар, hex өнгө байхгүй, `next/image` ашигласан
- [ ] Dynamic API-г Suspense-д ороосон
- [ ] Тайланд: юу хийсэн, яаж шалгасан, файлын жагсаалт, хэрэгтэй багц/тодруулга

## Хожим (backend холбогдоход)

`lib/catalog.ts` → `fetch(API_URL + "/api/v1/products...")`, `cart-provider` → `/v1/cart/:token` синк,
зураг → MinIO/CDN домэйн. Компонентын гэрээ өөрчлөгдөхгүй байхаар одооноос бич.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
