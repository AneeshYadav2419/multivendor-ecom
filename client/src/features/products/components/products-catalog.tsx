"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  X,
  Search,
  Check,
} from "lucide-react";

import { ProductGrid } from "./product-grid";
import { ProductFilters } from "./product-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCategories } from "@/lib/api/categories";
import { ProductQueryParams } from "../types";

const SORT_OPTIONS: { label: string; value: NonNullable<ProductQueryParams["sortBy"]> }[] = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

export const ProductsCatalog: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });
  const categories = useMemo(() => categoriesData?.data ?? [], [categoriesData?.data]);

  // Derive filters directly from URL searchParams for single source of truth
  const filters: ProductQueryParams = useMemo(() => {
    const pageRaw = Number(searchParams.get("page") || "1");
    const minRaw = searchParams.get("minPrice");
    const maxRaw = searchParams.get("maxPrice");
    const sortRaw = searchParams.get("sortBy");

    const sortBy: NonNullable<ProductQueryParams["sortBy"]> =
      sortRaw === "oldest" || sortRaw === "price_asc" || sortRaw === "price_desc"
        ? sortRaw
        : "newest";

    return {
      page: Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
      limit: 12,
      search: searchParams.get("search") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      minPrice:
        minRaw !== null && minRaw !== "" && Number.isFinite(Number(minRaw))
          ? Number(minRaw)
          : undefined,
      maxPrice:
        maxRaw !== null && maxRaw !== "" && Number.isFinite(Number(maxRaw))
          ? Number(maxRaw)
          : undefined,
      sortBy,
    };
  }, [searchParams]);

  const updateUrlFilters = useCallback(
    (updated: ProductQueryParams) => {
      const next = new URLSearchParams();
      if (updated.search) next.set("search", updated.search);
      if (updated.categoryId) next.set("categoryId", updated.categoryId);
      if (updated.minPrice !== undefined) next.set("minPrice", String(updated.minPrice));
      if (updated.maxPrice !== undefined) next.set("maxPrice", String(updated.maxPrice));
      if (updated.sortBy && updated.sortBy !== "newest") {
        next.set("sortBy", updated.sortBy);
      }
      if (updated.page && updated.page > 1) {
        next.set("page", String(updated.page));
      }
      const query = next.toString();
      router.replace(query ? `/products?${query}` : "/products", { scroll: false });
    },
    [router]
  );

  const handleClearAll = useCallback(() => {
    setInStockOnly(false);
    router.replace("/products", { scroll: false });
  }, [router]);

  const clearFilter = (key: keyof ProductQueryParams) => {
    updateUrlFilters({ ...filters, [key]: undefined, page: 1 });
  };

  const activeCategoryName = categories.find(
    (c) => c.id === filters.categoryId
  )?.name;

  const activeFilterCount = [
    filters.search,
    filters.categoryId,
    filters.minPrice,
    filters.maxPrice,
    inStockOnly ? "inStock" : undefined,
    filters.sortBy && filters.sortBy !== "newest" ? filters.sortBy : undefined,
  ].filter(Boolean).length;

  const chips: { key: keyof ProductQueryParams; label: string }[] = [
    ...(filters.search
      ? [{ key: "search" as const, label: `Search: "${filters.search}"` }]
      : []),
    ...(filters.categoryId
      ? [{ key: "categoryId" as const, label: activeCategoryName ?? "Category" }]
      : []),
    ...(filters.minPrice !== undefined
      ? [{ key: "minPrice" as const, label: `Min ₹${filters.minPrice}` }]
      : []),
    ...(filters.maxPrice !== undefined
      ? [{ key: "maxPrice" as const, label: `Max ₹${filters.maxPrice}` }]
      : []),
  ];

  return (
    <>
      <ProductFilters
        key={`${filters.search ?? ""}-${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`}
        filters={filters}
        onChange={updateUrlFilters}
        inStockOnly={inStockOnly}
        onInStockChange={setInStockOnly}
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
      />

      <main className="relative px-4 pb-24 pt-8 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Explore" }]}
            className="mb-6"
          />

          {/* HEADER */}
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <Badge className="mb-3 border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                <Sparkles className="mr-1 h-3 w-3" aria-hidden="true" />
                Curated marketplace
              </Badge>

              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Explore Products
              </h1>

              <p className="mt-3 text-base leading-relaxed text-slate-400">
                Discover curated goods from verified independent vendors across
                our marketplace.
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Live stock updates
                </span>
                <span>Verified vendors</span>
                <span>Secure Razorpay checkout</span>
              </div>
            </div>

            {/* TOOLBAR CONTROLS */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Quick Search */}
              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search catalog"
                  placeholder="Filter by keyword…"
                  defaultValue={filters.search ?? ""}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateUrlFilters({
                        ...filters,
                        search: e.currentTarget.value.trim() || undefined,
                        page: 1,
                      });
                    }
                  }}
                  className="h-10 w-full rounded-xl border border-slate-800 bg-slate-900/70 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>

              {/* Filter Drawer Trigger */}
              <Button
                type="button"
                variant="outline"
                onClick={() => setFiltersOpen(true)}
                className="relative h-10 border-slate-800 bg-slate-900/70 text-slate-200 hover:bg-slate-800 hover:text-white"
              >
                <SlidersHorizontal className="mr-2 h-4 w-4 text-indigo-400" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              {/* Inline Sort Dropdown */}
              <select
                aria-label="Sort products"
                value={filters.sortBy ?? "newest"}
                onChange={(e) =>
                  updateUrlFilters({
                    ...filters,
                    sortBy: e.target.value as ProductQueryParams["sortBy"],
                    page: 1,
                  })
                }
                className="h-10 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-slate-900">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </motion.header>

          {/* QUICK CATEGORY PILLS */}
          {categories.length > 0 && (
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                type="button"
                onClick={() =>
                  updateUrlFilters({ ...filters, categoryId: undefined, page: 1 })
                }
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  !filters.categoryId
                    ? "border-indigo-500/50 bg-indigo-600 text-white"
                    : "border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/20 hover:text-white"
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const selected = filters.categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      updateUrlFilters({
                        ...filters,
                        categoryId: selected ? undefined : cat.id,
                        page: 1,
                      })
                    }
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-indigo-500/50 bg-indigo-600 text-white"
                        : "border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={`ml-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  inStockOnly
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-slate-900/60 text-slate-400 hover:text-white"
                }`}
              >
                {inStockOnly && <Check className="h-3 w-3" aria-hidden="true" />}
                <span>In stock only</span>
              </button>
            </div>
          )}

          {/* ACTIVE FILTER CHIPS */}
          {(chips.length > 0 || inStockOnly) && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Active filters:</span>
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => clearFilter(chip.key)}
                  className="flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
              {inStockOnly && (
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <span>In stock only</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs text-slate-400 underline underline-offset-2 transition-colors hover:text-white"
              >
                Clear all
              </button>
            </div>
          )}

          {/* GRID */}
          <ProductGrid
            params={filters}
            inStockOnly={inStockOnly}
            onPageChange={(page) => updateUrlFilters({ ...filters, page })}
            onClearFilters={handleClearAll}
          />
        </div>
      </main>
    </>
  );
};
