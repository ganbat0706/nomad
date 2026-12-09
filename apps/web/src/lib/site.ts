/**
 * Brand settings. To change a name or value, edit this single file.
 * Ready to be pulled from the backend API later — the shape matches the settings table.
 */
export const site = {
  name: "NOMAD",
  fullName: "NOMAD PROJECT",
  tagline: "From Ulaanbaatar to the world",
  description:
    "NOMAD PROJECT — a streetwear brand founded in Ulaanbaatar in 2024. We bring the nomadic spirit into modern form.",
  email: "sain@nomadproject.mn",
  phone: "+976 7000 1234",
  address: "Sukhbaatar District, 1st Khoroo, Ikh Toiruu 15, Ulaanbaatar",
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
  },
  freeShippingAbove: 250_000,
  currency: "MNT",
} as const;
