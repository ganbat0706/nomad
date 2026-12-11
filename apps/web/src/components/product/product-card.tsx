import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CardQuickAdd } from "./card-quick-add";
import { CardWishButton } from "./card-wish-button";

const IMAGE_SIZES = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";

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
  showPrice = true,
  className,
}: {
  product: Product;
  /** Дэлгэцэнд эхэлж харагдах эхний хэдэн зурагт true — LCP-г хурдасгана */
  priority?: boolean;
  /**
   * Нүүр хуудасны эгнээнд mockup-ийн дагуу үнэ харуулахгүй (зөвхөн зураг,
   * шошго, нэр). Ангиллын жагсаалт, хайлтад үнэ хэвээр — тэнд худалдан
   * авагч үнээр нь харьцуулдаг.
   */
  showPrice?: boolean;
  className?: string;
}) {
  const discount = discountPercent(product.price, product.compareAtPrice);
  // Хоёр дахь зураг байхгүй бол ижил зургийг дахин ачаалахгүй
  const hoverImage = product.images[1];
  const soldOut = product.variants.every((v) => v.stock === 0);
  const onSale = discount !== null && product.compareAtPrice !== null;

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-blush">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes={IMAGE_SIZES}
          priority={priority}
          className="object-cover"
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            aria-hidden
            fill
            sizes={IMAGE_SIZES}
            className="object-cover opacity-0 transition-opacity duration-[350ms] group-hover:opacity-100"
          />
        )}
        {soldOut && <div aria-hidden className="absolute inset-0 bg-ivory/45" />}

        {/* Картын үндсэн холбоос — товчнуудын доор */}
        <Link href={`/products/${product.slug}`} className="absolute inset-0 z-0">
          <span className="sr-only">{product.name}</span>
        </Link>

        {/* Шошго: quick-add гарч ирэхэд баруун тийш шилжинэ */}
        {(product.isNew || onSale || soldOut) && (
          <span
            className={cn(
              "pointer-events-none absolute left-3 top-3 z-[31] rounded-full px-2.5 py-1 text-[11px] font-medium uppercase leading-none tracking-[0.06em] text-ivory transition-[left] duration-[250ms]",
              onSale || soldOut ? "bg-ink" : "bg-red",
              "lg:group-hover:left-[72px] group-focus-within:left-[72px]",
            )}
          >
            {soldOut ? "Sold out" : onSale ? `-${discount}%` : "New"}
          </span>
        )}

        <CardWishButton productId={product.id} productName={product.name} />

        {/* Барааны нэр зургийн доод талд ivory pill болж сууна */}
        <h3 className="pointer-events-none absolute bottom-3.5 left-1/2 z-[31] m-0 max-w-[calc(100%-1.75rem)] -translate-x-1/2 truncate rounded-full bg-ivory px-3 py-[7px] text-[13px] font-medium leading-tight text-ink">
          {product.name}
        </h3>

        {!soldOut && <CardQuickAdd product={product} />}
      </div>

      {showPrice && (
        <p className="mt-2.5 px-0.5 text-sm font-medium uppercase underline underline-offset-4 tabular-nums">
          {onSale && product.compareAtPrice && (
            <s className="mr-1.5 font-normal normal-case text-muted no-underline line-through">
              {formatPrice(product.compareAtPrice)}
            </s>
          )}
          <span className={cn(onSale && "text-red")}>{formatPrice(product.price)}</span>
        </p>
      )}
    </article>
  );
}
