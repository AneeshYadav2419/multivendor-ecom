"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, MapPin, Package } from "lucide-react";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { formatPrice } from "@/features/products/lib/format-price";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { ErrorState } from "@/components/ui/error-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

interface OrderItemDetail {
  id: string;
  quantity: number;
  price: string | number;
  productId: string;
  product?: {
    name: string;
    images: string[];
  };
}

interface OrderDetail {
  id: string;
  totalAmount: string | number;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: "COD" | "CARD" | "UPI";
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  razorpayPaymentId?: string | null;
  shippingName: string;
  shippingPhone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  country: string;
  pincode: string;
  createdAt: string;
  orderItems?: OrderItemDetail[];
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["order-detail", orderId],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: OrderDetail }>(
        `/orders/${orderId}`
      );
      return res.data.data;
    },
    enabled: Boolean(orderId),
  });

  if (isLoading) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 animate-pulse sm:px-6 lg:px-8">
          <div className="h-6 w-40 rounded bg-slate-800/60" />
          <div className="h-44 rounded-2xl bg-slate-800/50" />
          <div className="h-44 rounded-2xl bg-slate-800/50" />
        </div>
      </StorefrontShell>
    );
  }

  if (isError || !order) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-16">
          <ErrorState
            className="w-full"
            title="Order not found"
            message={getApiErrorMessage(
              error,
              "We couldn't fetch this order. It may not exist or belong to another account."
            )}
            onRetry={() => refetch()}
            action={
              <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-slate-200">
                <Link href="/orders">Go to My Orders</Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  const canPayNow =
    order.paymentMethod !== "COD" &&
    (order.paymentStatus === "PENDING" || order.paymentStatus === "FAILED") &&
    order.status !== "CANCELLED";

  return (
    <StorefrontShell>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "My Orders", href: "/orders" },
            { label: `#${order.id.slice(0, 8)}` },
          ]}
          className="mb-6"
        />

        <Link
          href="/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Orders</span>
        </Link>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Order #{order.id.slice(0, 12)}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                order.paymentStatus === "PAID"
                  ? "success"
                  : order.paymentStatus === "FAILED"
                  ? "destructive"
                  : "warning"
              }
            >
              Payment: {order.paymentStatus}
            </Badge>
            <Badge
              variant={
                order.status === "DELIVERED"
                  ? "success"
                  : order.status === "CANCELLED"
                  ? "destructive"
                  : "default"
              }
            >
              Status: {order.status}
            </Badge>
          </div>
        </div>

        {canPayNow && (
          <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-white">Payment Pending</p>
              <p className="text-sm text-indigo-200/80">
                Complete your Razorpay payment so the seller can begin fulfillment.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full bg-indigo-600 px-6 text-white hover:bg-indigo-500"
            >
              <Link href={`/checkout?orderId=${encodeURIComponent(order.id)}`}>
                Complete Payment
              </Link>
            </Button>
          </div>
        )}

        <div className="space-y-6">
          {/* Items */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Package className="h-4 w-4 text-indigo-400" aria-hidden="true" />
              Items Ordered
            </h2>

            <div className="divide-y divide-white/10">
              {(order.orderItems ?? []).map((item) => {
                const linePrice = (Number(item.price) || 0) * item.quantity;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <Link
                      href={`/products/${item.productId}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950"
                    >
                      <SafeImage
                        src={item.product?.images?.[0]}
                        alt={item.product?.name ?? "Product"}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="truncate font-medium text-white hover:text-indigo-300 block"
                      >
                        {item.product?.name ?? "Product"}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Qty: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="font-semibold text-white">
                      {formatPrice(linePrice)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="font-medium text-slate-300">Order Total</span>
              <span className="text-xl font-bold text-white">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </section>

          {/* Shipping & Payment Info */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
                <MapPin className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                Shipping Address
              </h2>
              <div className="space-y-1 text-sm text-slate-300">
                <p className="font-semibold text-white">{order.shippingName}</p>
                <p>{order.addressLine1}</p>
                {order.addressLine2 && <p>{order.addressLine2}</p>}
                <p>
                  {order.city}, {order.state} {order.pincode}
                </p>
                <p>{order.country}</p>
                <p className="pt-1 text-slate-400">Phone: {order.shippingPhone}</p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
                <CreditCard className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                Payment Information
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Method</span>
                  <span className="font-medium text-white">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className="font-medium text-white">{order.paymentStatus}</span>
                </div>
                {order.razorpayPaymentId && (
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-400">Payment ID</span>
                    <span className="break-all font-mono text-xs text-slate-200">
                      {order.razorpayPaymentId}
                    </span>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </StorefrontShell>
  );
}
