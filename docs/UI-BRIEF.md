# NOMAD storefront — UI brief

Бүх UI агент энэ файлыг уншина. Энд байгаа дүрмүүд нь хуудсууд хоорондоо нэг
стильтэй байхыг баталгаажуулна.

## Төсөл

`/Users/bajuu/Documents/ganbat/ecommerce/apps/web` — Монголын streetwear брэндийн
онлайн дэлгүүрийн нүүр тал (storefront). Лавлах сайт: nude-project.com.
Одоохондоо **тестийн өгөгдөлтэй** ажиллана; backend API дараа холбогдоно.

**Stack:** Next.js 16.5 (App Router, Cache Components асаалттай), React 19.3,
TypeScript, Tailwind CSS v4, `motion` (framer-motion), `lucide-react`,
`embla-carousel-react`.

## Дизайн чиглэл

Орчин үеийн editorial streetwear. Урлагийн галерей шиг тайван, зураг нь
баатар нь. Shopify-ийн загварчилсан загвар биш — брэндийн өөрийн гэсэн
дүр төрхтэй байх.

- **Зай:** өгөөмөр. Хэсэг хоорондын босоо зай 80–140px (`py-20 md:py-28`).
- **Typography:** гарчигт `font-display` (Unbounded) — том, зоригтой,
  `tracking-tight`. Биед `font-sans` (Inter). Жижиг шошгонд `.eyebrow` класс
  (11px, том үсэг, 0.14em зай).
- **Зураг:** үргэлж `next/image`, `fill` + зөв `sizes`. Барааны зураг 3/4
  харьцаатай, editorial зураг 4/5 эсвэл 16/9.
- **Хөдөлгөөн:** нарийн, хурдан биш. 400–700ms, `ease-[var(--ease-out-soft)]`.
  Scroll дээр гарч ирэх (fade+rise) эффект хэрэглэж болно, гэхдээ хэтрүүлэхгүй.
- **Хүрээ:** 1px `border-line`. Сүүдэр бараг ашиглахгүй — хавтгай, цэвэр.
- **Булан:** ихэвчлэн шулуун (`rounded-none`). Зөвхөн жижиг элементэд бага зэрэг.
- **Mobile-first.** Монголд урсгалын 80%+ нь утас. Утсан дээр төгс харагдана.

## Өнгө (Tailwind токен — hex бичихгүй)

| Токен | Хэрэглээ |
|---|---|
| `bg-bone` `#F6F3EE` | хуудасны үндсэн дэвсгэр |
| `bg-paper` `#FFFFFF` | карт, хажуугийн цонх |
| `text-ink` `#0D0D0D` | үндсэн текст |
| `text-ink-soft` | hover төлөв |
| `text-muted` `#7A756C` | хоёрдогч текст |
| `border-line` / `border-line-strong` | хүрээ |
| `bg-accent` `#D9452C` | зөвхөн хямдрал, анхааруулга, CTA өргөлт |
| `text-success` | амжилттай төлөв |

Accent өнгийг хомсоор. Сайтын 95% нь хар-цагаан-цөцгий.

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
import { useCart } from "@/components/cart/cart-provider";  // зөвхөн "use client" дотор
```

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
