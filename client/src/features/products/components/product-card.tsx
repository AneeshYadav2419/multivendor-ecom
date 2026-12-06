"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, ArrowUpRight, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Product } from "../types";
import { formatPrice } from "../lib/format-price";
import { WishlistButton } from "./wishlist-button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { useAuthStore } from "@/store/useAuthStore";
import { useAddToCartMutation } from "@/features/cart/hooks/use-cart-mutations";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
}

const categoryStyles: Record<string, string> = {
  Electronics: "bg-blue-500/15 text-blue-300 border-blue-500/25",
  Fashion: "bg-pink-500/15 text-pink-300 border-pink-500/25",
  Beauty: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25",
  Default: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25",
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index = 0,
}) => {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const { mutate: addToCart, isPending } = useAddToCartMutation();

  const imageUrl = product.images?.[0];
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const price = Number(product.price);
  const isValidPrice = Number.isFinite(price) && price >= 0;

  const canQuickAdd = !outOfStock && (!user || user.role === "CUSTOMER");

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user || !accessToken) {
      toast.info("Sign in to add items to your cart", {
        action: {
          label: "Sign in",
          onClick: () => router.push(`/login?redirect=/products/${product.id}`),
        },
      });
      return;
    }

    if (user.role !== "CUSTOMER") {
      toast.error("Only customer accounts can add items to cart");
      return;
    }

    if (isPending || outOfStock) return;
    addToCart({ productId: product.id, quantity: 1 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.04, 0.25),
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group h-full"
    >
      <Link
        href={`/products/${product.id}`}
        className="block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <article
          className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10",
            "bg-slate-900/55 backdrop-blur-xl transition-all duration-300 ease-out",
            "hover:-translate-y-1.5 hover:border-indigo-500/40",
            "hover:shadow-[0_20px_60px_-20px_rgba(99,102,241,0.35)]"
          )}
        >
          {/* IMAGE SECTION */}
          <div className="relative aspect-[4/5] overflow-hidden bg-slate-950 p-2 rounded-t-3xl">
            <div className="relative h-full w-full overflow-hidden rounded-2xl bg-slate-950">
              <SafeImage
                src={imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />
            </div>

            {/* TOP LEFT CATEGORY BADGE */}
            {product.category?.name && (
              <div className="absolute left-4 top-4 z-10">
                <Badge
                  className={cn(
                    "border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md",
                    categoryStyles[product.category.name] ?? categoryStyles.Default
                  )}
                >
                  {product.category.name}
                </Badge>
              </div>
            )}

            {/* WISHLIST BUTTON — always visible on mobile, subtle on desktop */}
            <div className="absolute right-4 top-4 z-10 sm:opacity-85 sm:group-hover:opacity-100 transition-opacity">
              <WishlistButton productId={product.id} className="h-9 w-9" />
            </div>

            {/* STOCK BADGE */}
            {(outOfStock || lowStock) && (
              <div className="absolute bottom-4 left-4 z-10">
                {outOfStock ? (
                  <Badge variant="destructive" className="bg-rose-600/90 text-white border-transparent">
                    Out of stock
                  </Badge>
                ) : (
                  <Badge variant="warning" className="bg-amber-500/90 text-slate-950 border-transparent font-semibold">
                    <AlertCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                    Only {product.stock} left
                  </Badge>
                )}
              </div>
            )}

            {/* QUICK ACTION */}
            <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
              {canQuickAdd && (
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  disabled={isPending}
                  aria-label={`Add ${product.name} to cart`}
                  title="Add to cart"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition-all hover:scale-105 hover:bg-indigo-50 disabled:opacity-60 sm:opacity-0 sm:translate-y-1 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <span
                aria-hidden="true"
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-white backdrop-blur-md transition-all sm:flex sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* CONTENT */}
          <div className="flex flex-1 flex-col gap-2 p-5 pt-4">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-400">
              {product.vendor?.storeName ?? "AuraMarket"}
            </p>

            <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-white transition-colors group-hover:text-indigo-300">
              {product.name}
            </h3>

            <div className="mt-auto flex items-center justify-between pt-2">
              <p className="text-xl font-bold tracking-tight text-white">
                {isValidPrice ? formatPrice(price) : "Unavailable"}
              </p>
              {!outOfStock && (
                <span className="text-xs font-medium text-emerald-400">
                  In stock
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
};
