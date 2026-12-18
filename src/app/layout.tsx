import type { Metadata } from "next";
import React, { Suspense } from "react";
import { Plus_Jakarta_Sans, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { STORE_CONFIG } from "@/config/store";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { WishlistDrawer } from "@/components/store/WishlistDrawer";
import { SearchModal } from "@/components/store/SearchModal";
import { FloatingWhatsApp } from "@/components/store/FloatingWhatsApp";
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

export const metadata: Metadata = {
  title: `${STORE_CONFIG.fullName} | Flagship 5G Smartphones & Gadgets`,
  description: STORE_CONFIG.shortDescription,
};

async function LiveDrawers() {
  const products = await getAllProducts(true);
  return (
    <>
      <CartDrawer products={products} />
      <WishlistDrawer products={products} />
      <SearchModal products={products} />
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
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <LiveDrawers />
          </Suspense>
          <FloatingWhatsApp />
          <ToastContainer />
        </StoreProvider>
      </body>
    </html>
  );
}
