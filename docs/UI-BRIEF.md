# REDLINE storefront — UI brief

Бүх UI агент энэ файлыг уншина. Энд байгаа дүрмүүд нь хуудсууд хоорондоо нэг
стильтэй байхыг баталгаажуулна.

## Төсөл

`/Users/bajuu/Documents/ganbat/ecommerce/apps/web` — Монголын streetwear брэндийн
онлайн дэлгүүрийн нүүр тал (storefront). Брэнд: **REDLINE · Cross the line.**
Брэндийн гарын авлага: `../redline-web-brand-guide.md`, mockup: `../redline-homepage (2).html`.
Одоохондоо **тестийн өгөгдөлтэй** ажиллана; backend API дараа холбогдоно.

**Stack:** Next.js 16.5 (App Router, Cache Components асаалттай), React 19.3,
TypeScript, Tailwind CSS v4, `motion` (framer-motion), `lucide-react`,
`embla-carousel-react`.

## Дизайн чиглэл

REDLINE brandbook V1. Хавтгай, цэвэр, их хоосон зайтай. **Градиент, сүүдэр,
3D хэрэглэхгүй** — цорын ганц үл хамаарах зүйл нь hero зургийн дээрх текст
уншигдах scrim. Өнгөний харьцаа: ivory 60% · ink 25% · red 10% · blush 5%.

- **Зай:** өгөөмөр. Хэсэг хоорондын босоо зай 80–140px (`py-20 md:py-28`).
- **Typography:** бүхэлдээ **Inter**. Гарчигт `.h` класс (жин 500,
  `letter-spacing: -0.015em`, line-height 1.08, **ТОМ ҮСЭГ БИШ**).
  Биед 16px/1.55. Жижиг шошгонд `.eyebrow` (13px, том үсэг, 0.14em),
  хэсгийн толгойд `.kick` (мөн адил, өмнө нь 24×4px улаан зураастай).
  Хэсгийн гарчгийн хажуугийн тоог `<sup>` -ээр: `New arrivals (08)`.
  Доогуур зураастай холбоост `.ulink`.

  > **Анхаар:** 2026-12-11-ний mockup (`redline-homepage.html`) брэндийн
  > тусдаа display фонтыг (Pliant / Montserrat 800 ТОМ ҮСЭГ) хассан.
  > `redline-web-brand-guide.md` §2 хуучирсан — энэ файл давамгайлна.
- **Зураг:** үргэлж `next/image`, `fill` + зөв `sizes`. Барааны зураг 3/4
  харьцаатай, editorial зураг 4/5 эсвэл 16/9.
- **Хөдөлгөөн:** нарийн, хурдан биш. 400–700ms, `ease-[var(--ease-out-soft)]`.
  Scroll дээр гарч ирэх (fade+rise) эффект хэрэглэж болно, гэхдээ хэтрүүлэхгүй.
- **Хүрээ:** 1px `border-line`. Сүүдэр бараг ашиглахгүй — хавтгай, цэвэр.
- **Булан:** товч, chip, badge бүгд **pill** (`rounded-full`), хамгийн багадаа
  44px өндөр. Зураг, хавтан шулуун булантай.
- **Hero-гийн CTA нь товч биш** — ivory доогуур зураастай ТОМ ҮСЭГТЭЙ холбоос.
- **Барааны эгнээ** дэлгэцийн ирмэг хүртэл, картууд 8px зайтай, доороо чирж
  болох улаан зураастай (`product-rail.tsx`).
- **Mobile-first.** Монголд урсгалын 80%+ нь утас. Утсан дээр төгс харагдана.

## Өнгө (Tailwind токен — hex бичихгүй)

| Токен | Хэрэглээ |
|---|---|
| `bg-ivory` `#FBEFE1` | хуудасны үндсэн дэвсгэр (60%) |
| `bg-ink` `#111111` | header, хар хэсэг, үндсэн текст (25%) |
| `bg-red` `#B60110` | шугам, од, шошго, товчны hover, зарлалын мөр (10%) |
| `bg-blush` `#F2D3CC` | ангиллын хавтан, барааны дэвсгэр, Members (5%) |
| `bg-charcoal` `#323232` | хар дээрх тэмдгийн хээ, hero дэвсгэр |
| `text-muted` `#5A524C` | хоёрдогч текст |
| `border-line` / `border-line-strong` | хүрээ |
| `text-success` | амжилттай төлөв |

