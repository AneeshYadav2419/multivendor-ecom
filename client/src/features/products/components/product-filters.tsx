"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search,
  SlidersHorizontal,
  Tag,
  ArrowUpDown,
  IndianRupee,
  RotateCcw,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCategories } from "@/lib/api/categories";
import { ProductQueryParams } from "../types";

interface ProductFiltersProps {
  filters: ProductQueryParams;
  onChange: (filters: ProductQueryParams) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SORT_OPTIONS: { label: string; value: ProductQueryParams["sortBy"] }[] = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Price: Low → High", value: "price_asc" },
  { label: "Price: High → Low", value: "price_desc" },
];

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onChange,
  inStockOnly,
  onInStockChange,
  isOpen,
  onClose,
}) => {
  const [searchDraft, setSearchDraft] = useState(filters.search ?? "");
  const [minPrice, setMinPrice] = useState(
    filters.minPrice !== undefined ? String(filters.minPrice) : ""
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice !== undefined ? String(filters.maxPrice) : ""
  );

  // Close drawer on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const categories = categoriesData?.data ?? [];

  const handleSearchChange = (value: string) => {
    setSearchDraft(value);
  };

  // Debounced search update when searchDraft differs from current filter
  useEffect(() => {
    const normalized = searchDraft.trim() || undefined;
    if (normalized === filters.search) return;
    const timer = setTimeout(() => {
      onChange({ ...filters, search: normalized, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchDraft, filters, onChange]);

  const handleCategoryChange = (categoryId: string) => {
    const next = filters.categoryId === categoryId ? undefined : categoryId;
    onChange({ ...filters, categoryId: next, page: 1 });
  };

  const handleSortChange = (sortBy: ProductQueryParams["sortBy"]) => {
    onChange({ ...filters, sortBy, page: 1 });
  };

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    const min = minPrice.trim() !== "" ? Math.max(0, Number(minPrice)) : undefined;
    const max = maxPrice.trim() !== "" ? Math.max(0, Number(maxPrice)) : undefined;
    const validMin = min !== undefined && Number.isFinite(min) ? min : undefined;
    const validMax = max !== undefined && Number.isFinite(max) ? max : undefined;

    onChange({
      ...filters,
      minPrice: validMin,
      maxPrice:
        validMin !== undefined && validMax !== undefined && validMax < validMin
          ? validMin
          : validMax,
      page: 1,
    });
  };

  const clearAll = () => {
    setSearchDraft("");
    setMinPrice("");
    setMaxPrice("");
    onInStockChange(false);
    onChange({ page: 1, limit: filters.limit ?? 12, sortBy: "newest" });
  };

  const activeCount = [
    filters.search,
    filters.categoryId,
    filters.minPrice,
    filters.maxPrice,
    inStockOnly ? "inStock" : undefined,
    filters.sortBy && filters.sortBy !== "newest" ? filters.sortBy : undefined,
  ].filter(Boolean).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed left-0 top-0 z-50 flex h-full w-80 max-w-[90vw] flex-col overflow-y-auto border-r border-slate-800 bg-slate-950 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span className="font-semibold text-white">Filters</span>
                {activeCount > 0 && (
                  <Badge className="ml-1 h-5 min-w-5 bg-indigo-600 px-1.5 text-[10px] text-white">
                    {activeCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 transition-colors hover:text-rose-400"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-6 px-5 py-6">
              {/* Search */}
              <FilterSection icon={<Search className="h-3.5 w-3.5" />} title="Search">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Filter by product keyword"
                    placeholder="Search products…"
                    value={searchDraft}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-9 pr-8 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                  />
                  {searchDraft && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => handleSearchChange("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </FilterSection>

              {/* Availability */}
              <FilterSection icon={<Tag className="h-3.5 w-3.5" />} title="Availability">
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2.5 text-sm text-slate-300 hover:border-slate-700">
                  <span>In stock only</span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => onInStockChange(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-indigo-500 focus:ring-indigo-500"
                  />
                </label>
              </FilterSection>

              {/* Sort */}
              <FilterSection icon={<ArrowUpDown className="h-3.5 w-3.5" />} title="Sort By">
                <div className="flex flex-col gap-1.5">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSortChange(opt.value)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-all ${
                        filters.sortBy === opt.value
                          ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-200"
                          : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {filters.sortBy === opt.value && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                      )}
                    </button>
                  ))}
                </div>
              </FilterSection>

              {/* Category */}
              <FilterSection icon={<Tag className="h-3.5 w-3.5" />} title="Category">
                {categories.length === 0 ? (
                  <p className="text-xs text-slate-500">Loading categories…</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategoryChange(cat.id)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-all ${
                          filters.categoryId === cat.id
                            ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-200"
                            : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-white"
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        {filters.categoryId === cat.id && (
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </FilterSection>

              {/* Price Range */}
              <FilterSection
                icon={<IndianRupee className="h-3.5 w-3.5" />}
                title="Price Range (₹)"
              >
                <form onSubmit={applyPriceRange} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      aria-label="Minimum price"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-slate-500">—</span>
                    <input
                      type="number"
                      min={0}
                      aria-label="Maximum price"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full bg-indigo-600 text-white hover:bg-indigo-500"
                  >
                    Apply Price
                  </Button>
                </form>
              </FilterSection>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

const FilterSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-2">
      <span className="text-indigo-400" aria-hidden="true">
        {icon}
      </span>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {title}
      </h3>
    </div>
    {children}
  </div>
);
