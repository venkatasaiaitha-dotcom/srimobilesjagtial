import React, { Suspense } from "react";
import { getActiveOfferBanners, getAllProducts } from "@/lib/catalog";
import { HomeClient } from "@/components/home/HomeClient";

async function HomeContent() {
  const [products, offerBanners] = await Promise.all([
    getAllProducts(false),
    getActiveOfferBanners(false),
  ]);
  return <HomeClient products={products} offerBanners={offerBanners} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-sm text-slate-500">
          Loading Sri Mobiles Jagtial...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
