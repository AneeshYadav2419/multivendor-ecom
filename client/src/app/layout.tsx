import type { Metadata } from "next";
import Script from "next/script";
import { Toaster } from "sonner";

import "./globals.css";
import QueryProvider from "@/providers/query-provider";
import { AuthHydrationProvider } from "@/providers/auth-hydration-provider";

export const metadata: Metadata = {
  title: {
    default: "AuraMarket — Curated Multivendor Commerce",
    template: "%s | AuraMarket",
  },
  description:
    "Discover authentic products from verified independent vendors. Seamless checkout, buyer protection, and modern commerce.",
  keywords: ["ecommerce", "marketplace", "multivendor", "online shopping", "AuraMarket"],
  openGraph: {
    title: "AuraMarket — Curated Multivendor Commerce",
    description:
      "Discover authentic products from verified independent vendors with secure checkout.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-indigo-500/30 selection:text-white">
        <QueryProvider>
          <AuthHydrationProvider>{children}</AuthHydrationProvider>

          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              className: "border border-slate-800 bg-slate-900 text-slate-100",
            }}
          />
        </QueryProvider>

        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
