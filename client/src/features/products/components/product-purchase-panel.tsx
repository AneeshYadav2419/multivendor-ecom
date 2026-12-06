"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Zap, ShieldCheck, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Product } from "../types";
import { formatPrice } from "../lib/format-price";
import { WishlistButton } from "./wishlist-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/useAuthStore";
import { useCart } from "@/features/cart/hooks/use-cart";
import { useAddToCartMutation } from "@/features/cart/hooks/use-cart-mutations";
import { useHasMounted } from "@/hooks/use-has-mounted";

interface ProductPurchasePanelProps {
  product: Product;
}

export const ProductPurchasePanel: React.FC<ProductPurchasePanelProps> = ({
  product,
}) => {
  const router = useRouter();
  const mounted = useHasMounted();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: cart } = useCart();
  const { mutate: addToCart, isPending } = useAddToCartMutation();

  const [quantity, setQuantity] = useState(1);

  const inCartQty =
    cart?.items?.find((item) => item.productId === product.id)?.quantity ?? 0;
  const remainingAddable = Math.max(0, product.stock - inCartQty);
  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, Math.min(remainingAddable || product.stock, 10));
  const clampedQty = Math.min(quantity, maxQty);

  const isLoggedIn = mounted && Boolean(user && accessToken);
  const isCustomer = user?.role === "CUSTOMER";

  const price = Number(product.price);
  const validPrice = Number.isFinite(price) && price >= 0;
  const lineTotal = validPrice ? formatPrice(price * clampedQty) : "Unavailable";

  const requireAuth = (): boolean => {
    if (!isLoggedIn) {
      toast.error("Sign in required", {
        description: "Sign in with a customer account to add items to your cart.",
        action: {
          label: "Sign in",
          onClick: () =>
            router.push(`/login?redirect=/products/${product.id}`),
        },
      });
      return false;
    }

    if (!isCustomer) {
      toast.error("Customer account required", {
        description: "Only customer accounts can add items to cart and checkout.",
      });
      return false;
    }

    return true;
  };

  const handleAddToCart = (goToCart = false) => {
    if (isPending || outOfStock || !validPrice) return;
    if (!requireAuth()) return;

    if (remainingAddable <= 0) {
      toast.info("Maximum available stock is already in your cart", {
        action: {
          label: "View Cart",
          onClick: () => router.push("/cart"),
        },
      });
      return;
    }

    addToCart(
      { productId: product.id, quantity: clampedQty },
      {
        onSuccess: () => {
          if (goToCart) router.push("/cart");
        },
      }
    );
  };

  return (
    <div className="relative rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl shadow-2xl">
      {/* PRICE HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Price
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-white">
            {validPrice ? formatPrice(price) : "Price unavailable"}
          </p>

          {!outOfStock && product.stock <= 5 && (
            <p className="mt-2 text-xs font-medium text-amber-300">
              Only {product.stock} left in stock
            </p>
          )}
          {inCartQty > 0 && (
            <p className="mt-1 text-xs text-indigo-300">
              {inCartQty} already in your cart
            </p>
          )}
        </div>

        <WishlistButton productId={product.id} />
      </div>

      {/* TRUST BADGES */}
      <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-300">
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Secure checkout
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1">
          <Truck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
          Tracked shipping
        </span>
      </div>

      <Separator className="my-6 bg-white/10" />

      {/* DESCRIPTION */}
      <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">
        {product.description?.trim() || "No product description provided by the seller."}
      </p>

      {/* SUBTOTAL */}
      {!outOfStock && validPrice && (
        <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span>
              Subtotal ({clampedQty} item{clampedQty > 1 ? "s" : ""})
            </span>
            <span className="font-semibold text-white">{lineTotal}</span>
          </div>
        </div>
      )}

      {/* AUTH GUIDANCE */}
      {mounted && !isLoggedIn && (
        <div className="mt-5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          <Link
            href={`/login?redirect=/products/${product.id}`}
            className="font-semibold underline underline-offset-4 hover:text-white"
          >
            Sign in
          </Link>{" "}
          as a customer to add this product to your cart.
        </div>
      )}

      {isLoggedIn && !isCustomer && (
        <div className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Signed in as <strong>{user?.role}</strong>. Switch to a customer
          account to make purchases.
        </div>
      )}

      {/* QUANTITY */}
      {!outOfStock && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">Quantity</span>

          <div className="flex items-center rounded-xl border border-white/10 bg-slate-950/60 p-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Decrease quantity"
              disabled={clampedQty <= 1 || isPending}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-slate-300 hover:text-white"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Button>

            <span
              aria-live="polite"
              className="w-10 text-center text-sm font-semibold tabular-nums text-white"
            >
              {clampedQty}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Increase quantity"
              disabled={clampedQty >= maxQty || isPending || remainingAddable <= 0}
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              className="text-slate-300 hover:text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}

      {/* CTA BUTTONS */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="lg"
          disabled={outOfStock || !validPrice || remainingAddable <= 0}
          isLoading={isPending}
          loadingText="Adding…"
          onClick={() => handleAddToCart(false)}
          className="h-12 flex-1 rounded-xl bg-white text-base font-semibold text-slate-950 hover:bg-slate-200"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span>
            {outOfStock
              ? "Out of stock"
              : remainingAddable <= 0
              ? "Max in cart"
              : "Add to cart"}
          </span>
        </Button>

        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={outOfStock || !validPrice || isPending}
          onClick={() => {
            if (remainingAddable <= 0 && isCustomer) {
              router.push("/cart");
              return;
            }
            handleAddToCart(true);
          }}
          className="h-12 flex-1 rounded-xl border-indigo-500/40 bg-indigo-500/10 text-base font-semibold text-indigo-100 hover:bg-indigo-500/20"
        >
          <Zap className="h-5 w-5" aria-hidden="true" />
          <span>Buy now</span>
        </Button>
      </div>
    </div>
  );
};
