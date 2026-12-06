"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Package, ArrowRight, ShoppingBag } from "lucide-react";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { useAuthStore } from "@/store/useAuthStore";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { formatPrice } from "@/features/products/lib/format-price";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

interface CustomerOrder {
  id: string;
  totalAmount: string | number;
  paymentStatus: "PAID" | "FAILED" | "PENDING";
  paymentMethod: "COD" | "CARD" | "UPI";
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  createdAt: string;
  orderItems?: {
    id: string;
    quantity: number;
    product?: { name: string };
  }[];
}

export default function OrdersPage() {
  const mounted = useHasMounted();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isCustomer = mounted && Boolean(user && accessToken && user.role === "CUSTOMER");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: CustomerOrder[] }>(
        "/orders/my"
      );
      return res.data.data ?? [];
    },
    enabled: isCustomer,
  });

  if (!mounted || (isCustomer && isLoading)) {
    return (
      <StorefrontShell>
        <OrdersSkeleton />
      </StorefrontShell>
    );
  }

  if (!user || !accessToken) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
          <EmptyState
            className="w-full"
            icon={<Package className="h-7 w-7" aria-hidden="true" />}
            title="Sign in to view your orders"
            description="Track shipments, review past purchases, and manage pending payments."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href="/login?redirect=/orders">Sign in</Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
          <EmptyState
            className="w-full"
            icon={<Package className="h-7 w-7" aria-hidden="true" />}
            title="Customer orders only"
            description="Switch to your dashboard to manage marketplace operations."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href={user.role === "ADMIN" ? "/admin/orders" : "/vendor/orders"}>
                  Go to Dashboard
                </Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  const orders = data ?? [];

  return (
    <StorefrontShell>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "My Orders" }]}
          className="mb-6"
        />

        <header className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            My Orders
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            View order status, payment confirmation, and itemized receipts.
          </p>
        </header>

        {isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Failed to load your orders.")}
            onRetry={() => refetch()}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="h-7 w-7" aria-hidden="true" />}
            title="No orders yet"
            description="Once you place an order, it will appear here with real-time status updates."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href="/products">Start Shopping</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const itemCount =
                order.orderItems?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

              return (
                <article
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/50 p-5 backdrop-blur-sm transition-colors hover:border-indigo-500/35 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-mono text-sm font-semibold text-white">
                        #{order.id.slice(0, 12)}
                      </p>
                      <StatusBadge value={order.paymentStatus} />
                      <StatusBadge value={order.status} />
                    </div>
                    <p className="text-xs text-slate-400">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {order.paymentMethod}
                      {itemCount > 0 && ` · ${itemCount} item${itemCount === 1 ? "" : "s"}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <p className="text-lg font-bold text-white">
                      {formatPrice(order.totalAmount)}
                    </p>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-full border-white/15 bg-slate-950/60 text-white hover:bg-slate-800"
                    >
                      <Link href={`/orders/${order.id}`}>
                        <span>Details</span>
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </StorefrontShell>
  );
}

function StatusBadge({ value }: { value: string }) {
  const variant =
    value === "PAID" || value === "DELIVERED"
      ? "success"
      : value === "FAILED" || value === "CANCELLED"
      ? "destructive"
      : value === "SHIPPED" || value === "PROCESSING"
      ? "default"
      : "warning";

  return <Badge variant={variant}>{value}</Badge>;
}

function OrdersSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-12 animate-pulse sm:px-6 lg:px-8">
      <div className="h-8 w-44 rounded bg-slate-800/60" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-2xl bg-slate-800/50" />
      ))}
    </div>
  );
}
