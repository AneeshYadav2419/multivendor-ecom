"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Tag,
  ShieldCheck,
  Info,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { useAuthStore } from "@/store/useAuthStore";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { useCart } from "../hooks/use-cart";
import {
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} from "../hooks/use-cart-mutations";
import { formatPrice } from "@/features/products/lib/format-price";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

interface AppliedCoupon {
  code: string;
  discountAmount: number;
  finalAmount: number;
}

const APPLIED_COUPON_KEY = "appliedCoupon";

function readStoredCoupon(): AppliedCoupon | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(APPLIED_COUPON_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppliedCoupon>;
    if (
      typeof parsed?.code === "string" &&
      typeof parsed?.discountAmount === "number" &&
      typeof parsed?.finalAmount === "number"
    ) {
      return parsed as AppliedCoupon;
    }
    return null;
  } catch {
    return null;
  }
}

export const CartView: React.FC = () => {
  const router = useRouter();
  const mounted = useHasMounted();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: cart, isLoading, isError, error, refetch } = useCart();

  const updateItem = useUpdateCartItemMutation();
  const removeItem = useRemoveCartItemMutation();
  const clearCart = useClearCartMutation();

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(() =>
    readStoredCoupon()
  );
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const items = cart?.items ?? [];
  const subtotal = cart?.totalAmount ?? 0;

  // Keep coupon synced whenever cart subtotal changes using React Query
  const { data: revalidatedCoupon } = useQuery({
    queryKey: ["cart-coupon-sync", appliedCoupon?.code, subtotal],
    queryFn: async () => {
      if (!appliedCoupon?.code || subtotal <= 0) return null;
      try {
        const res = await api.post<{ success: boolean; data: AppliedCoupon }>(
          "/coupons/apply",
          { code: appliedCoupon.code, cartTotal: subtotal }
        );
        return res.data.data;
      } catch {
        return null;
      }
    },
    enabled: mounted && Boolean(appliedCoupon?.code) && subtotal > 0 && !isLoading,
    staleTime: 0,
  });

  useEffect(() => {
    if (!mounted || isLoading) return;
    if (items.length === 0 || revalidatedCoupon === null) {
      localStorage.removeItem(APPLIED_COUPON_KEY);
      return;
    }
    if (revalidatedCoupon) {
      localStorage.setItem(APPLIED_COUPON_KEY, JSON.stringify(revalidatedCoupon));
    }
  }, [mounted, isLoading, items.length, revalidatedCoupon]);

  const effectiveCoupon =
    items.length === 0
      ? null
      : revalidatedCoupon !== undefined
      ? revalidatedCoupon
      : appliedCoupon;

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      toast.error("Please enter a coupon code");
      return;
    }

    try {
      setCouponLoading(true);
      const res = await api.post<{ success: boolean; data: AppliedCoupon }>(
        "/coupons/apply",
        {
          code: trimmed,
          cartTotal: subtotal,
        }
      );

      const couponData = res.data.data;
      setAppliedCoupon(couponData);
      localStorage.setItem(APPLIED_COUPON_KEY, JSON.stringify(couponData));
      toast.success(
        `Coupon "${couponData.code}" applied — saved ${formatPrice(
          couponData.discountAmount
        )}`
      );
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Invalid or ineligible coupon code"));
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    localStorage.removeItem(APPLIED_COUPON_KEY);
    toast.success("Coupon removed");
  };

  const handleConfirmClear = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => {
        setConfirmClearOpen(false);
        setAppliedCoupon(null);
        localStorage.removeItem(APPLIED_COUPON_KEY);
      },
    });
  };

  if (
    !mounted ||
    (Boolean(user && accessToken && user.role === "CUSTOMER") && isLoading)
  ) {
    return (
      <main className="min-h-[75vh] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-10 h-10 w-56 bg-slate-800/60" />
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {[1, 2].map((i) => (
                <Skeleton
                  key={i}
                  className="h-36 w-full rounded-3xl bg-slate-800/50"
                />
              ))}
            </div>
            <Skeleton className="h-96 w-full rounded-3xl bg-slate-800/50 lg:col-span-4" />
          </div>
        </div>
      </main>
    );
  }

  if (!user || !accessToken) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-lg items-center justify-center px-4 py-16">
        <EmptyState
          className="w-full"
          icon={<ShoppingBag className="h-8 w-8" aria-hidden="true" />}
          title="Your shopping cart awaits"
          description="Sign in as a customer to view your saved items and complete your checkout."
          action={
            <Button
              asChild
              className="h-11 rounded-full bg-white px-7 font-semibold text-slate-950 hover:bg-slate-200"
            >
              <Link href="/login?redirect=/cart">Sign in to continue</Link>
            </Button>
          }
        />
      </main>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-lg items-center justify-center px-4 py-16">
        <EmptyState
          className="w-full"
          icon={<ShoppingBag className="h-8 w-8" aria-hidden="true" />}
          title="Customer account required"
          description="Shopping carts and checkout are available for customer accounts only."
          action={
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-700 text-white"
            >
              <Link href="/products">Browse Catalog</Link>
            </Button>
          }
        />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-16">
        <ErrorState
          className="w-full"
          message={getApiErrorMessage(error, "We couldn't load your shopping cart.")}
          onRetry={() => refetch()}
        />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-xl items-center justify-center px-4 py-16">
        <EmptyState
          className="w-full"
          icon={<ShoppingBag className="h-8 w-8" aria-hidden="true" />}
          title="Your cart is empty"
          description="Looks like you haven't added anything to your cart yet. Explore our verified marketplace to find something great."
          action={
            <Button
              asChild
              className="h-12 rounded-full bg-white px-8 font-semibold text-slate-950 hover:bg-slate-200"
            >
              <Link href="/products">
                <span>Start Shopping</span>
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
      </main>
    );
  }

  const discount = effectiveCoupon?.discountAmount ?? 0;
  const finalTotal = Math.max(0, subtotal - discount);
  const hasStockIssues = items.some(
    (item) => item.product.stock <= 0 || item.quantity > item.product.stock
  );

  return (
    <main className="min-h-screen px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Cart" }]}
          className="mb-6"
        />

        <header className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {items.length} {items.length === 1 ? "product" : "products"} in your bag
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="self-start rounded-full text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 sm:self-auto"
            disabled={clearCart.isPending}
            onClick={() => setConfirmClearOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
            Clear Cart
          </Button>
        </header>

        {hasStockIssues && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              Some items in your cart exceed current available stock or are sold out.
              Please adjust quantities before checking out.
            </span>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <AnimatePresence>
              {items.map((item) => {
                const price = Number(item.product.price);
                const validPrice = Number.isFinite(price) ? price : 0;
                const stock = item.product.stock;
                const isOutOfStock = stock <= 0;
                const exceedsStock = item.quantity > stock;
                const isMutatingThis =
                  (updateItem.isPending &&
                    updateItem.variables?.itemId === item.id) ||
                  (removeItem.isPending && removeItem.variables === item.id);

                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-slate-900/45 p-5 backdrop-blur-md transition-colors hover:border-white/15 sm:flex-row"
                  >
                    <Link
                      href={`/products/${item.product.id}`}
                      className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-slate-950 sm:w-32"
                    >
                      <SafeImage
                        src={item.product.images?.[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover transition-transform hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 128px"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.product.id}`}
                            className="line-clamp-2 text-lg font-semibold text-white transition-colors hover:text-indigo-300"
                          >
                            {item.product.name}
                          </Link>
                          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-slate-500">
                            {item.product.vendor?.storeName || "AuraMarket"}
                          </p>
                          {isOutOfStock ? (
                            <p className="mt-1.5 text-xs font-medium text-rose-400">
                              Currently out of stock
                            </p>
                          ) : exceedsStock ? (
                            <p className="mt-1.5 text-xs font-medium text-amber-400">
                              Only {stock} left in stock
                            </p>
                          ) : null}
                        </div>

                        <p className="shrink-0 text-lg font-bold text-white">
                          {formatPrice(validPrice * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center rounded-full border border-white/10 bg-slate-950/60 p-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            className="rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                            disabled={item.quantity <= 1 || isMutatingThis}
                            onClick={() =>
                              updateItem.mutate({
                                itemId: item.id,
                                quantity: item.quantity - 1,
                              })
                            }
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <span
                            aria-live="polite"
                            className="w-10 text-center text-sm font-semibold tabular-nums text-white"
                          >
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Increase quantity of ${item.product.name}`}
                            className="rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                            disabled={item.quantity >= stock || isMutatingThis}
                            onClick={() =>
                              updateItem.mutate({
                                itemId: item.id,
                                quantity: item.quantity + 1,
                              })
                            }
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-slate-400">
                            {formatPrice(validPrice)} each
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Remove ${item.product.name} from cart`}
                            className="rounded-full text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                            disabled={isMutatingThis}
                            onClick={() => removeItem.mutate(item.id)}
                          >
                            {removeItem.isPending &&
                            removeItem.variables === item.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl shadow-2xl sm:p-8">
              <h2 className="mb-6 text-xl font-bold text-white">Order Summary</h2>

              <div className="mb-6 space-y-3.5 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-white">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span className="flex items-center gap-1">
                    Shipping <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-medium text-emerald-400">Free</span>
                </div>
                {discount > 0 && effectiveCoupon && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({effectiveCoupon.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleApplyCoupon} className="mb-6">
                <label htmlFor="coupon-input" className="sr-only">
                  Coupon code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                    <Input
                      id="coupon-input"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon code"
                      className="h-10 rounded-xl border-white/10 bg-slate-950/60 pl-9 text-white"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="secondary"
                    isLoading={couponLoading}
                    className="h-10 rounded-xl bg-white/10 text-white hover:bg-white/20"
                  >
                    Apply
                  </Button>
                </div>

                {effectiveCoupon && (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                    <span>
                      Coupon &quot;{effectiveCoupon.code}&quot; applied
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="font-medium text-rose-300 underline underline-offset-2 hover:text-rose-200"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <Separator className="my-6 bg-white/10" />

              <div className="mb-7 flex items-end justify-between">
                <div>
                  <span className="block text-base font-medium text-slate-300">
                    Total
                  </span>
                  <span className="text-xs text-slate-500">
                    Inclusive of taxes
                  </span>
                </div>

                <div className="text-right">
                  {discount > 0 && (
                    <div className="text-sm text-slate-500 line-through">
                      {formatPrice(subtotal)}
                    </div>
                  )}
                  <div className="text-3xl font-extrabold text-white">
                    {formatPrice(finalTotal)}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                disabled={hasStockIssues}
                className="group h-13 w-full rounded-2xl bg-white text-base font-semibold text-slate-950 shadow-lg shadow-white/10 hover:bg-slate-200"
                onClick={() => router.push("/shipping")}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight
                  className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <span>256-bit SSL encrypted checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="Clear shopping cart?"
        description="All items will be removed from your cart. This action cannot be undone."
        confirmLabel="Clear Cart"
        isLoading={clearCart.isPending}
        onConfirm={handleConfirmClear}
      />
    </main>
  );
};
