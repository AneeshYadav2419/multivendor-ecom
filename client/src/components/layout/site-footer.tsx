import Link from "next/link";
import { Sparkles, ShieldCheck, Truck, RotateCcw } from "lucide-react";

export const SiteFooter: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-slate-950/90 pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Trust strip */}
        <div className="mb-12 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Verified Vendors</p>
              <p className="text-xs text-slate-400">Curated stores &amp; buyer protection</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Reliable Fulfillment</p>
              <p className="text-xs text-slate-400">Real-time order status tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Secure Payments</p>
              <p className="text-xs text-slate-400">UPI, Cards &amp; Cash on Delivery</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="mb-4 inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-fuchsia-500">
                <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                AuraMarket
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              A modern multivendor marketplace connecting independent brands with
              discerning shoppers.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Marketplace
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/products?sortBy=newest"
                  className="transition-colors hover:text-white"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/products?sortBy=price_asc"
                  className="transition-colors hover:text-white"
                >
                  Best Value
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition-colors hover:text-white">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Customer Care
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link href="/cart" className="transition-colors hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition-colors hover:text-white">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/profile" className="transition-colors hover:text-white">
                  Account Settings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Sell on AuraMarket
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link href="/register" className="transition-colors hover:text-white">
                  Become a Vendor
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Vendor Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AuraMarket. All rights reserved.</p>
          <p>Encrypted checkout powered by Razorpay</p>
        </div>
      </div>
    </footer>
  );
};
