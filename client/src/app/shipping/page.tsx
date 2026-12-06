"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  Truck,
  CreditCard,
  ChevronLeft,
  ShieldCheck,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { useAuthStore } from "@/store/useAuthStore";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { useCart, cartKeys } from "@/features/cart/hooks/use-cart";
import { formatPrice } from "@/features/products/lib/format-price";
import { CheckoutHeader } from "@/components/layout/checkout-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const shippingSchema = z.object({
  shippingName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  shippingPhone: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, "Enter a valid 10-digit mobile number"),
  addressLine1: z
    .string()
    .trim()
    .min(5, "Please enter a complete street address"),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  country: z.string().trim().min(2, "Country is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, "Enter a valid 6-digit pincode"),
  paymentMethod: z.enum(["UPI", "CARD", "COD"]),
});

type ShippingFormValues = z.infer<typeof shippingSchema>;

interface StoredCoupon {
  code: string;
  discountAmount: number;
  finalAmount: number;
}

export default function ShippingPage() {
  const router = useRouter();
  const mounted = useHasMounted();
  const queryClient = useQueryClient();

  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const { data: cart, isLoading: cartLoading } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<StoredCoupon | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem("appliedCoupon");
      return raw ? (JSON.parse(raw) as StoredCoupon) : null;
    } catch {
      return null;
    }
  });

  const form = useForm<ShippingFormValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      shippingName: user?.name ?? "",
      shippingPhone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      country: "India",
      pincode: "",
      paymentMethod: "UPI",
    },
  });

  // Pre-fill customer name once hydrated
  useEffect(() => {
    if (user?.name && !form.getValues("shippingName")) {
      form.setValue("shippingName", user.name);
    }
  }, [user?.name, form]);

  const items = cart?.items ?? [];
  const subtotal = cart?.totalAmount ?? 0;

  // Keep coupon aligned with current cart subtotal
  useEffect(() => {
    if (!appliedCoupon?.code || subtotal <= 0) return;
    if (Math.abs(appliedCoupon.finalAmount + appliedCoupon.discountAmount - subtotal) <= 0.01) {
      return;
    }
    let cancelled = false;
    api
      .post<{ success: boolean; data: StoredCoupon }>("/coupons/apply", {
        code: appliedCoupon.code,
        cartTotal: subtotal,
      })
      .then((res) => {
        if (cancelled) return;
        setAppliedCoupon(res.data.data);
        localStorage.setItem("appliedCoupon", JSON.stringify(res.data.data));
      })
      .catch(() => {
        if (cancelled) return;
        setAppliedCoupon(null);
        localStorage.removeItem("appliedCoupon");
      });
    return () => {
      cancelled = true;
    };
  }, [appliedCoupon, subtotal]);

  const discount = appliedCoupon?.discountAmount ?? 0;
  const finalTotal = Math.max(0, subtotal - discount);

  const onSubmit = async (values: ShippingFormValues) => {
    if (isSubmitting) return;
    if (items.length === 0) {
      toast.error("Your cart is empty");
      router.push("/cart");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post<{
        success: boolean;
        data: { id: string; totalAmount: number | string; paymentMethod: string };
      }>("/orders", {
        ...values,
        couponCode: appliedCoupon?.code,
      });

      const order = res.data.data;

      localStorage.removeItem("appliedCoupon");
      localStorage.removeItem("checkoutTotal");
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });

      if (values.paymentMethod === "COD") {
        toast.success("Order placed with Cash on Delivery!");
        router.push(`/success?orderId=${encodeURIComponent(order.id)}`);
        return;
      }

      localStorage.setItem("dbOrderId", order.id);
      localStorage.setItem("orderAmount", String(order.totalAmount));
      router.push(`/checkout?orderId=${encodeURIComponent(order.id)}`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Failed to place order. Please review your details."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted || (Boolean(user && accessToken) && cartLoading)) {
    return (
      <main className="min-h-screen bg-[#020617]">
        <CheckoutHeader step="shipping" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-3xl bg-slate-900/50 lg:col-span-8" />
            <div className="h-80 animate-pulse rounded-3xl bg-slate-900/50 lg:col-span-4" />
          </div>
        </div>
      </main>
    );
  }

  if (!user || !accessToken) {
    return (
      <main className="min-h-screen bg-[#020617]">
        <CheckoutHeader step="shipping" />
        <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4">
          <EmptyState
            className="w-full"
            icon={<ShieldCheck className="h-7 w-7" aria-hidden="true" />}
            title="Sign in to checkout"
            description="Your session is required to confirm shipping details and place your order."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href="/login?redirect=/shipping">Sign in to continue</Link>
              </Button>
            }
          />
        </div>
      </main>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <main className="min-h-screen bg-[#020617]">
        <CheckoutHeader step="shipping" />
        <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4">
          <EmptyState
            className="w-full"
            icon={<AlertCircle className="h-7 w-7" aria-hidden="true" />}
            title="Customer account required"
            description="Only customer accounts can place orders."
            action={
              <Button asChild variant="outline" className="rounded-full border-slate-700 text-white">
                <Link href="/products">Browse Catalog</Link>
              </Button>
            }
          />
        </div>
      </main>
    );
  }

  if (items.length === 0 && !isSubmitting) {
    return (
      <main className="min-h-screen bg-[#020617]">
        <CheckoutHeader step="shipping" />
        <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4">
          <EmptyState
            className="w-full"
            icon={<ShoppingBag className="h-7 w-7" aria-hidden="true" />}
            title="Your cart is empty"
            description="Add items to your cart before entering shipping information."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href="/products">Explore Products</Link>
              </Button>
            }
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] pb-20">
      <CheckoutHeader step="shipping" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Form */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-white">
                Shipping Information
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Enter your delivery address and select a payment method.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" noValidate>
                <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/45 p-6 backdrop-blur-sm">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                      <Truck className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">Delivery Address</h2>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="shippingName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Full Name <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              autoComplete="name"
                              placeholder="Jane Doe"
                              className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="shippingPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Phone Number <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel"
                              placeholder="9876543210"
                              className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="addressLine1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                          Address Line 1 <span className="text-rose-400">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="address-line1"
                            placeholder="House no, Building, Street, Area"
                            className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="addressLine2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                          Address Line 2 (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="address-line2"
                            placeholder="Landmark, Apartment, Suite"
                            className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-5 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            City <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              autoComplete="address-level2"
                              placeholder="Mumbai"
                              className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            State <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              autoComplete="address-level1"
                              placeholder="Maharashtra"
                              className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Country <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              readOnly
                              className="h-11 cursor-not-allowed rounded-xl border-white/10 bg-slate-900/80 text-slate-300"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Pincode <span className="text-rose-400">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              inputMode="numeric"
                              autoComplete="postal-code"
                              placeholder="400001"
                              className="h-11 rounded-xl border-white/10 bg-slate-950/60 text-white"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/45 p-6 backdrop-blur-sm">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">Payment Method</h2>
                  </div>

                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">Payment Method</FormLabel>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {[
                            {
                              value: "UPI",
                              title: "UPI",
                              sub: "Google Pay, PhonePe, Paytm",
                            },
                            {
                              value: "CARD",
                              title: "Card",
                              sub: "Credit or Debit Card",
                            },
                            {
                              value: "COD",
                              title: "Cash on Delivery",
                              sub: "Pay when order arrives",
                            },
                          ].map((opt) => {
                            const selected = field.value === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => field.onChange(opt.value)}
                                className={`rounded-2xl border p-4 text-left transition-all ${
                                  selected
                                    ? "border-indigo-500 bg-indigo-500/15 text-white shadow-sm"
                                    : "border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/20"
                                }`}
                              >
                                <p className="text-sm font-semibold">{opt.title}</p>
                                <p className="mt-1 text-xs text-slate-400">{opt.sub}</p>
                              </button>
                            );
                          })}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>All online payments are processed securely via Razorpay.</span>
                  </p>
                </div>

                <div className="flex flex-col-reverse items-center justify-between gap-4 pt-2 sm:flex-row">
                  <Link
                    href="/cart"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Return to cart</span>
                  </Link>
                  <Button
                    type="submit"
                    isLoading={isSubmitting}
                    loadingText="Placing order…"
                    className="h-12 w-full rounded-full bg-indigo-600 px-10 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 sm:w-auto"
                  >
                    {form.watch("paymentMethod") === "COD"
                      ? "Place Order (COD)"
                      : "Continue to Payment"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl shadow-2xl sm:p-8">
              <h2 className="mb-6 text-xl font-bold text-white">Order Summary</h2>

              <div className="mb-6 max-h-72 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
                {items.map((item) => {
                  const unitPrice = Number(item.product.price) || 0;
                  return (
                    <div key={item.id} className="flex items-center gap-3.5">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                        <SafeImage
                          src={item.product.images?.[0]}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-slate-800 text-[10px] font-bold text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {item.product.vendor?.storeName ?? "AuraMarket"}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-white">
                        {formatPrice(unitPrice * item.quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mb-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-white">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-400">Free</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-end justify-between border-t border-white/10 pt-5">
                <span className="text-base font-medium text-slate-300">Total</span>
                <span className="text-3xl font-extrabold text-white">
                  {formatPrice(finalTotal)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
