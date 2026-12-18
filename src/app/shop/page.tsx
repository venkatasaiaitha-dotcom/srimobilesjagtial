import React, { Suspense } from "react";
import { getAllProducts } from "@/lib/catalog";
import { ShopCatalogueClient } from "@/components/shop/ShopCatalogueClient";

async function ShopContent() {
  const products = await getAllProducts(false);
  return <ShopCatalogueClient products={products} />;
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500">
          Loading Sri Mobiles catalogue...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
