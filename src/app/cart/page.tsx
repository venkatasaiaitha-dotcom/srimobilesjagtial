import React, { Suspense } from "react";
import { getAllProducts } from "@/lib/catalog";
import { CartPageClient } from "@/components/store/CartPageClient";

async function CartContent() {
  const products = await getAllProducts(false);
  return <CartPageClient products={products} />;
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500">
          Loading reservation bag...
        </div>
      }
    >
      <CartContent />
    </Suspense>
  );
}
