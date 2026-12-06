"use client";

import { PackageSearch } from "lucide-react";
import { useProducts } from "../hooks/use-products";
import { ProductCard } from "./product-card";
import { ProductGridSkeleton } from "./product-card-skeleton";
import { ProductQueryParams } from "../types";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Button } from "@/components/ui/button";

interface ProductGridProps {
  params?: ProductQueryParams;
  inStockOnly?: boolean;
  onPageChange?: (page: number) => void;
  onClearFilters?: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  params,
  inStockOnly = false,
  onPageChange,
  onClearFilters,
}) => {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useProducts(params);

  if (isLoading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (isError) {
    const message = getApiErrorMessage(error, "Failed to load products.");
    return <ErrorState message={message} onRetry={() => refetch()} />;
  }

  const rawProducts = data?.data ?? [];
  const products = inStockOnly
    ? rawProducts.filter((p) => p.stock > 0)
    : rawProducts;
  const pagination = data?.pagination;

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<PackageSearch className="h-7 w-7" aria-hidden="true" />}
        title="No matching products"
        description={
          inStockOnly && rawProducts.length > 0
            ? "Products on this page are currently out of stock. Try turning off the In-Stock filter or browsing another page."
            : "No products match your current search or filter criteria."
        }
        action={
          onClearFilters && (
            <Button
              variant="outline"
              onClick={onClearFilters}
              className="rounded-full border-slate-700 bg-slate-900/70 text-white hover:bg-slate-800"
            >
              Reset all filters
            </Button>
          )
        }
      />
    );
  }

  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const total = pagination?.total ?? products.length;

  return (
    <div className="space-y-8">
      {/* Results summary */}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <p>
          Showing{" "}
          <span className="font-semibold text-white">{products.length}</span>{" "}
          {inStockOnly ? "in-stock " : ""}
          of <span className="font-semibold text-white">{total}</span> products
        </p>
        {isFetching && !isLoading && (
          <span className="text-xs font-medium uppercase tracking-wider text-indigo-400">
            Updating…
          </span>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>

      {/* Pagination */}
      {onPageChange && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};
