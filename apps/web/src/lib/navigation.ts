/**
 * Сайтын цэсний бүтэц — толгой (mega menu), гар утасны цэс, хөл бүгд эндээс уншина.
 *
 * Зөвхөн БОДИТ маршрут руу холбоно. Mockup дээр байгаа ч каталогт өгөгдөлгүй
 * холбоосыг хамгийн ойрын бодит хуудас руу чиглүүлнэ — хоосон хуудас руу
 * хөтлөх нь худал амлалт.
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
  /** Цэсний нэрийг брэндийн улаанаар — зөвхөн Sale */
  accent?: boolean;
  columns: MenuColumn[];
  /** Цэсний баруун талд гарах ангиллын slug-ууд (зурагтай хавтан) */
  promoSlugs: string[];
}

export const MENU: MenuGroup[] = [
  {
    id: "new",
    label: "New Arrivals",
    columns: [
      {
        title: "New Arrivals",
        links: [
          { href: "/collections/new-arrivals", label: "View all" },
          { href: "/collections/hoodies", label: "Hoodies & Sweatshirts" },
          { href: "/collections/knitwear", label: "Knitwear" },
          { href: "/collections/outerwear", label: "Outerwear" },
          { href: "/collections/accessories", label: "Accessories" },
        ],
      },
      {
        title: "Featured",
        links: [
          { href: "/collections/new-arrivals", label: "FW26 · Cross the line." },
          { href: "/collections/outerwear", label: "Built for the cold." },
          { href: "/collections", label: "All products" },
        ],
      },
    ],
    promoSlugs: ["new-arrivals", "outerwear"],
  },
  {
    id: "clothing",
    label: "Clothing",
    columns: [
      {
        title: "Clothing",
        links: [
          { href: "/collections/outerwear", label: "Outerwear" },
          { href: "/collections/knitwear", label: "Knitwear" },
          { href: "/collections/hoodies", label: "Hoodies & Sweatshirts" },
          { href: "/collections/t-shirts", label: "T-Shirts" },
          { href: "/collections/pants", label: "Pants" },
        ],
      },
      {
        title: "Featured",
        links: [
          { href: "/collections/new-arrivals", label: "New Arrivals" },
          { href: "/collections/knitwear", label: "100% Mongolian cashmere" },
          { href: "/collections/outerwear", label: "Rated to −35°C" },
        ],
      },
    ],
    promoSlugs: ["knitwear", "hoodies"],
  },
  {
    id: "acc",
    label: "Accessories",
    columns: [
      {
        title: "Accessories",
        links: [
          { href: "/collections/accessories", label: "View all" },
          { href: "/collections/accessories", label: "Bags" },
          { href: "/collections/accessories", label: "Headwear" },
          { href: "/collections/accessories", label: "Scarves" },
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
          { href: "/collections", label: "All collections" },
          { href: "/collections/new-arrivals", label: "FW26 · Cross the line." },
          { href: "/collections/outerwear", label: "Built for the cold." },
        ],
      },
    ],
    promoSlugs: ["new-arrivals", "outerwear"],
  },
  {
    id: "world",
    label: "World",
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
  {
    id: "sale",
    label: "Sale",
    accent: true,
    columns: [
      {
        title: "Sale",
        links: [
          { href: "/collections/sale", label: "View all" },
          { href: "/collections/knitwear", label: "Knitwear" },
          { href: "/collections/outerwear", label: "Outerwear" },
        ],
      },
    ],
    promoSlugs: ["sale"],
  },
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
