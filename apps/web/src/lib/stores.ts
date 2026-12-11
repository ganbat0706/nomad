import type { Store } from "@/components/content/store-card";

/**
 * Дэлгүүрийн жагсаалт — нүүр хуудас болон /stores хоёулаа эндээс уншина.
 * Тестийн өгөгдөл: каталогтой адил, бодит мэдээлэл ирэхэд энэ файлыг л солино.
 */
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const weekdays = { days: "Mon – Fri", time: "10:00 – 20:00" };
const weekend = { days: "Sat – Sun", time: "11:00 – 19:00" };

export const stores: Store[] = [
  {
    id: "ub-university",
    name: "REDLINE University",
    city: "Ulaanbaatar · Sukhbaatar District",
    address: "University Street 3, in front of NUM Building 2, 1st floor",
    phone: "+976 7000 1234",
    image: img("photo-1441986300917-64674bd600d8"),
    hours: [weekdays, weekend],
    notes: [
      "Our first and largest store — the full collection is here.",
      "Online orders can be picked up here from 10:00.",
      "Parking: paid lot on Baga Toiruu, 100 m away.",
    ],
  },
  {
    id: "ub-zaisan",
    name: "REDLINE Zaisan",
    city: "Ulaanbaatar · Khan-Uul District",
    address: "Zaisan, Khan-Uul District 11th Khoroo, Zaisan Hill Complex, 2nd floor",
    phone: "+976 7000 1235",
    image: img("photo-1483985988355-763728e1935b"),
    hours: [weekdays, { days: "Sat – Sun", time: "11:00 – 21:00" }],
    notes: [
      "Full range of knitwear and outerwear.",
      "Returns and exchanges can be handled in store.",
      "Free parking in the complex for 2 hours.",
    ],
  },
  {
    id: "darkhan",
    name: "REDLINE Darkhan",
    city: "Darkhan-Uul Province",
    address: "Darkhan, 7th Bag, Khuvisgalchdyn Street, Orgil Shopping Center, 1st floor",
    phone: "+976 7037 1236",
    image: img("photo-1467043237213-65f2da53396f"),
    hours: [{ days: "Mon – Fri", time: "10:00 – 19:00" }, { days: "Sat – Sun", time: "11:00 – 18:00" }],
    notes: [
      "Our first store outside the capital, open since autumn 2025.",
      "Curated selection — online orders can be picked up here (2–3 days).",
      "Free parking at the shopping center.",
    ],
  },
];