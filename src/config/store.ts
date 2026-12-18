const storePhoneDisplay =
  process.env.NEXT_PUBLIC_STORE_PHONE_DISPLAY?.trim() || "+91 00000 00000";
const storeWhatsappDigits = (
  process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim() || "910000000000"
).replace(/\D/g, "");
const storeWhatsappChannel =
  process.env.NEXT_PUBLIC_STORE_WHATSAPP_CHANNEL?.trim() ||
  "https://whatsapp.com";
const storeEmail =
  process.env.NEXT_PUBLIC_STORE_EMAIL?.trim() || "contact@yourstore.example";
const storeAddress1 =
  process.env.NEXT_PUBLIC_STORE_ADDRESS_1?.trim() || "Main Road Showroom";
const storeAddress2 =
  process.env.NEXT_PUBLIC_STORE_ADDRESS_2?.trim() || "Jagtial, Telangana 505327";
const storeLandmark =
  process.env.NEXT_PUBLIC_STORE_LANDMARK?.trim() || "Main Road, Jagtial";
const storeMapsUrl =
  process.env.NEXT_PUBLIC_STORE_MAPS_URL?.trim() ||
  "https://maps.google.com/?q=Jagtial+Telangana";
const storeInstagram =
  process.env.NEXT_PUBLIC_STORE_INSTAGRAM_URL?.trim() ||
  "https://www.instagram.com/";
const storeInstagramHandle =
  process.env.NEXT_PUBLIC_STORE_INSTAGRAM_HANDLE?.trim() || "@srimobilesjgl";

export const STORE_CONFIG = {
  name: "Sri Mobiles",
  fullName: "Sri Mobiles Jagtial",
  tagline: "Jagtial's Trusted Multi-Brand Mobiles, Laptops, TVs & Accessories Showroom",
  shortDescription:
    "All brand new Indian Seal Pack smartphones, certified used phones (EMI available), MacBooks, laptops, Android Smart TVs, and genuine accessories in Jagtial.",
  establishedYear: 2016,
  location: {
    city: "Jagtial",
    state: "Telangana",
    pinCode: "505327",
    addressLine1: storeAddress1,
    addressLine2: storeAddress2,
    landmark: storeLandmark,
    mapsUrl: storeMapsUrl,
    hours: "Mon – Sun: 10:00 AM – 9:30 PM",
  },
  contact: {
    phoneDisplay: storePhoneDisplay,
    phoneHref: `tel:+${storeWhatsappDigits}`,
    whatsappNumber: storeWhatsappDigits,
    whatsappChannelUrl: storeWhatsappChannel,
    email: storeEmail,
    ownerName: "Sri Mobiles Jagtial",
  },
  social: {
    instagram: storeInstagram,
    instagramHandle: storeInstagramHandle,
    facebook: storeInstagram,
    youtube: storeWhatsappChannel,
  },
  emiPartners: [
    "Bajaj Finserv",
    "IDFC FIRST Bank",
    "TVS Credit",
    "HDB Financial Services",
    "Pine Labs",
  ],
  demoPromoCodes: [
    {
      code: "SRI500",
      discountFlat: 500,
      minOrder: 15000,
      label: "Sample Store Discount: ₹500 off on orders ₹15,000+",
    },
    {
      code: "JAGTIAL1000",
      discountFlat: 1000,
      minOrder: 40000,
      label: "Sample Flagship Perk: ₹1,000 off on orders ₹40,000+",
    },
  ],
  sampleOffersNotice:
    "Finance/EMI (₹0 Down Payment), exchange values, and special offers are subject to in-store eligibility & verification at Sri Mobiles Jagtial.",
} as const;

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${STORE_CONFIG.contact.whatsappNumber}?text=${encoded}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(original: number, discounted: number): number {
  if (original <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
}
