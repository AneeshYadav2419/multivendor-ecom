"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Heart,
  ShoppingBag,
  Trash2,
  Loader2,
  PackageX,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

import { StorefrontShell } from "@/components/layout/storefront-shell";
import { useAuthStore } from "@/store/useAuthStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getWishlist } from "@/lib/api/wishlist.api";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { WishlistItem } from "@/features/wishlist/types";
import { useAddToCartMutation } from "@/features/cart/hooks/use-cart-mutations";
import { formatPrice } from "@/features/products/lib/format-price";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

const WishlistPage: React.FC = () => {
  const mounted = useHasMounted();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const isLoggedIn = mounted && Boolean(accessToken && user);

  const localIds = useWishlistStore((state) => state.ids);
  const removeFromStore = useWishlistStore((state) => state.remove);
  const { mutate: addToCart, isPending: isAddingToCart, variables: addingVars } =
    useAddToCartMutation();

  const [removingId, setRemovingId] = useState<string | null>(null);

  const {
    data: wishlist,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["wishlist"],
    queryFn: getWishlist,
    enabled: isLoggedIn,
  });

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await removeFromStore(productId);
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from wishlist");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Couldn't remove item. Please try again."));
    } finally {
      setRemovingId(null);
    }
  };

  if (!mounted || (isLoggedIn && isLoading)) {
    return (
      <StorefrontShell>
        <WishlistSkeleton />
      </StorefrontShell>
    );
  }

  if (!isLoggedIn) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
          <EmptyState
            className="w-full"
            icon={<Heart className="h-7 w-7" aria-hidden="true" />}
            title={
              localIds.length > 0
                ? `${localIds.length} item${localIds.length > 1 ? "s" : ""} saved on this device`
                : "Your wishlist is empty"
            }
            description="Sign in to view full product details and keep your wishlist synced across devices."
            action={
              <Button
                asChild
                className="h-11 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 font-semibold text-white hover:from-indigo-600 hover:to-fuchsia-600"
              >
                <Link href="/login?redirect=/wishlist">
                  <span>Sign in to continue</span>
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  if (isError) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-16">
          <ErrorState
            className="w-full"
            message={getApiErrorMessage(error, "Couldn't load your wishlist.")}
            onRetry={() => refetch()}
          />
        </main>
      </StorefrontShell>
    );
  }

  const items = wishlist?.items ?? [];

  if (items.length === 0) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
          <EmptyState
            className="w-full"
            icon={<PackageX className="h-7 w-7" aria-hidden="true" />}
            title="Your wishlist is empty"
            description="Items you save will show up here. Explore our catalog to find something you love."
            action={
              <Button
                asChild
                className="h-11 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 font-semibold text-white hover:from-indigo-600 hover:to-fuchsia-600"
              >
                <Link href="/products">
                  <span>Browse products</span>
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
          className="mb-6"
        />

        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Saved for later
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              My Wishlist
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {items.length} item{items.length !== 1 ? "s" : ""} you&apos;re keeping an eye on
            </p>
          </div>

          <Button
            variant="outline"
            asChild
            className="self-start rounded-full border-slate-800 bg-slate-900/60 text-slate-200 hover:bg-slate-800 sm:self-auto"
          >
            <Link href="/products">
              <span>Continue browsing</span>
              <ArrowRight className="ml-2 h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <WishlistCard
                key={item.id}
                item={item}
                canAddToCart={user?.role === "CUSTOMER"}
                isRemoving={removingId === item.productId}
                isAdding={isAddingToCart && addingVars?.productId === item.productId}
                onRemove={() => handleRemove(item.productId)}
                onAddToCart={() =>
                  addToCart({ productId: item.productId, quantity: 1 })
                }
              />
            ))}
          </AnimatePresence>
        </div>
      </main>
    </StorefrontShell>
  );
};

const WishlistSkeleton: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div className="mb-10 space-y-3">
      <div className="h-5 w-32 animate-pulse rounded-full bg-slate-800/60" />
      <div className="h-9 w-56 animate-pulse rounded-lg bg-slate-800/60" />
      <div className="h-4 w-40 animate-pulse rounded-lg bg-slate-800/40" />
    </div>
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40"
        >
          <div className="aspect-square w-full animate-pulse bg-slate-800/60" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-16 animate-pulse rounded bg-slate-800/60" />
            <div className="h-4 w-32 animate-pulse rounded bg-slate-800/60" />
            <div className="h-4 w-20 animate-pulse rounded bg-slate-800/60" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface WishlistCardProps {
  item: WishlistItem;
  canAddToCart: boolean;
  isRemoving: boolean;
  isAdding: boolean;
  onRemove: () => void;
  onAddToCart: () => void;
}

const WishlistCard: React.FC<WishlistCardProps> = ({
  item,
  canAddToCart,
  isRemoving,
  isAdding,
  onRemove,
  onAddToCart,
}) => {
  const { product } = item;
  const isOutOfStock = product.stock <= 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl transition-all hover:border-indigo-500/40"
    >
      <button
        type="button"
        onClick={onRemove}
        disabled={isRemoving}
        aria-label={`Remove ${product.name} from wishlist`}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-slate-950/80 text-slate-300 backdrop-blur-sm transition-colors hover:bg-rose-500/20 hover:text-rose-400 disabled:opacity-50"
      >
        {isRemoving ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      <Link href={`/products/${product.id}`} className="block flex-1">
        <div className="relative aspect-square w-full overflow-hidden bg-slate-950">
          <SafeImage
            src={product.images?.[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75">
              <span className="rounded-full border border-white/10 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300">
                Out of stock
              </span>
            </div>
          )}
        </div>

        <div className="p-4 pb-3">
          <p className="text-xs font-medium text-indigo-300">
            {product.category?.name ?? "Product"}
          </p>
          <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-white">
            {product.name}
          </h3>
          <p className="mt-2 text-base font-bold text-white">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>

      {canAddToCart && (
        <div className="px-4 pb-4 pt-1">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isOutOfStock}
            isLoading={isAdding}
            onClick={onAddToCart}
            className="h-9 w-full rounded-xl bg-white text-slate-950 hover:bg-slate-200"
          >
            <ShoppingBag className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? "Out of stock" : "Move to Cart"}</span>
          </Button>
        </div>
      )}
    </motion.div>
  );
};

export default WishlistPage;
