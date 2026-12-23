import type { Metadata } from "next";
import React, { Suspense } from "react";
import { Plus_Jakarta_Sans, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { STORE_CONFIG } from "@/config/store";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { CartDrawer } from "@/components/store/CartDrawer";
import { WishlistDrawer } from "@/components/store/WishlistDrawer";
import { SearchModal } from "@/components/store/SearchModal";
import { CompareBar } from "@/components/store/CompareBar";
import { FloatingWhatsApp } from "@/components/store/FloatingWhatsApp";
import { SmartAdvisorWidget } from "@/components/store/SmartAdvisorWidget";
import { ToastContainer } from "@/components/store/ToastContainer";
import { getAllProducts } from "@/lib/catalog";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://srimobilesjagtial.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${STORE_CONFIG.fullName} | Flagship 5G Smartphones & Gadgets`,
    template: `%s | ${STORE_CONFIG.fullName}`,
  },
  description: STORE_CONFIG.shortDescription,
  keywords: [
    "Sri Mobiles Jagtial",
    "Mobile Shop Jagtial",
    "Yawar Road Mobile Showroom",
    "iPhone 17 Jagtial",
    "5G Smartphones Jagtial",
    "Second Hand iPhones Jagtial",
    "Zero Down Payment Mobile EMI Jagtial",
    "Laptops Smart TV Jagtial",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: STORE_CONFIG.fullName,
    title: `${STORE_CONFIG.fullName} | Flagship 5G Smartphones & Gadgets`,
    description: STORE_CONFIG.shortDescription,
    images: [
      {
        url: "/images/store-exterior.jpg",
        width: 1200,
        height: 630,
        alt: "Sri Mobiles Jagtial Showroom on Yawar Road",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${STORE_CONFIG.fullName} | Flagship 5G Smartphones & Gadgets`,
    description: STORE_CONFIG.shortDescription,
    images: ["/images/store-exterior.jpg"],
  },
};

const LOCAL_BUSINESS_JSONLD = {
  "@context": "https://schema.org",
  "@type": "MobilePhoneStore",
  name: STORE_CONFIG.fullName,
  description: STORE_CONFIG.shortDescription,
  url: SITE_URL,
  telephone: STORE_CONFIG.contact.phoneDisplay,
  email: STORE_CONFIG.contact.email,
  foundingDate: String(STORE_CONFIG.establishedYear),
  image: `${SITE_URL}/images/store-exterior.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: STORE_CONFIG.location.addressLine1,
    addressLocality: STORE_CONFIG.location.city,
    addressRegion: STORE_CONFIG.location.state,
    postalCode: STORE_CONFIG.location.pinCode,
    addressCountry: "IN",
  },
  openingHours: "Mo-Su 10:00-21:30",
  sameAs: [STORE_CONFIG.social.instagram],
};

async function LiveDrawers() {
  const products = await getAllProducts(false);
  return (
    <>
      <CartDrawer products={products} />
      <WishlistDrawer products={products} />
      <SearchModal products={products} />
      <CompareBar products={products} />
      <SmartAdvisorWidget products={products} />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F9FAFB] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(LOCAL_BUSINESS_JSONLD).replace(/</g, "\\u003c"),
          }}
        />
        <StoreProvider>
          <Navbar />
          <main className="flex-1 pb-20 lg:pb-0">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <LiveDrawers />
          </Suspense>
          <FloatingWhatsApp />
          <MobileBottomBar />
          <ToastContainer />
        </StoreProvider>
      </body>
    </html>
  );
}
