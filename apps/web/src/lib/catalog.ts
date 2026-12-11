import type { Category, ColorOption, Product, SizeValue, Variant } from "./types";

/**
 * MOCK DATA.
 *
 * This file is a temporary stand-in for the backend API. Once the API is ready,
 * swap the insides of `getProducts` / `getProductBySlug` etc. for fetch calls —
 * the outer contract (signatures) stays the same, so calling components need
 * no changes.
 */

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

// ------------------------------------------------------------------ colors

const BLACK: ColorOption = { name: "Black", value: "black", hex: "#111111" };
const WHITE: ColorOption = { name: "White", value: "white", hex: "#F4F2ED" };
const CREAM: ColorOption = { name: "Cream", value: "cream", hex: "#E3D9C6" };
const GREY: ColorOption = { name: "Grey", value: "grey", hex: "#8A8A8A" };
const NAVY: ColorOption = { name: "Navy", value: "navy", hex: "#1F2A44" };
const OLIVE: ColorOption = { name: "Olive", value: "olive", hex: "#5A5F3D" };
const BROWN: ColorOption = { name: "Brown", value: "brown", hex: "#6B4A33" };
const RUST: ColorOption = { name: "Rust", value: "rust", hex: "#A8432B" };

const APPAREL: SizeValue[] = ["XS", "S", "M", "L", "XL", "XXL"];
const TOPS: SizeValue[] = ["S", "M", "L", "XL"];
const ONE_SIZE: SizeValue[] = ["ONE"];

// -------------------------------------------------------------- categories

export const categories: Category[] = [
  {
    id: "c1",
    slug: "new-arrivals",
    name: "New Arrivals",
    description: "The latest drops of the season. Updated weekly.",
    image: img("photo-1523381210434-271e8be1f52b"),
    group: "collection",
    sortOrder: 1,
  },
  {
    id: "c2",
    slug: "hoodies",
    name: "Hoodies & Sweatshirts",
    description: "Heavyweight cotton, relaxed fit. Your everyday base layer.",
    image: img("photo-1588117305388-c2631a279f82"),
    group: "shop",
    sortOrder: 2,
  },
  {
    id: "c3",
    slug: "t-shirts",
    name: "T-Shirts",
    description: "240 gsm cotton that holds its shape wash after wash.",
    image: img("photo-1521572163474-6864f9cf17ab"),
    group: "shop",
    sortOrder: 3,
  },
  {
    id: "c4",
    slug: "outerwear",
    name: "Outerwear",
    description: "Jackets and coats built for the Mongolian winter.",
    image: img("photo-1551488831-00ddcb6c6bd3"),
    group: "shop",
    sortOrder: 4,
  },
  {
    id: "c5",
    slug: "knitwear",
    name: "Knitwear",
    description: "Mongolian cashmere and merino wool knits.",
    image: img("photo-1503341504253-dff4815485f1"),
    group: "shop",
    sortOrder: 5,
  },
  {
    id: "c6",
    slug: "pants",
    name: "Pants",
    description: "Cargo, denim, sweats — all cut wide.",
    image: img("photo-1551232864-3f0890e580d9"),
    group: "shop",
    sortOrder: 6,
  },
  {
    id: "c7",
    slug: "accessories",
    name: "Accessories",
    description: "Caps, bags, socks — the finishing details.",
    image: img("photo-1611312449408-fcece27cdbb7"),
    group: "shop",
    sortOrder: 7,
  },
  {
    id: "c8",
    slug: "sale",
    name: "Sale",
    description: "Limited quantities. Once it's gone, it's gone.",
    image: img("photo-1483985988355-763728e1935b"),
    group: "collection",
    sortOrder: 8,
  },
];

// --------------------------------------------------------- variant builder

/**
 * Builds a variant for every color × size combination.
 * Stock is spread deterministically — a few sold-out combos keep the UI
 * realistic.
 */
function buildVariants(
  productId: string,
  skuBase: string,
  colors: ColorOption[],
  sizes: SizeValue[],
  price: number,
  compareAtPrice: number | null,
  soldOut: string[] = [],
): Variant[] {
  const variants: Variant[] = [];
  colors.forEach((color, ci) => {
    sizes.forEach((size, si) => {
      const combo = `${color.value}-${size}`;
      const isSoldOut = soldOut.includes(combo);
      variants.push({
        id: `${productId}-${combo}`,
        sku: `${skuBase}-${color.value.toUpperCase().slice(0, 3)}-${size}`,
        color: color.value,
        size,
        price,
        compareAtPrice,
        stock: isSoldOut ? 0 : 3 + ((ci * 7 + si * 5) % 12),
      });
    });
  });
  return variants;
}

type Seed = Omit<Product, "variants" | "price" | "compareAtPrice"> & {
  price: number;
  compareAtPrice: number | null;
  skuBase: string;
  soldOut?: string[];
};

function build(seed: Seed): Product {
  const { skuBase, soldOut, ...rest } = seed;
  return {
    ...rest,
    variants: buildVariants(
      seed.id,
      skuBase,
      seed.colors,
      seed.sizes,
      seed.price,
      seed.compareAtPrice,
      soldOut,
    ),
  };
}

// ---------------------------------------------------------------- products