**Улаан дэвсгэр дээр зөвхөн ivory/цагаан текст.** Улааныг хомсоор —
шугам, од, шошго, фокусын тойрог, hover-т л.

## Бэлэн байгаа зүйлс — дахин бичихгүй

```ts
import { getProducts, getProductBySlug, getCategories, getCategoryBySlug,
         getFeaturedProducts, getNewArrivals, getRelatedProducts,
         findVariant, getAllColors, getAllSizes } from "@/lib/catalog";
import type { Product, Category, Variant, CartLine, SizeValue } from "@/lib/types";
import { formatPrice, discountPercent, sizeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";                      // брэндийн нэр, утас, хаяг
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/product/product-card";
import { useCart } from "@/components/cart/cart-provider";      // зөвхөн "use client"
import { useWishlist } from "@/components/wishlist/use-wishlist";  // зөвхөн "use client"
import { useToast } from "@/components/ui/toast";                  // зөвхөн "use client"
import { MENU, TOP_LINKS, FOOTER_COLUMNS } from "@/lib/navigation";
import { stores } from "@/lib/stores";
import { RedlineMark } from "@/components/brand/redline-mark";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { RedlinePattern } from "@/components/brand/redline-pattern";
```

`Button`/`ButtonLink` хувилбар: `dark` (анхдагч) · `light` (хар дэвсгэр дээр) ·
`outline` · `ghost`. Хэмжээ: `sm` (44px) · `md` (48px) · `lg` (56px).

`useWishlist()` → `{ ids, count, has(id), toggle(id) }` — localStorage, provider шаардахгүй.
`useToast()` → `{ show(message) }`.

`.container-page` класс = хуудасны стандарт хажуугийн зай. Бүх хэсэг үүнийг
ашиглана (өөрийн gutter бодохгүй).

`useCart()` буцаадаг: `lines, itemCount, subtotal, shipping, total,
freeShippingRemaining, isOpen, isHydrating, addLine, removeLine, setQuantity,
clear, openCart, closeCart`.

## Хатуу дүрмүүд

1. **Хэрэглэгчид харагдах текст бүгд АНГЛИАР.** Сайтын үндсэн хэл англи (`lang="en"`). Кодын тайлбарыг монголоор бичиж болно.
2. **Зөвхөн өөрт оногдсон файлаа заса.** Бусдын файлд хүрэхгүй. Хэрэгтэй зүйл
   байвал өөрийн файл дотроо локал болгож бич.
3. `npm install` **ажиллуулахгүй.** Багц хэрэгтэй бол тайландаа бич.
4. `npm run build` **ажиллуулахгүй** — бусад агенттай `.next` дээр мөргөлдөнө.
   Шалгахдаа `npx tsc --noEmit` ашиглана.
5. **Cache Components асаалттай.** `useSearchParams()` эсвэл `searchParams`
   ашигладаг аливаа зүйлийг `<Suspense fallback={...}>` дотор ороох ёстой,
   эс бөгөөс build унана.
6. Server Component анхдагч. `"use client"` зөвхөн заавал шаардлагатай үед
   (state, event, hook) — тэр ч үед аль болох жижиг хэсэгт тусгаарла.
7. **Хүртээмж:** товч бүр нэртэй, зураг бүр `alt`-тай, клавиатураар бүрэн
   ажиллана, focus харагдана.
8. Файл том болвол хуваа. Нэг файл 250 мөрөөс хэтэрвэл салга.
9. Тайлбар (comment) нь **яагаад**-ыг тайлбарлана, юу хийж байгааг биш.

## Маршрутууд (бүгд оршин байх ёстой)

```
/                          нүүр
/collections               бүх ангилал
/collections/[slug]        ангилалын жагсаалт (new-arrivals, sale, hoodies, ...)
/products/[slug]           барааны дэлгэрэнгүй
/cart                      сагс
/checkout                  захиалга өгөх
/checkout/success          баярлалаа хуудас
/search                    хайлтын үр дүн
/about /contact /stores /tracking /faq /shipping-returns  статик хуудсууд
```
