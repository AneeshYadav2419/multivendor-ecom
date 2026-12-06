import { Suspense } from "react";
import { ProductsCatalog } from "@/features/products/components/products-catalog";
import { ProductGridSkeleton } from "@/features/products/components/product-card-skeleton";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={8} />
        </main>
      }
    >
      <ProductsCatalog />
    </Suspense>
  );
}
