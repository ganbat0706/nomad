import type { AccordionItem } from "@/components/content/accordion";

export interface FaqCategory {
  id: string;
  title: string;
  items: AccordionItem[];
}

/** Түгээмэл асуултууд — ангилал бүрээр. Хариултууд Монголын нөхцөлд тохирсон. */
export const faqCategories: FaqCategory[] = [
  {
    id: "orders",
    title: "Orders",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Pick your colour and size on the product page and add it to your bag. From the bag, hit \"Checkout\", enter your delivery address and choose how you want to pay. No account needed — a phone number and email is enough.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "Yes, as long as the order hasn't moved to \"Preparing\" — usually within 2 hours of placing it. Call or email us and we'll sort it. Once it has shipped, it goes through the normal returns process instead.",
      },
      {
        question: "I haven't received my order confirmation email.",
        answer:
          "Check your spam or junk folder first. If nothing shows up within 15 minutes, the email address may have a typo — give us a call and we'll fix it and resend the confirmation.",
      },
      {
        question: "Do you offer gift wrapping?",
        answer:
          "We do. Write \"gift\" in the order notes and we'll ship it in branded packaging with no price slip inside. No extra charge.",
      },
      {
        question: "Will sold-out items come back?",
        answer:
          "Core pieces (hoodies, tees, pants) are restocked every season. Limited drops and sale items are not. Hit \"Notify me\" on the product page and we'll email you the moment it's back.",
      },
    ],
  },
  {
    id: "shipping",
    title: "Shipping",
    items: [
      {
        question: "How long does delivery take?",
        answer:
          "Ulaanbaatar: 1–2 business days. Province centers: 3–5 business days. Soums and rural areas: 5–7 business days. Orders placed before 14:00 are packed the same day.",
      },
      {
        question: "How much is shipping?",
        answer:
          "8,000₮ within Ulaanbaatar and 15,000₮ to the countryside. Orders over 250,000₮ ship free within Ulaanbaatar and get 50% off countryside shipping.",
      },
      {
        question: "Can I pick up my order in store?",
        answer:
          "Yes, and it's free. Choose \"Store pickup\" at checkout and pick the University, Zaisan or Darkhan store. We'll text you when it's ready — please collect it within 7 days.",
      },
      {
        question: "Which carrier do you use for countryside deliveries?",
        answer:
          "We ship to province centers with Mongol Post or Achlal Transport. Once dispatched, you'll get the tracking number by text so you can follow it in the carrier's system.",
      },
      {
        question: "When will the courier call me?",
        answer:
          "In Ulaanbaatar the courier calls before 10:00 on the delivery day to agree on a time. If you don't pick up, we try again the next day; after two failed attempts the order is returned to our warehouse.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns",
    items: [
      {
        question: "How long do I have to return something?",
        answer:
          "14 days from the day you receive it. Items must be unworn, unwashed, with tags attached and in their original packaging.",
      },
      {
        question: "Who pays for return shipping?",
        answer:
          "If the item is faulty or we sent the wrong thing, we cover it. If it's a sizing issue or a change of mind, the return shipping cost is deducted from your refund. Bringing it to a store is free.",
      },
      {
        question: "When will I get my refund?",
        answer:
          "Within 3 business days of us receiving and checking the item. QPay payments go back to the account you paid from; bank transfers go to the account you specify. Transfers between banks can add 1–2 days.",
      },
      {
        question: "Can I return sale items?",
        answer:
          "Sale items can be exchanged or returned for store credit, but not refunded in cash. Items marked \"Final sale\" cannot be returned.",
      },
      {
        question: "Can I return underwear or socks?",
        answer:
          "For hygiene reasons, socks and underwear cannot be returned once the packaging has been opened. This doesn't apply if the item arrived faulty.",
      },
    ],
  },
  {
    id: "payment",
    title: "Payment",
    items: [
      {
        question: "What payment methods do you accept?",
        answer:
          "QPay (any banking app), bank transfer (Khan Bank, Golomt, TDB, State Bank), online card payment, and cash or card on delivery within Ulaanbaatar.",
      },
      {
        question: "When is my order confirmed if I pay by bank transfer?",
        answer:
          "Put your order number in the transfer description. During business hours we confirm within 1 hour; evening transfers are confirmed the next morning. If payment hasn't arrived within 24 hours, the order is cancelled automatically.",
      },
      {
        question: "Do you offer installments or buy-now-pay-later?",
        answer:
          "Not yet. We're working on integrating Storepay and Pocket in 2027.",
      },
      {
        question: "Will I get a VAT receipt (ebarimt)?",
        answer:
          "Yes. As soon as your payment is confirmed, the ebarimt QR code is emailed to you. For a company receipt, add your registration number in the order notes.",
      },
    ],
  },
  {
    id: "products",
    title: "Products",
    items: [
      {
        question: "How do I pick the right size?",
        answer:
          "Every product page has a size chart measured in centimetres. Our hoodies and tees are cut oversized, so your usual size will fit as intended. If you prefer a slimmer fit, go one size down.",
      },
      {
        question: "Will the clothes shrink in the wash?",
        answer:
          "Our cotton pieces are pre-washed, so they shrink no more than 1–2% at 30°C. We recommend skipping the dryer. Cashmere should be hand washed or dry cleaned.",
      },
      {
        question: "Where are your products made?",
        answer:
          "Over 80% of our cotton and knitwear is sewn in Ulaanbaatar. Technical pieces like jackets are made by a partner factory in China — the origin is listed on every product page.",
      },
      {
        question: "Is the cashmere genuine?",
        answer:
          "100% Mongolian cashmere, sourced from herders in Umnugovi. Every piece carries a fibre composition label, and we can email you a copy of the lab test on request.",
      },
      {
        question: "Do you sell wholesale?",
        answer:
          "We're open to working with stores and brands. Use the contact form with the \"Wholesale & collaborations\" subject — orders of 20+ pieces get special pricing.",
      },
    ],
  },
];
