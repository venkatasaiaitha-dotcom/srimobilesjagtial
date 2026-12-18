import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug } from "@/lib/catalog";
import { ProductDetailsClient } from "@/components/product/ProductDetailsClient";

export async function generateStaticParams() {
  const products = await getAllProducts(false);
  return products.map((product) => ({ slug: product.slug }));
}

async function ProductContent({ slug }: { slug: string }) {
  const [products, product] = await Promise.all([
    getAllProducts(false),
    getProductBySlug(slug, false),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const sameBrandA = a.brand === product.brand ? 1 : 0;
      const sameBrandB = b.brand === product.brand ? 1 : 0;
      return sameBrandB - sameBrandA;
    })
    .slice(0, 4);

  return (
    <ProductDetailsClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500">
          Loading product details...
        </div>
      }
    >
      <ProductContent slug={slug} />
    </Suspense>
  );
}
