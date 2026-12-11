import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { CardQuickAdd } from "./card-quick-add";
import { CardWishButton } from "./card-wish-button";

const IMAGE_SIZES = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";
/** Үүнээс олон өнгөтэй бол үлдсэнийг "+N" гэж нугална — карт тайван үлдэнэ */
const MAX_DOTS = 4;

/**
 * Каталогийн нэг барааны хайрцаг.
 * Нүүр хуудас болон ангилалын жагсаалт хоёулаа үүнийг ашиглана — өөрчлөлт
 * хоёр газарт нэгэн зэрэг тусна. Props гэрээ (product, priority, className) тогтмол.
 *
 * Бүтэц: гадна талд `<article>`, холбоос нь зурган дээрх давхарга. Зүрх ба
 * түргэн нэмэх товчнууд холбоосын ДОТОР байж болохгүй (HTML зөрчил, дарахад
 * хуудас солигдоно) тул тэднээс дээр `z-10`-д сууна.
 */
export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  /** Дэлгэцэнд эхэлж харагдах эхний хэдэн зурагт true — LCP-г хурдасгана */
  priority?: boolean;
  className?: string;
}) {
  const discount = discountPercent(product.price, product.compareAtPrice);
  // Хоёр дахь зураг байхгүй бол ижил зургийг дахин ачаалахгүй
  const hoverImage = product.images[1];
  const soldOut = product.variants.every((v) => v.stock === 0);

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-blush">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes={IMAGE_SIZES}
          priority={priority}
          className={cn(
            "object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]",
            hoverImage && "lg:group-hover:opacity-0",
          )}
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            aria-hidden
            fill
            sizes={IMAGE_SIZES}
            className="hidden object-cover opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03] group-hover:opacity-100 lg:block"
          />
        )}
        {/* Дууссан бараа — зургийг бүдгэрүүлж жагсаалтад ялгаатай харуулна */}
        {soldOut && <div aria-hidden className="absolute inset-0 bg-ivory/45" />}

        {/* Картын үндсэн холбоос — товчнуудын доор */}
        <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0">
          <span className="sr-only">{product.name}</span>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <Badge tone="muted">Sold out</Badge>
          ) : (
            <>
              {product.isNew && <Badge>New</Badge>}
              {discount !== null && <Badge tone="ink">-{discount}%</Badge>}
            </>
          )}
        </div>

        <CardWishButton productId={product.id} productName={product.name} />
        {!soldOut && <CardQuickAdd product={product} />}
      </div>

      <div className="mt-3 flex flex-col gap-1">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors duration-300 hover:text-red"
          >
            {product.name}
          </Link>
        </h3>
        <p className="truncate text-xs text-muted">{product.subtitle}</p>

        <div className="mt-0.5 flex items-center justify-between gap-3">
          <p className="text-sm font-bold tabular-nums">
            <span className={cn(discount !== null && "text-red")}>
              {formatPrice(product.price)}
            </span>
            {discount !== null && product.compareAtPrice && (
              <s className="ml-1.5 text-xs font-normal text-muted">
                {formatPrice(product.compareAtPrice)}
              </s>
            )}
          </p>
          <ColorDots product={product} />
        </div>
      </div>
    </article>
  );
}

function ColorDots({ product }: { product: Product }) {
  if (product.colors.length < 2) return null;
  const visible = product.colors.slice(0, MAX_DOTS);
  const rest = product.colors.length - visible.length;
  const label = product.colors.map((c) => c.name).join(", ");

  return (
    <span
      role="img"
      aria-label={`${product.colors.length} colors: ${label}`}
      className="flex shrink-0 items-center gap-1"
    >
      {visible.map((color) => (
        <span
          key={color.value}
          className="size-2.5 rounded-full ring-1 ring-inset ring-line-strong"
          style={{ backgroundColor: color.hex }}
        />
      ))}
      {rest > 0 && <span className="text-[10px] leading-none text-muted">+{rest}</span>}
    </span>
  );
}
