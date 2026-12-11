/**
 * Сайтын цэсний бүтэц — толгой (mega menu), гар утасны цэс, хөл хоёулаа эндээс уншина.
 *
 * Зөвхөн БОДИТ маршрут руу холбоно. Brandbook-д байгаа ч каталогт өгөгдөлгүй
 * хэсгүүд (Women, FW26 · 01–03 цуглуулга) бодит бараа ирэх хүртэл цэсэнд орохгүй —
 * хоосон хуудас руу хөтлөх нь худал амлалт.
 */

export interface MenuLink {
  href: string;
  label: string;
  /** Холбоосны ард гарах жижиг улаан шошго */
  tag?: string;
}

export interface MenuColumn {
  title: string;
  links: MenuLink[];
}

export interface MenuGroup {
  id: string;
  label: string;
  columns: MenuColumn[];
  /** Цэсний баруун талд гарах ангиллын slug-ууд (зурагтай хавтан) */
  promoSlugs: string[];
}

export const MENU: MenuGroup[] = [
  {
    id: "clothing",
    label: "Clothing",
    columns: [
      {
        title: "Clothing",
        links: [
          { href: "/collections/outerwear", label: "Outerwear" },
          { href: "/collections/hoodies", label: "Hoodies & Sweatshirts" },
          { href: "/collections/knitwear", label: "Knitwear" },
          { href: "/collections/t-shirts", label: "T-Shirts" },
          { href: "/collections/pants", label: "Pants & Jeans" },
        ],
      },
      {
        title: "Featured",
        links: [
          { href: "/collections/new-arrivals", label: "New Arrivals" },
          { href: "/collections", label: "All Products" },
          { href: "/collections/sale", label: "Sale", tag: "Sale" },
        ],
      },
    ],
    promoSlugs: ["new-arrivals", "outerwear"],
  },
  {
    id: "accessories",
    label: "Accessories",
    columns: [
      {
        title: "Accessories",
        links: [
          { href: "/collections/accessories", label: "All Accessories" },
          { href: "/collections", label: "All Products" },
        ],
      },
    ],
    promoSlugs: ["accessories", "knitwear"],
  },
  {
    id: "collections",
    label: "Collections",
    columns: [
      {
        title: "Collections",
        links: [
          { href: "/collections", label: "All Collections" },
          { href: "/collections/new-arrivals", label: "New Arrivals" },
          { href: "/collections/sale", label: "Sale", tag: "Sale" },
        ],
      },
    ],
    promoSlugs: ["new-arrivals", "sale"],
  },
  {
    id: "world",
    label: "REDLINE World",
    columns: [
      {
        title: "REDLINE World",
        links: [
          { href: "/#members", label: "REDLINE Members" },
          { href: "/#community", label: "Community" },
          { href: "/stores", label: "Stores" },
          { href: "/about", label: "About Us" },
        ],
      },
    ],
    promoSlugs: ["hoodies", "t-shirts"],
  },
  {
    id: "help",
    label: "Help",
    columns: [
      {
        title: "Help",
        links: [
          { href: "/shipping-returns", label: "Shipping & Returns" },
          { href: "/tracking", label: "Track Order" },
          { href: "/faq", label: "FAQ" },
          { href: "/contact", label: "Contact" },
        ],
      },
    ],
    promoSlugs: [],
  },
];

/** Толгойн дээд талын түргэн холбоос */
export const TOP_LINKS: MenuLink[] = [
  { href: "/collections/new-arrivals", label: "New Arrivals" },
  { href: "/collections/knitwear", label: "Knitwear" },
  { href: "/collections/outerwear", label: "Outerwear" },
  { href: "/collections/sale", label: "Sale", tag: "Sale" },
];

/** Хөлийн багана */
export const FOOTER_COLUMNS: MenuColumn[] = [
  {
    title: "Brand",
    links: [
      { href: "/#members", label: "REDLINE Members" },
      { href: "/#community", label: "Community" },
      { href: "/about", label: "About Us" },
      { href: "/stores", label: "Stores" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/shipping-returns", label: "Shipping & Returns" },
      { href: "/tracking", label: "Track Order" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/shipping-returns", label: "Terms of Service" },
      { href: "/shipping-returns", label: "Privacy Policy" },
      { href: "/faq", label: "Legal Notice" },
    ],
  },
];
