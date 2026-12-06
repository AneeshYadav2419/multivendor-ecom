"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Package,
  Tag,
  Truck,
  ShieldCheck,
  RotateCcw,
  BarChart3,
  Shield,
  Star,
} from "lucide-react";

import { Product } from "../types";
import { ProductGallery } from "./product-gallery";
import { ProductReviews } from "./product-reviews";
import { RelatedProducts } from "./related-products";
import { VendorInfoCard } from "./vendor-info-card";
import { ProductPurchasePanel } from "./product-purchase-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getProductReviews } from "@/lib/api/review.api";
import { cn } from "@/lib/utils";

interface ProductDetailViewProps {
  product: Product;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ product }) => {
  const outOfStock = product.stock <= 0;

  const { data: reviewSummary } = useQuery({
    queryKey: ["reviews", product.id],
    queryFn: () => getProductReviews(product.id),
    enabled: Boolean(product.id),
  });

  const avgRating = reviewSummary?.average ?? 0;
  const reviewCount = reviewSummary?.total ?? 0;

  return (
    <main className="min-h-screen px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumbs */}
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: "Home", href: "/" },
            { label: "Explore", href: "/products" },
            ...(product.category?.name
              ? [
                  {
                    label: product.category.name,
                    href: `/products?categoryId=${encodeURIComponent(product.categoryId)}`,
                  },
                ]
              : []),
            { label: product.name },
          ]}
        />

        {/* Main Product Section */}
        <div className="grid gap-10 lg:grid-cols-2 xl:gap-16">
          {/* Left: Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <ProductGallery images={product.images ?? []} productName={product.name} />
          </motion.div>

          {/* Right: Info & Purchase */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="flex flex-col"
          >
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              {product.category?.name && (
                <Badge className="border-white/10 bg-white/5 text-slate-200">
                  {product.category.name}
                </Badge>
              )}
              {outOfStock ? (
                <Badge variant="destructive">Out of stock</Badge>
              ) : (
                <Badge variant="success">In stock ({product.stock} available)</Badge>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <Badge variant="warning">Low stock</Badge>
              )}
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
              {product.vendor?.storeName ?? "AuraMarket"}
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              {product.name}
            </h1>

            {/* Real rating summary */}
            <div className="mt-4 flex items-center gap-3 border-b border-white/10 pb-6">
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i <= Math.round(avgRating)
                        ? "fill-amber-400 text-amber-400"
                        : "fill-slate-800 text-slate-700"
                    )}
                  />
                ))}
              </div>
              <a
                href="#reviews"
                className="text-sm font-medium text-slate-400 transition-colors hover:text-indigo-300"
              >
                {reviewCount > 0
                  ? `${avgRating.toFixed(1)} (${reviewCount} review${reviewCount === 1 ? "" : "s"})`
                  : "No reviews yet"}
              </a>
            </div>

            <div className="mt-6">
              <ProductPurchasePanel product={product} />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {[
                {
                  icon: Truck,
                  label: "Reliable Delivery",
                  sub: "Tracked order updates",
                  color: "text-blue-400",
                  bg: "bg-blue-500/10",
                },
                {
                  icon: ShieldCheck,
                  label: "Secure Checkout",
                  sub: "Razorpay protected",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10",
                },
                {
                  icon: RotateCcw,
                  label: "Buyer Protection",
                  sub: "Verified sellers only",
                  color: "text-fuchsia-400",
                  bg: "bg-fuchsia-500/10",
                },
              ].map(({ icon: Icon, label, sub, color, bg }) => (
                <div
                  key={label}
                  className="flex flex-col items-center rounded-2xl border border-white/10 bg-slate-900/40 p-4 text-center sm:items-start sm:text-left"
                >
                  <div
                    className={cn(
                      "mb-2.5 flex h-9 w-9 items-center justify-center rounded-full",
                      bg,
                      color
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <Separator className="my-16 bg-white/10" />

        {/* Specifications + Vendor */}
        <section className="grid gap-10 lg:grid-cols-3 xl:gap-16">
          <div className="space-y-8 lg:col-span-2">
            <div>
              <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold tracking-tight text-white">
                <BarChart3 className="h-5 w-5 text-indigo-400" aria-hidden="true" />
                Product Specifications
              </h2>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-white/10">
                    {[
                      {
                        icon: Tag,
                        label: "Category",
                        value: product.category?.name ?? "Uncategorized",
                      },
                      {
                        icon: Package,
                        label: "Availability",
                        value: outOfStock
                          ? "Out of stock"
                          : `${product.stock} units in stock`,
                      },
                      {
                        icon: Tag,
                        label: "Seller",
                        value: product.vendor?.storeName ?? "AuraMarket",
                      },
                      {
                        icon: Tag,
                        label: "SKU / ID",
                        value: product.id,
                      },
                    ].map((row, idx) => (
                      <tr
                        key={row.label}
                        className={idx % 2 === 0 ? "bg-slate-900/20" : undefined}
                      >
                        <td className="w-2/5 px-5 py-3.5 text-slate-400">
                          <span className="flex items-center gap-2.5 font-medium">
                            <row.icon className="h-4 w-4 opacity-70" aria-hidden="true" />
                            {row.label}
                          </span>
                        </td>
                        <td className="break-all px-5 py-3.5 font-medium text-slate-200">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/10 to-transparent p-6 sm:p-8">
              <h3 className="mb-2 text-lg font-bold text-white">
                Why buy from AuraMarket?
              </h3>
              <p className="mb-5 text-sm leading-relaxed text-slate-300">
                We review every seller on our marketplace so you receive authentic
                products with transparent pricing, real stock counts, and encrypted
                checkout.
              </p>
              <div className="flex gap-4 text-indigo-400">
                <Shield className="h-7 w-7" aria-hidden="true" />
                <Truck className="h-7 w-7" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              About the Seller
            </h2>
            <VendorInfoCard product={product} />
          </div>
        </section>

        <Separator className="my-16 bg-white/10" />

        <div className="space-y-16">
          <ProductReviews productId={product.id} productName={product.name} />
          <RelatedProducts
            currentProductId={product.id}
            categoryId={product.categoryId}
          />
        </div>
      </div>
    </main>
  );
};
