"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useProduct } from "@/features/products/hooks/use-product";
import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { ProductDetailSkeleton } from "@/features/products/components/product-detail-skeleton";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { ErrorState } from "@/components/ui/error-state";
import { Button } from "@/components/ui/button";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const { data, isLoading, isError, error, refetch } = useProduct(productId);

  const product = data?.data;

  useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} | AuraMarket`;
    }
  }, [product?.name]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !product) {
    const message = getApiErrorMessage(
      error,
      "This product may have been removed or is no longer available."
    );
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-16">
        <ErrorState
          title="Product unavailable"
          message={message}
          onRetry={() => refetch()}
          action={
            <Button asChild variant="outline" className="border-slate-700 text-white">
              <Link href="/products">Back to shop</Link>
            </Button>
          }
          className="w-full"
        />
      </main>
    );
  }

  return <ProductDetailView product={product} />;
}