const seeds: Seed[] = [
  {
    id: "p01",
    slug: "redline-heavyweight-hoodie",
    skuBase: "HOD-001",
    name: "REDLINE Heavyweight Hoodie",
    subtitle: "480 gsm cotton",
    description:
      "An oversized hoodie cut from heavyweight 480 gsm cotton. Drop-shoulder seams, a double-layered hood, and a clean build with no metal hardware. Pre-washed so it keeps its shape after the first wash.",
    details: [
      "100% combed cotton, 480 gsm",
      "Drop-shoulder relaxed cut",
      "Double-layered hood, cotton drawcord",
      "Pre-washed — no shrinkage",
      "Machine wash cold (30°C) with like colors",
    ],
    categorySlug: "hoodies",
    price: 289_000,
    compareAtPrice: null,
    images: [img("photo-1588117305388-c2631a279f82"), img("photo-1591047139829-d91aecb6caea"), img("photo-1584917865442-de89df76afd3")],
    colors: [BLACK, CREAM, OLIVE],
    sizes: APPAREL,
    rating: 4.8,
    reviewCount: 124,
    isNew: true,
    isFeatured: true,
    tags: ["hoodie", "essentials", "winter"],
    soldOut: ["olive-XS", "cream-XXL"],
  },
  {
    id: "p02",
    slug: "steppe-zip-hoodie",
    skuBase: "HOD-002",
    name: "Steppe Zip Hoodie",
    subtitle: "Full zip, fleece-lined",
    description:
      "A full-zip hoodie with a soft fleece lining — wear it solo on cool autumn days or layer it up through winter. YKK zipper, hidden side pockets.",
    details: [
      "80% cotton, 20% polyester",
      "YKK metal zipper",
      "Brushed fleece lining",
      "Hidden side pockets",
    ],
    categorySlug: "hoodies",
    price: 319_000,
    compareAtPrice: 379_000,
    images: [img("photo-1593030761757-71fae45fa0e7"), img("photo-1626497764746-6dc36546b388")],
    colors: [BLACK, GREY, NAVY],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 87,
    isNew: false,
    isFeatured: true,
    tags: ["hoodie", "zip", "sale"],
  },
  {
    id: "p03",
    slug: "arc-crewneck-sweatshirt",
    skuBase: "HOD-003",
    name: "Arc Crewneck Sweatshirt",
    subtitle: "Crewneck sweatshirt",
    description:
      "A classic crewneck sweatshirt. Embroidered logo on the chest, woven label at the side seam. Ribbed collar, cuffs and hem.",
    details: ["340 gsm French terry", "Embroidered logo", "Ribbed collar and cuffs"],
    categorySlug: "hoodies",
    price: 239_000,
    compareAtPrice: null,
    images: [img("photo-1612336307429-8a898d10e223"), img("photo-1529720317453-c8da503f2051")],
    colors: [CREAM, GREY, BLACK],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 56,
    isNew: true,
    isFeatured: false,
    tags: ["sweatshirt", "essentials"],
  },
  {
    id: "p04",
    slug: "essential-boxy-tee",
    skuBase: "TEE-001",
    name: "Essential Boxy Tee",
    subtitle: "240 gsm cotton",
    description:
      "A wide, cropped boxy tee. The reinforced collar won't stretch out. A daily essential built to be worn on repeat.",
    details: ["100% organic cotton, 240 gsm", "Boxy cut", "Reinforced collar", "Made in Mongolia"],
    categorySlug: "t-shirts",
    price: 129_000,
    compareAtPrice: null,
    images: [img("photo-1521572163474-6864f9cf17ab"), img("photo-1618354691373-d851c5c3a990")],
    colors: [WHITE, BLACK, CREAM, GREY],
    sizes: APPAREL,
    rating: 4.9,
    reviewCount: 312,
    isNew: false,
    isFeatured: true,
    tags: ["t-shirt", "essentials", "cotton"],
    soldOut: ["white-XS"],
  },
  {
    id: "p05",
    slug: "graphic-tee-soyombo",
    skuBase: "TEE-002",
    name: "Soyombo Graphic Tee",
    subtitle: "Limited edition",
    description:
      "The Soyombo symbol reworked as a modern graphic, in a limited run. Printed with water-based ink so it sits flat on the fabric instead of stacking up.",
    details: ["100% cotton, 220 gsm", "Water-based print", "Limited to 300 pieces"],
    categorySlug: "t-shirts",
    price: 149_000,
    compareAtPrice: null,
    images: [img("photo-1606107557195-0e29a4b5b4aa"), img("photo-1503341504253-dff4815485f1")],
    colors: [BLACK, WHITE],
    sizes: TOPS,
    rating: 4.8,
    reviewCount: 93,
    isNew: true,
    isFeatured: true,
    tags: ["t-shirt", "graphic", "limited"],
    soldOut: ["black-S"],
  },
  {
    id: "p06",
    slug: "long-sleeve-base-tee",
    skuBase: "TEE-003",
    name: "Long Sleeve Base Tee",
    subtitle: "Long sleeve",
    description:
      "A lightweight but tightly knit long-sleeve tee. Wear it on its own or as a base layer under a hoodie.",
    details: ["95% cotton, 5% elastane", "Slim cut", "Ribbed cuffs"],
    categorySlug: "t-shirts",
    price: 159_000,
    compareAtPrice: 189_000,
    images: [img("photo-1517445312882-bc9910d016b7"), img("photo-1554568218-0f1715e72254")],
    colors: [BLACK, WHITE, NAVY],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 41,
    isNew: false,
    isFeatured: false,
    tags: ["t-shirt", "long sleeve", "sale"],
  },
  {
    id: "p07",
    slug: "ger-puffer-jacket",
    skuBase: "OUT-001",
    name: "Ger Puffer Jacket",
    subtitle: "Rated to -25°C",
    description:
      "A lightweight down jacket tested for the Mongolian winter. The shell is treated to block wind and snow. Inside, a dedicated pocket for your phone.",
    details: [
      "Shell: 100% nylon, water-repellent",
      "Fill: 90/10 duck down",
      "Rated to -25°C",
      "Detachable hood",
      "Interior pocket",
    ],
    categorySlug: "outerwear",
    price: 749_000,
    compareAtPrice: null,
    images: [img("photo-1551488831-00ddcb6c6bd3"), img("photo-1603252109303-2751441dd157"), img("photo-1527719327859-c6ce80353573")],
    colors: [BLACK, OLIVE, CREAM],
    sizes: APPAREL,
    rating: 4.9,
    reviewCount: 178,
    isNew: true,
    isFeatured: true,
    tags: ["jacket", "winter", "warm"],
    soldOut: ["cream-XS", "cream-S"],
  },
  {
    id: "p08",
    slug: "field-work-jacket",
    skuBase: "OUT-002",
    name: "Field Work Jacket",
    subtitle: "Four pockets",
    description:
      "A sturdy cotton jacket inspired by workwear tradition. Four exterior pockets, copper buttons. The canvas breaks in and molds to you over time.",
    details: ["100% cotton canvas, 320 gsm", "Copper buttons", "4 exterior pockets", "For autumn and spring"],
    categorySlug: "outerwear",
    price: 489_000,
    compareAtPrice: null,
    images: [img("photo-1576566588028-4147f3842f27"), img("photo-1536766820879-059fec98ec0a")],
    colors: [OLIVE, BROWN, BLACK],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 64,
    isNew: false,
    isFeatured: true,
    tags: ["jacket", "autumn", "canvas"],
  },
  {
    id: "p09",
    slug: "wind-shell-anorak",
    skuBase: "OUT-003",
    name: "Wind Shell Anorak",
    subtitle: "Light and windproof",
    description:
      "A 180-gram featherweight anorak. Packs into its own pocket, so it lives in your bag year-round.",
    details: ["100% ripstop nylon", "Water-repellent coating", "Packs into its own pocket", "180 g"],
    categorySlug: "outerwear",
    price: 359_000,
    compareAtPrice: 429_000,
    images: [img("photo-1581655353564-df123a1eb820"), img("photo-1539109136881-3be0616acf4b")],
    colors: [BLACK, RUST],
    sizes: TOPS,
    rating: 4.4,
    reviewCount: 29,
    isNew: false,
    isFeatured: false,
    tags: ["anorak", "spring", "sale"],
  },
  {
    id: "p10",
    slug: "cashmere-crew-knit",
    skuBase: "KNT-001",
    name: "Cashmere Crew Knit",
    subtitle: "100% Mongolian cashmere",
    description:
      "Pure cashmere from Gobi goats, knitted in Mongolia. Two-ply for warmth without the weight. An investment piece you'll wear year after year.",
    details: [
      "100% Mongolian cashmere, 2-ply",
      "Knitted in Mongolia",
      "Hand wash or dry clean",
      "Store folded — never hang",
    ],
    categorySlug: "knitwear",
    price: 689_000,
    compareAtPrice: null,
    images: [img("photo-1503341504253-dff4815485f1"), img("photo-1529720317453-c8da503f2051")],
    colors: [CREAM, GREY, BLACK, BROWN],
    sizes: TOPS,
    rating: 5.0,
    reviewCount: 142,
    isNew: true,
    isFeatured: true,
    tags: ["cashmere", "knitwear", "winter", "mongolia"],
    soldOut: ["brown-S"],
  },
  {
    id: "p11",
    slug: "merino-half-zip",
    skuBase: "KNT-002",
    name: "Merino Half-Zip",
    subtitle: "Half zip",
    description:
      "A merino wool half-zip sweater. Natural fiber that regulates body heat — no sweat, no odor.",
    details: ["100% merino wool", "Odor-resistant", "Half zip, high collar"],
    categorySlug: "knitwear",
    price: 429_000,
    compareAtPrice: null,
    images: [img("photo-1620799140408-edc6dcb6d633"), img("photo-1507003211169-0a1dd7228f2d")],
    colors: [NAVY, GREY, OLIVE],
    sizes: TOPS,
    rating: 4.6,
    reviewCount: 48,
    isNew: false,
    isFeatured: false,
    tags: ["wool", "knitwear"],
  },
  {
    id: "p12",
    slug: "chunky-cable-knit",
    skuBase: "KNT-003",
    name: "Chunky Cable Knit",
    subtitle: "Chunky knit",
    description:
      "A traditional hand-knit cable pattern worked in chunky yarn into an oversized sweater. Each one takes 14 hours to knit.",
    details: ["70% wool, 30% alpaca", "Hand-knit cable pattern", "Relaxed oversized cut"],
    categorySlug: "knitwear",
    price: 549_000,
    compareAtPrice: 629_000,
    images: [img("photo-1434389677669-e08b4cac3105"), img("photo-1467043237213-65f2da53396f")],
    colors: [CREAM, RUST],
    sizes: TOPS,
    rating: 4.8,
    reviewCount: 37,
    isNew: false,
    isFeatured: true,
    tags: ["knitwear", "winter", "sale"],
  },
  {
    id: "p13",
    slug: "wide-cargo-pants",
    skuBase: "PNT-001",
    name: "Wide Cargo Pants",
    subtitle: "Wide-leg cargo",
    description:
      "Wide, straight-leg cargo pants. Big flap pockets above the knee, with an elastic waist plus belt for a double adjustment.",
    details: ["100% cotton ripstop", "Elastic waist + belt", "6 pockets", "Wide straight leg"],
    categorySlug: "pants",
    price: 279_000,
    compareAtPrice: null,
    images: [img("photo-1551232864-3f0890e580d9"), img("photo-1574180045827-681f8a1a9622")],
    colors: [BLACK, OLIVE, CREAM],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 96,
    isNew: true,
    isFeatured: true,
    tags: ["pants", "cargo"],
    soldOut: ["olive-XXL"],
  },
  {
    id: "p14",
    slug: "relaxed-denim",
    skuBase: "PNT-002",
    name: "Relaxed Denim",
    subtitle: "14oz raw denim",
    description:
      "Relaxed-fit jeans cut from unwashed 14oz raw denim. The more you wear them, the more they fade and crease into your own pair.",
    details: ["14oz raw denim", "Unwashed", "Relaxed straight cut", "Copper rivets"],
    categorySlug: "pants",
    price: 329_000,
    compareAtPrice: null,
    images: [img("photo-1489987707025-afc232f7ea0f"), img("photo-1542272604-787c3835535d")],
    colors: [NAVY, BLACK],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 71,
    isNew: false,
    isFeatured: false,
    tags: ["pants", "jeans", "denim"],
  },
  {
    id: "p15",
    slug: "lounge-sweatpants",
    skuBase: "PNT-003",
    name: "Lounge Sweatpants",
    subtitle: "Pairs with the hoodie",
    description:
      "Sweatpants cut from the same fabric as the REDLINE Heavyweight Hoodie. Ribbed ankle cuffs and zippered side pockets.",
    details: ["480 gsm cotton", "Ribbed ankle cuffs", "Zippered side pockets", "Same fabric as the hoodie"],
    categorySlug: "pants",
    price: 229_000,
    compareAtPrice: null,
    images: [img("photo-1552902865-b72c031ac5ea"), img("photo-1584917865442-de89df76afd3")],
    colors: [BLACK, GREY, CREAM],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 58,
    isNew: false,
    isFeatured: false,
    tags: ["pants", "sweatpants", "essentials"],
  },
  {
    id: "p16",
    slug: "redline-cap",
    skuBase: "ACC-001",
    name: "REDLINE 6-Panel Cap",
    subtitle: "Embroidered logo",
    description:
      "A classic six-panel baseball cap with a metal clasp adjuster at the back. Low-profile crown that suits any head shape.",
    details: ["100% cotton twill", "Embroidered logo", "Metal adjuster", "Low profile"],
    categorySlug: "accessories",
    price: 89_000,
    compareAtPrice: null,
    images: [img("photo-1611312449408-fcece27cdbb7"), img("photo-1556821840-3a63f95609a7")],
    colors: [BLACK, CREAM, OLIVE],
    sizes: ONE_SIZE,
    rating: 4.7,
    reviewCount: 112,
    isNew: false,
    isFeatured: true,
    tags: ["cap", "accessories"],
  },
  {
    id: "p17",
    slug: "canvas-tote",
    skuBase: "ACC-002",
    name: "Heavy Canvas Tote",
    subtitle: "16oz canvas",
    description:
      "A heavy canvas tote built for daily carry. Zippered interior pocket and a double-reinforced base.",
    details: ["16oz cotton canvas", "Zippered interior pocket", "Reinforced base", "40 × 38 × 12 cm"],
    categorySlug: "accessories",
    price: 119_000,
    compareAtPrice: null,
    images: [img("photo-1578587018452-892bacefd3f2"), img("photo-1564859228273-274232fdb516")],
    colors: [CREAM, BLACK],
    sizes: ONE_SIZE,
    rating: 4.8,
    reviewCount: 67,
    isNew: true,
    isFeatured: false,
    tags: ["bag", "accessories"],
  },
  {
    id: "p18",
    slug: "wool-beanie",
    skuBase: "ACC-003",
    name: "Ribbed Wool Beanie",
    subtitle: "Fold-over cuff",
    description:
      "A ribbed merino wool beanie with a fold-over cuff. Never too tight — comfortable all day.",
    details: ["100% merino wool", "Fold-over cuff", "Woven label"],
    categorySlug: "accessories",
    price: 69_000,
    compareAtPrice: 89_000,
    images: [img("photo-1576871337622-98d48d1cf531"), img("photo-1515886657613-9f3515b0c78f")],
    colors: [BLACK, CREAM, RUST, NAVY],
    sizes: ONE_SIZE,
    rating: 4.6,
    reviewCount: 84,
    isNew: false,
    isFeatured: false,
    tags: ["beanie", "winter", "sale"],
  },
  {
    id: "p19",
    slug: "oversized-logo-hoodie",
    skuBase: "HOD-004",
    name: "Oversized Logo Hoodie",
    subtitle: "Big back print",
    description:
      "An oversized hoodie with a logo printed across the full width of the back. The print is dyed into the fabric, so it won't crack in the wash.",
    details: ["420 gsm cotton", "Full back print", "Relaxed oversized fit"],
    categorySlug: "hoodies",
    price: 299_000,
    compareAtPrice: null,
    images: [img("photo-1626497764746-6dc36546b388"), img("photo-1612336307429-8a898d10e223")],
    colors: [BLACK, GREY],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 72,
    isNew: true,
    isFeatured: false,
    tags: ["hoodie", "logo"],
  },
  {
    id: "p20",
    slug: "half-zip-sweatshirt",
    skuBase: "HOD-005",
    name: "Half-Zip Sweatshirt",
    subtitle: "High collar",
    description:
      "A half-zip sweatshirt with a high collar. Wear it solo on cool mornings or layered in winter.",
    details: ["360 gsm terry", "YKK zipper", "High collar"],
    categorySlug: "hoodies",
    price: 269_000,
    compareAtPrice: 319_000,
    images: [img("photo-1591047139829-d91aecb6caea"), img("photo-1593030761757-71fae45fa0e7")],
    colors: [NAVY, CREAM, OLIVE],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 38,
    isNew: false,
    isFeatured: false,
    tags: ["sweatshirt", "sale"],
  },
  {
    id: "p21",
    slug: "boxy-crop-hoodie",
    skuBase: "HOD-006",
    name: "Boxy Crop Hoodie",
    subtitle: "Cropped cut",
    description:
      "A boxy hoodie with a shortened hem. Made to pair with high-waisted pants.",
    details: ["400 gsm cotton", "Cropped boxy cut", "Ribbed hem"],
    categorySlug: "hoodies",
    price: 259_000,
    compareAtPrice: null,
    images: [img("photo-1584917865442-de89df76afd3"), img("photo-1588117305388-c2631a279f82")],
    colors: [CREAM, BLACK, RUST],
    sizes: TOPS,
    rating: 4.6,
    reviewCount: 44,
    isNew: true,
    isFeatured: false,
    tags: ["hoodie", "cropped"],
  },
  {
    id: "p22",
    slug: "fleece-pullover",
    skuBase: "HOD-007",
    name: "Sherpa Fleece Pullover",
    subtitle: "Thick sherpa",
    description:
      "A pullover in thick sherpa fleece that feels like sheep's wool. One chest pocket and a half zip at the neck.",
    details: ["Sherpa fleece", "Chest pocket", "Half zip"],
    categorySlug: "hoodies",
    price: 339_000,
    compareAtPrice: null,
    images: [img("photo-1529720317453-c8da503f2051"), img("photo-1620799140408-edc6dcb6d633")],
    colors: [CREAM, BROWN],
    sizes: APPAREL,
    rating: 4.8,
    reviewCount: 61,
    isNew: false,
    isFeatured: true,
    tags: ["fleece", "winter"],
    soldOut: ["brown-XS"],
  },
  {
    id: "p23",
    slug: "pocket-tee",
    skuBase: "TEE-004",
    name: "Pocket Tee",
    subtitle: "Chest pocket",
    description: "A simple tee with a single chest pocket. The most reliable pick in your daily rotation.",
    details: ["100% cotton, 220 gsm", "Chest pocket", "Regular cut"],
    categorySlug: "t-shirts",
    price: 119_000,
    compareAtPrice: null,
    images: [img("photo-1618354691373-d851c5c3a990"), img("photo-1521572163474-6864f9cf17ab")],
    colors: [WHITE, GREY, OLIVE],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 88,
    isNew: false,
    isFeatured: false,
    tags: ["t-shirt", "essentials"],
  },
  {
    id: "p24",
    slug: "striped-tee",
    skuBase: "TEE-005",
    name: "Striped Tee",
    subtitle: "Horizontal stripes",
    description: "A tee with woven-in horizontal stripes. The stripes are knit, not printed — they'll never fade.",
    details: ["100% cotton", "Woven stripes", "Regular cut"],
    categorySlug: "t-shirts",
    price: 139_000,
    compareAtPrice: null,
    images: [img("photo-1554568218-0f1715e72254"), img("photo-1606107557195-0e29a4b5b4aa")],
    colors: [CREAM, NAVY],
    sizes: TOPS,
    rating: 4.4,
    reviewCount: 33,
    isNew: true,
    isFeatured: false,
    tags: ["t-shirt", "stripes"],
  },
  {
    id: "p25",
    slug: "heavy-boxy-tee",
    skuBase: "TEE-006",
    name: "Heavy Boxy Tee",
    subtitle: "280 gsm",
    description: "A boxy tee in heavyweight fabric. Holds its shape, so it looks sharp worn on its own.",
    details: ["100% cotton, 280 gsm", "Boxy cut", "Double-layered collar"],
    categorySlug: "t-shirts",
    price: 159_000,
    compareAtPrice: null,
    images: [img("photo-1517445312882-bc9910d016b7"), img("photo-1507003211169-0a1dd7228f2d")],
    colors: [BLACK, WHITE, CREAM],
    sizes: APPAREL,
    rating: 4.9,
    reviewCount: 147,
    isNew: false,
    isFeatured: true,
    tags: ["t-shirt", "heavyweight"],
  },
  {
    id: "p26",
    slug: "mock-neck-tee",
    skuBase: "TEE-007",
    name: "Mock Neck Tee",
    subtitle: "Mock neck",
    description: "A long-sleeve tee with a slightly raised neckline. A comfortable base layer for the cold season.",
    details: ["95% cotton, 5% elastane", "Mock neck collar", "Slim cut"],
    categorySlug: "t-shirts",
    price: 169_000,
    compareAtPrice: 199_000,
    images: [img("photo-1539109136881-3be0616acf4b"), img("photo-1515886657613-9f3515b0c78f")],
    colors: [BLACK, GREY],
    sizes: TOPS,
    rating: 4.5,
    reviewCount: 27,
    isNew: false,
    isFeatured: false,
    tags: ["t-shirt", "sale"],
  },
  {
    id: "p27",
    slug: "wool-overcoat",
    skuBase: "OUT-004",
    name: "Wool Overcoat",
    subtitle: "Wool coat",
    description:
      "A wool overcoat that falls just above the knee. Double-breasted, with wide lapels. Built for winter in the city.",
    details: ["80% wool, 20% polyamide", "Double-breasted", "Silk lining"],
    categorySlug: "outerwear",
    price: 899_000,
    compareAtPrice: null,
    images: [img("photo-1603252109303-2751441dd157"), img("photo-1536766820879-059fec98ec0a")],
    colors: [BLACK, BROWN, NAVY],
    sizes: APPAREL,
    rating: 4.9,
    reviewCount: 54,
    isNew: true,
    isFeatured: true,
    tags: ["coat", "wool", "winter"],
    soldOut: ["navy-XS", "navy-S"],
  },
  {
    id: "p28",
    slug: "denim-trucker-jacket",
    skuBase: "OUT-005",
    name: "Denim Trucker Jacket",
    subtitle: "13oz denim",
    description: "A classic trucker-style denim jacket. Unwashed denim that develops its own character over time.",
    details: ["13oz raw denim", "Copper buttons", "Two chest pockets"],
    categorySlug: "outerwear",
    price: 419_000,
    compareAtPrice: null,
    images: [img("photo-1527719327859-c6ce80353573"), img("photo-1489987707025-afc232f7ea0f")],
    colors: [NAVY, BLACK],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 69,
    isNew: false,
    isFeatured: false,
    tags: ["jacket", "denim"],
  },
  {
    id: "p29",
    slug: "quilted-liner-jacket",
    skuBase: "OUT-006",
    name: "Quilted Liner Jacket",
    subtitle: "Lightly quilted",
    description: "A thin quilted jacket. On its own in autumn, under a coat in winter.",
    details: ["Nylon shell", "Quilted fill", "Lightweight, 420 g"],
    categorySlug: "outerwear",
    price: 389_000,
    compareAtPrice: 459_000,
    images: [img("photo-1581655353564-df123a1eb820"), img("photo-1576566588028-4147f3842f27")],
    colors: [OLIVE, BLACK, CREAM],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 42,
    isNew: false,
    isFeatured: false,
    tags: ["jacket", "autumn", "sale"],
  },
  {
    id: "p30",
    slug: "down-parka",
    skuBase: "OUT-007",
    name: "Expedition Down Parka",
    subtitle: "Rated to -35°C",
    description:
      "A long parka for the coldest days. 800 fill power duck down and a fur-trimmed hood.",
    details: ["800 fill power duck down", "Water-repellent shell", "-35°C", "Detachable fur trim"],
    categorySlug: "outerwear",
    price: 1_290_000,
    compareAtPrice: null,
    images: [img("photo-1551488831-00ddcb6c6bd3"), img("photo-1603252109303-2751441dd157")],
    colors: [BLACK, OLIVE],
    sizes: APPAREL,
    rating: 5.0,
    reviewCount: 31,
    isNew: true,
    isFeatured: true,
    tags: ["parka", "winter", "warm"],
  },
  {
    id: "p31",
    slug: "cashmere-turtleneck",
    skuBase: "KNT-004",
    name: "Cashmere Turtleneck",
    subtitle: "Turtleneck",
    description: "A pure cashmere turtleneck. Thin yet warm, and soft against the skin.",
    details: ["100% Mongolian cashmere", "Turtleneck collar", "Hand wash"],
    categorySlug: "knitwear",
    price: 729_000,
    compareAtPrice: null,
    images: [img("photo-1620799140408-edc6dcb6d633"), img("photo-1503341504253-dff4815485f1")],
    colors: [BLACK, CREAM, GREY],
    sizes: TOPS,
    rating: 4.9,
    reviewCount: 76,
    isNew: true,
    isFeatured: true,
    tags: ["cashmere", "knitwear"],
  },
  {
    id: "p32",
    slug: "wool-cardigan",
    skuBase: "KNT-005",
    name: "Wool Cardigan",
    subtitle: "Button-up",
    description: "A button-up wool cardigan. Two pockets, relaxed cut. Made to wear over a tee or shirt.",
    details: ["100% merino wool", "Horn buttons", "Two pockets"],
    categorySlug: "knitwear",
    price: 489_000,
    compareAtPrice: null,
    images: [img("photo-1529720317453-c8da503f2051"), img("photo-1434389677669-e08b4cac3105")],
    colors: [GREY, BROWN, NAVY],
    sizes: TOPS,
    rating: 4.6,
    reviewCount: 39,
    isNew: false,
    isFeatured: false,
    tags: ["knitwear", "cardigan"],
  },
  {
    id: "p33",
    slug: "knit-polo",
    skuBase: "KNT-006",
    name: "Knit Polo",
    subtitle: "Knitted polo",
    description: "A short-sleeve knitted polo. A lightweight knit for summer evenings and spring days.",
    details: ["70% cotton, 30% linen", "Three buttons", "Lightweight knit"],
    categorySlug: "knitwear",
    price: 289_000,
    compareAtPrice: 339_000,
    images: [img("photo-1467043237213-65f2da53396f"), img("photo-1554568218-0f1715e72254")],
    colors: [CREAM, OLIVE, RUST],
    sizes: TOPS,
    rating: 4.4,
    reviewCount: 25,
    isNew: false,
    isFeatured: false,
    tags: ["knitwear", "polo", "sale"],
  },
  {
    id: "p34",
    slug: "cashmere-vest",
    skuBase: "KNT-007",
    name: "Cashmere Vest",
    subtitle: "Sleeveless",
    description: "A sleeveless cashmere vest. The lightest way to add a layer over a shirt.",
    details: ["100% Mongolian cashmere", "V-neck", "Fine ribbed trim"],
    categorySlug: "knitwear",
    price: 429_000,
    compareAtPrice: null,
    images: [img("photo-1503341504253-dff4815485f1"), img("photo-1507003211169-0a1dd7228f2d")],
    colors: [CREAM, BLACK, OLIVE],
    sizes: TOPS,
    rating: 4.7,
    reviewCount: 34,
    isNew: true,
    isFeatured: false,
    tags: ["cashmere", "vest"],
  },
  {
    id: "p35",
    slug: "pleated-trousers",
    skuBase: "PNT-004",
    name: "Pleated Trousers",
    subtitle: "Pleated front",
    description: "Wide trousers with front pleats. High-waisted, with a straight drape.",
    details: ["Wool-blend fabric", "Front pleats", "High waist"],
    categorySlug: "pants",
    price: 319_000,
    compareAtPrice: null,
    images: [img("photo-1574180045827-681f8a1a9622"), img("photo-1551232864-3f0890e580d9")],
    colors: [BLACK, GREY, BROWN],
    sizes: APPAREL,
    rating: 4.6,
    reviewCount: 47,
    isNew: true,
    isFeatured: true,
    tags: ["pants", "tailored"],
  },
  {
    id: "p36",
    slug: "straight-leg-jeans",
    skuBase: "PNT-005",
    name: "Straight Leg Jeans",
    subtitle: "Straight fit",
    description: "Classic straight-leg jeans. Not too slim, not too wide — the everyday pick.",
    details: ["12oz denim", "Straight leg", "Five pockets"],
    categorySlug: "pants",
    price: 289_000,
    compareAtPrice: null,
    images: [img("photo-1542272604-787c3835535d"), img("photo-1489987707025-afc232f7ea0f")],
    colors: [NAVY, BLACK, GREY],
    sizes: APPAREL,
    rating: 4.5,
    reviewCount: 92,
    isNew: false,
    isFeatured: false,
    tags: ["pants", "jeans"],
  },
  {
    id: "p37",
    slug: "nylon-track-pants",
    skuBase: "PNT-006",
    name: "Nylon Track Pants",
    subtitle: "Side stripe",
    description: "Lightweight nylon track pants. Stripe down the side, zippers at the ankle.",
    details: ["100% nylon", "Side stripe", "Ankle zippers"],
    categorySlug: "pants",
    price: 249_000,
    compareAtPrice: 289_000,
    images: [img("photo-1552902865-b72c031ac5ea"), img("photo-1574180045827-681f8a1a9622")],
    colors: [BLACK, NAVY],
    sizes: APPAREL,
    rating: 4.3,
    reviewCount: 36,
    isNew: false,
    isFeatured: false,
    tags: ["pants", "sport", "sale"],
  },
  {
    id: "p38",
    slug: "corduroy-pants",
    skuBase: "PNT-007",
    name: "Corduroy Pants",
    subtitle: "Wide-wale corduroy",
    description: "Wide-wale corduroy pants. Warm for autumn and winter, with texture all their own.",
    details: ["100% cotton corduroy", "8-wale cord", "Relaxed cut"],
    categorySlug: "pants",
    price: 299_000,
    compareAtPrice: null,
    images: [img("photo-1551232864-3f0890e580d9"), img("photo-1552902865-b72c031ac5ea")],
    colors: [BROWN, OLIVE, CREAM],
    sizes: APPAREL,
    rating: 4.7,
    reviewCount: 51,
    isNew: true,
    isFeatured: false,
    tags: ["pants", "corduroy"],
    soldOut: ["cream-XXL"],
  },
  {
    id: "p39",
    slug: "leather-belt",
    skuBase: "ACC-004",
    name: "Leather Belt",
    subtitle: "Full-grain leather",
    description: "A simple belt in Mongolian leather. Softens and deepens in color the more you wear it.",
    details: ["100% full-grain cowhide", "Brass buckle", "3.5 cm wide"],
    categorySlug: "accessories",
    price: 139_000,
    compareAtPrice: null,
    images: [img("photo-1556821840-3a63f95609a7"), img("photo-1564859228273-274232fdb516")],
    colors: [BROWN, BLACK],
    sizes: ONE_SIZE,
    rating: 4.8,
    reviewCount: 58,
    isNew: false,
    isFeatured: false,
    tags: ["belt", "leather"],
  },
  {
    id: "p40",
    slug: "wool-socks-3pack",
    skuBase: "ACC-005",
    name: "Wool Socks (3-Pack)",
    subtitle: "Three pairs",
    description: "Merino wool socks, three pairs to a pack. Wicks sweat and stays odor-free.",
    details: ["70% merino wool", "Reinforced heel", "Three pairs"],
    categorySlug: "accessories",
    price: 79_000,
    compareAtPrice: null,
    images: [img("photo-1576871337622-98d48d1cf531"), img("photo-1611312449408-fcece27cdbb7")],
    colors: [BLACK, GREY, CREAM],
    sizes: ONE_SIZE,
    rating: 4.6,
    reviewCount: 104,
    isNew: false,
    isFeatured: false,
    tags: ["socks", "wool"],
  },
  {
    id: "p41",
    slug: "crossbody-bag",
    skuBase: "ACC-006",
    name: "Crossbody Bag",
    subtitle: "Crossbody strap",
    description: "A water-repellent nylon crossbody bag. Sized for phone, wallet and keys.",
    details: ["Water-repellent nylon", "Adjustable strap", "22 × 15 × 6 cm"],
    categorySlug: "accessories",
    price: 169_000,
    compareAtPrice: null,
    images: [img("photo-1564859228273-274232fdb516"), img("photo-1578587018452-892bacefd3f2")],
    colors: [BLACK, OLIVE],
    sizes: ONE_SIZE,
    rating: 4.5,
    reviewCount: 46,
    isNew: true,
    isFeatured: true,
    tags: ["bag", "accessories"],
  },
  {
    id: "p42",
    slug: "knit-scarf",
    skuBase: "ACC-007",
    name: "Cashmere Scarf",
    subtitle: "Cashmere scarf",
    description: "A long cashmere scarf. Wraps neck and shoulders completely — priceless in the winter cold.",
    details: ["100% Mongolian cashmere", "180 × 30 cm", "Hand wash"],
    categorySlug: "accessories",
    price: 229_000,
    compareAtPrice: 279_000,
    images: [img("photo-1515886657613-9f3515b0c78f"), img("photo-1576871337622-98d48d1cf531")],
    colors: [CREAM, GREY, RUST, BLACK],
    sizes: ONE_SIZE,
    rating: 4.9,
    reviewCount: 83,
    isNew: false,
    isFeatured: true,
    tags: ["scarf", "cashmere", "sale"],
  },
];

