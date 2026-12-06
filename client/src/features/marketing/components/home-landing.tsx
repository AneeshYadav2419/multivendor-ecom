"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Zap,
  Tag,
  CheckCircle2,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/features/products/hooks/use-products";
import { ProductCard } from "@/features/products/components/product-card";
import { ProductCardSkeleton } from "@/features/products/components/product-card-skeleton";
import { getCategories } from "@/lib/api/categories";

export const HomeLanding: React.FC = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const { data: productsData, isLoading: productsLoading } = useProducts({
    page: 1,
    limit: 8,
    sortBy: "newest",
  });

  const categories = categoriesData?.data ?? [];
  const trendingProducts = productsData?.data ?? [];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubscribed(true);
    setNewsletterEmail("");
    toast.success("Thanks for subscribing!", {
      description: "You'll receive updates on new arrivals and offers.",
    });
  };

  return (
    <StorefrontShell>
      {/* HERO SECTION */}
      <section className="relative z-10 px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300 sm:text-sm"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Curated Multivendor Marketplace</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.06]"
            >
              Discover Craftsmanship from{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-white to-fuchsia-300 bg-clip-text text-transparent">
                Independent Brands
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-xl"
            >
              Shop verified vendors across electronics, lifestyle, beauty, and
              everyday essentials—backed by transparent stock, real customer
              reviews, and secure Razorpay checkout.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4"
            >
              <Button
                size="lg"
                asChild
                className="h-12 gap-2 rounded-full bg-white px-8 text-base font-semibold text-slate-900 shadow-lg shadow-white/10 transition-all hover:scale-[1.02] hover:bg-slate-100"
              >
                <Link href="/products">
                  <span>Explore Catalog</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="h-12 gap-2 rounded-full border-white/15 bg-slate-900/60 px-8 text-base font-semibold text-white hover:bg-slate-800"
              >
                <Link href="/register">
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>Sell on AuraMarket</span>
                </Link>
              </Button>
            </motion.div>

            {/* Value Props Strip */}
            <div className="mt-12 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, text: "Verified Vendors & Secure Pay" },
                { icon: Truck, text: "Tracked Direct Fulfillment" },
                { icon: Zap, text: "Live Inventory & Instant Cart" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-3 text-xs font-medium text-slate-300"
                >
                  <Icon className="h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="relative z-10 border-t border-white/10 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Shop by Category
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Browse live marketplace collections.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-400 transition-colors hover:text-indigo-300"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl bg-slate-900/60" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-8 text-center text-sm text-slate-400">
              Categories will appear here once added by administrators.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.id}
                  href={`/products?categoryId=${encodeURIComponent(category.id)}`}
                  className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/45 p-5 text-center transition-all hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-slate-900/80"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-slate-950 text-indigo-400 transition-transform group-hover:scale-110">
                    <Tag className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="line-clamp-1 text-sm font-semibold text-slate-200 group-hover:text-white">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TRENDING PRODUCTS SECTION */}
      <section className="relative z-10 border-t border-white/10 bg-slate-900/20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Latest Arrivals
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Fresh listings directly from verified vendors.
              </p>
            </div>
            <Button
              variant="outline"
              asChild
              className="self-start rounded-full border-white/10 bg-slate-900/60 text-white hover:bg-slate-800 sm:self-auto"
            >
              <Link href="/products">
                <span>Browse Full Catalog</span>
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : trendingProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 py-14 text-center">
              <p className="text-slate-400">No active products listed yet.</p>
              <Button asChild className="mt-4 rounded-full">
                <Link href="/products">Go to Catalog</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trendingProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NEWSLETTER CTA */}
      <section className="relative z-10 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center backdrop-blur-xl sm:p-14">
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-fuchsia-500/10"
              aria-hidden="true"
            />
            <h2 className="relative z-10 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Stay ahead of new drops
            </h2>
            <p className="relative z-10 mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
              Get notified about featured store launches, seasonal offers, and
              curated product picks.
            </p>

            {subscribed ? (
              <div className="relative z-10 mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-medium text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>You&apos;re subscribed to AuraMarket updates.</span>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="relative z-10 mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <Input
                  type="email"
                  required
                  aria-label="Email address for updates"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="h-11 flex-1 rounded-full border-white/15 bg-slate-950/70 px-5 text-white placeholder:text-slate-500"
                />
                <Button
                  type="submit"
                  className="h-11 rounded-full bg-white px-7 font-semibold text-slate-950 hover:bg-slate-200"
                >
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
};
