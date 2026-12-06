"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Check,
  Package,
  ArrowRight,
  MapPin,
  Calendar,
  Receipt,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { formatPrice } from "@/features/products/lib/format-price";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";

type CustomerOrderSummary = {
  id: string;
  paymentStatus: string;
  paymentMethod: string;
  status: string;
  totalAmount: number | string;
  shippingName: string;
  city: string;
  state: string;
};

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<CustomerOrderSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    api
      .get<{ success: boolean; data: CustomerOrderSummary }>(`/orders/${orderId}`)
      .then((res) => {
        if (active) setOrder(res.data.data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(getApiErrorMessage(err, "We couldn't load your order details."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return <SuccessSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4">
        <ErrorState
          className="w-full"
          title="Unable to verify order details"
          message={error}
          action={
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-slate-200">
              <Link href="/orders">View My Orders</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const formattedDate = deliveryDate.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const isCod = order?.paymentMethod === "COD";

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 sm:px-6 lg:px-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="relative mb-8"
      >
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.35)]">
          <Check className="h-12 w-12 text-white" strokeWidth={3} aria-hidden="true" />
        </div>
      </motion.div>

      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          {isCod ? "Order Confirmed!" : "Payment Successful!"}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-base text-slate-400 sm:text-lg">
          Thank you for shopping with AuraMarket. Your order has been recorded and
          is being prepared for fulfillment.
        </p>
      </div>

      {order && (
        <div className="mb-8 w-full rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl shadow-2xl sm:p-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Receipt className="h-5 w-5 text-indigo-400" aria-hidden="true" />
                Order Summary
              </h2>

              <div className="space-y-3.5 text-sm">
                <div>
                  <span className="block text-xs text-slate-500">Order ID</span>
                  <span className="mt-1 inline-block rounded-lg border border-white/10 bg-slate-950/60 px-3 py-1 font-mono text-xs text-white">
                    {order.id}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Payment Status</span>
                  <span className="mt-1 inline-flex items-center gap-1.5 font-medium text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {order.paymentStatus} ({order.paymentMethod})
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Order Total</span>
                  <span className="mt-1 block text-2xl font-bold text-white">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-5 rounded-2xl border border-white/10 bg-slate-950/40 p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <MapPin className="h-5 w-5 text-indigo-400" aria-hidden="true" />
                Delivery Estimate
              </h2>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-white">Estimated by {formattedDate}</p>
                  <p className="text-sm text-slate-400">
                    {order.shippingName} — {order.city}, {order.state}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="mb-1 text-xs text-slate-400">Current Status</p>
                <p className="text-sm font-semibold text-indigo-300">{order.status}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex w-full flex-col justify-center gap-4 sm:flex-row">
        <Button
          asChild
          className="h-12 rounded-full bg-white px-8 font-semibold text-slate-950 hover:bg-slate-200"
        >
          <Link href="/products">
            <span>Continue Shopping</span>
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-12 rounded-full border-white/15 bg-slate-900/60 px-8 font-semibold text-white hover:bg-slate-800"
        >
          <Link href={order ? `/orders/${order.id}` : "/orders"}>
            <Package className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>View Order Details</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <StorefrontShell>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </StorefrontShell>
  );
}

function SuccessSkeleton() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 animate-pulse">
      <div className="mb-8 h-24 w-24 rounded-full bg-slate-800/60" />
      <div className="mb-4 h-10 w-64 rounded bg-slate-800/60" />
      <div className="mb-12 h-5 w-96 max-w-full rounded bg-slate-800/40" />
      <div className="grid w-full gap-6 rounded-3xl border border-white/10 bg-slate-900/40 p-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="h-6 w-32 rounded bg-slate-800/60" />
          <div className="h-10 w-full rounded bg-slate-800/50" />
          <div className="h-10 w-full rounded bg-slate-800/50" />
        </div>
        <div className="h-44 rounded-2xl bg-slate-800/50" />
      </div>
    </div>
  );
}