export const products: Product[] = seeds.map(build);

// -------------------------------------------------------- lookup functions
// The bodies below will later be replaced with `fetch(API_URL + ...)`.

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "rating";

export interface ProductQuery {
  category?: string;
  colors?: string[];
  sizes?: SizeValue[];
  minPrice?: number;
  maxPrice?: number;
  sort?: SortKey;
  search?: string;
}

/** Virtual categories — no real categorySlug, filtered by attribute instead */
function matchesCategory(product: Product, slug: string): boolean {
  if (slug === "new-arrivals") return product.isNew;
  if (slug === "sale") return product.compareAtPrice !== null;
  if (slug === "all") return true;
  return product.categorySlug === slug;
}

export function getProducts(query: ProductQuery = {}): Product[] {
  let list = [...products];

  if (query.category) list = list.filter((p) => matchesCategory(p, query.category!));

  if (query.colors?.length) {
    list = list.filter((p) => p.colors.some((c) => query.colors!.includes(c.value)));
  }

  if (query.sizes?.length) {
    list = list.filter((p) => p.sizes.some((s) => query.sizes!.includes(s)));
  }

  if (query.minPrice !== undefined) list = list.filter((p) => p.price >= query.minPrice!);
  if (query.maxPrice !== undefined) list = list.filter((p) => p.price <= query.maxPrice!);

  if (query.search) {
    const q = query.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }

  switch (query.sort) {
    case "newest":
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
      break;
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }

  return list;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getCategories(): Category[] {
  return [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getFeaturedProducts(limit = 8): Product[] {
  return products.filter((p) => p.isFeatured).slice(0, limit);
}

export function getNewArrivals(limit = 8): Product[] {
  return products.filter((p) => p.isNew).slice(0, limit);
}

/** Other products from the same category — for the "You may also like" section on the product page */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .concat(products.filter((p) => p.id !== product.id && p.categorySlug !== product.categorySlug))
    .slice(0, limit);
}

export function findVariant(
  product: Product,
  color: string,
  size: SizeValue,
): Variant | undefined {
  return product.variants.find((v) => v.color === color && v.size === size);
}

/** Every color available, for the filter panel */
export function getAllColors(): ColorOption[] {
  const map = new Map<string, ColorOption>();
  products.forEach((p) => p.colors.forEach((c) => map.set(c.value, c)));
  return [...map.values()];
}

/** Every size available, for the filter panel */
export function getAllSizes(): SizeValue[] {
  const order: SizeValue[] = ["XS", "S", "M", "L", "XL", "XXL", "ONE"];
  const set = new Set<SizeValue>();
  products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
  return order.filter((s) => set.has(s));
}
