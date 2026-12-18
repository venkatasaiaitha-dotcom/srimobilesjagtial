export const STORE_CONFIG = {
  name: "Sri Mobiles",
  fullName: "Sri Mobiles Jagtial",
  tagline: "Jagtial's Trusted Multi-Brand Mobiles, Laptops, TVs & Accessories Showroom",
  shortDescription:
    "All brand new Indian Seal Pack smartphones, certified used phones (EMI available), MacBooks, laptops, Android Smart TVs, and genuine accessories at Yawar Road, Jagtial.",
  establishedYear: 2016,
  location: {
    city: "Jagtial",
    state: "Telangana",
    pinCode: "505327",
    addressLine1: "Yawar Road, Near Noor Masjid, Beside Balaji Medical",
    addressLine2: "Jagtial, Telangana 505327",
    landmark: "Opposite Durga Theatre Galli, Main Road, Jagtial",
    mapsUrl: "https://maps.app.goo.gl/Ho5QcujCvsU65QWw5?g_st=ac",
    hours: "Mon – Sun: 10:00 AM – 9:30 PM",
  },
  contact: {
    phoneDisplay: "+91 83400 08000",
    phoneHref: "tel:+918340008000",
    whatsappNumber: "918340008000",
    whatsappChannelUrl: "https://whatsapp.com/channel/0029VbDcqG5HVvTgYoDqJ81q",
    email: "contact@srimobilesjagtial.in",
    ownerName: "Sri Mobiles Jagtial",
  },
  social: {
    instagram: "https://www.instagram.com/srimobilesjgl/",
    instagramHandle: "@srimobilesjgl",
    facebook: "https://www.instagram.com/srimobilesjgl/",
    youtube: "https://whatsapp.com/channel/0029VbDcqG5HVvTgYoDqJ81q",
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
    "Finance/EMI (₹0 Down Payment), exchange values, and special offers are subject to in-store eligibility & verification at Sri Mobiles, Yawar Road, Jagtial.",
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
