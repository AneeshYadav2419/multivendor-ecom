"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Loader2,
  ShieldCheck,
  Lock,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { api } from "@/lib/api/axios";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { formatPrice } from "@/features/products/lib/format-price";
import { CheckoutHeader } from "@/components/layout/checkout-header";
import { Button } from "@/components/ui/button";
import {
  RazorpayFailureResponse,
  RazorpaySuccessResponse,
} from "@/features/cart/types/global.d";

interface CreatePaymentOrderResponse {
  success: boolean;
  razorpayKey: string;
  order: {
    id: string;
    amount: number;
    currency: string;
  };
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryOrderId = searchParams.get("orderId");

  const [orderId] = useState<string | null>(() => {
    if (queryOrderId) return queryOrderId;
    if (typeof window !== "undefined") {
      return localStorage.getItem("dbOrderId");
    }
    return null;
  });

  const [amount, setAmount] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("orderAmount");
      return stored && Number.isFinite(Number(stored)) ? Number(stored) : null;
    }
    return null;
  });

  const [phase, setPhase] = useState<
    "initializing" | "awaiting" | "verifying" | "failed" | "cancelled"
  >("initializing");
  const [statusText, setStatusText] = useState("Preparing secure payment session…");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const startedRef = useRef(false);

  const launchRazorpay = useCallback(async () => {
    if (!orderId) {
      setPhase("failed");
      setErrorMessage("No pending order ID found. Please review your orders or cart.");
      return;
    }

    if (!window.Razorpay) {
      setPhase("failed");
      setErrorMessage(
        "Payment gateway script failed to load. Please check your connection and try again."
      );
      return;
    }

    try {
      setPhase("initializing");
      setErrorMessage(null);
      setStatusText("Creating secure payment session…");

      const res = await api.post<CreatePaymentOrderResponse>(
        "/payments/create-order",
        { orderId }
      );

      const data = res.data;
      if (!data?.order?.id || !data?.razorpayKey) {
        throw new Error("Payment gateway initialization returned an incomplete session.");
      }

      setAmount(data.order.amount / 100);
      setPhase("awaiting");
      setStatusText("Complete payment in the Razorpay window…");

      const rzp = new window.Razorpay({
        key: data.razorpayKey,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "AuraMarket",
        description: `Order #${orderId.slice(0, 8)}`,
        order_id: data.order.id,
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            setPhase("verifying");
            setStatusText("Verifying payment signature…");

            const verifyRes = await api.post<{ success: boolean }>(
              "/payments/verify",
              {
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (verifyRes.data.success) {
              localStorage.removeItem("dbOrderId");
              localStorage.removeItem("orderAmount");
              toast.success("Payment verified!");
              router.replace(`/success?orderId=${encodeURIComponent(orderId)}`);
            } else {
              setPhase("failed");
              setErrorMessage("Payment verification could not be confirmed.");
            }
          } catch (err: unknown) {
            const msg = getApiErrorMessage(err, "Payment verification failed.");
            setPhase("failed");
            setErrorMessage(msg);
            toast.error(msg);
          }
        },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: () => {
            setPhase("cancelled");
            setStatusText("Payment window closed before completion.");
          },
        },
      });

      rzp.on("payment.failed", (response: RazorpayFailureResponse) => {
        const msg =
          response?.error?.description ||
          "Your payment could not be completed. Please try again.";
        setPhase("failed");
        setErrorMessage(msg);
        toast.error(msg);
      });

      rzp.open();
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, "Unable to initialize payment.");
      setPhase("failed");
      setErrorMessage(msg);
      toast.error(msg);
    }
  }, [orderId, router]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void launchRazorpay();
  }, [launchRazorpay]);

  return (
    <main className="min-h-screen bg-[#020617]">
      <CheckoutHeader step="payment" />

      <div className="flex flex-col items-center justify-center px-4 py-20 sm:py-28">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10"
        >
          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`mb-6 flex h-20 w-20 items-center justify-center rounded-full ${
                phase === "failed"
                  ? "bg-rose-500/15 text-rose-400"
                  : "bg-indigo-500/15 text-indigo-400"
              }`}
            >
              {phase === "failed" ? (
                <AlertTriangle className="h-9 w-9" aria-hidden="true" />
              ) : (
                <Lock className="h-9 w-9" aria-hidden="true" />
              )}
            </div>

            <h1 className="text-2xl font-bold text-white">
              {phase === "failed"
                ? "Payment Failed"
                : phase === "cancelled"
                ? "Payment Cancelled"
                : "Secure Payment"}
            </h1>

            {amount !== null && (
              <p className="my-5 text-3xl font-extrabold text-white">
                {formatPrice(amount)}
              </p>
            )}

            <div className="mb-6 flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/60 px-4 py-2">
              {(phase === "initializing" ||
                phase === "awaiting" ||
                phase === "verifying") && (
                <Loader2
                  className="h-4 w-4 animate-spin text-indigo-400"
                  aria-hidden="true"
                />
              )}
              <span className="text-sm font-medium text-slate-300">
                {errorMessage ?? statusText}
              </span>
            </div>

            {(phase === "failed" || phase === "cancelled") && (
              <div className="mb-6 flex w-full flex-col gap-3">
                {orderId && (
                  <Button
                    type="button"
                    onClick={() => void launchRazorpay()}
                    className="h-11 w-full rounded-full bg-indigo-600 font-semibold text-white hover:bg-indigo-500"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                    Retry Payment
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="h-11 w-full rounded-full border-white/15 bg-slate-950/60 text-white hover:bg-slate-800"
                >
                  <Link href={orderId ? `/orders/${orderId}` : "/orders"}>
                    View My Orders
                  </Link>
                </Button>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <span>256-bit SSL encrypted via Razorpay</span>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#020617]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
