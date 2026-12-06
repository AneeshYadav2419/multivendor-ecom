"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Store } from "lucide-react";
import { Product } from "../types";
import { Button } from "@/components/ui/button";

interface VendorInfoCardProps {
  product: Product;
}

export const VendorInfoCard: React.FC<VendorInfoCardProps> = ({ product }) => {
  const storeName = product.vendor?.storeName ?? "Marketplace Seller";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="rounded-2xl border border-white/10 bg-slate-900/45 p-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20">
          <Store className="h-6 w-6 text-indigo-300" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
            Sold by
          </p>
          <h3 className="mt-1 truncate text-lg font-semibold text-white">
            {storeName}
          </h3>
          <div className="mt-2 flex items-center gap-1.5 text-sm text-emerald-400">
            <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Verified vendor on AuraMarket</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Independent seller with curated inventory. Orders ship directly
            through verified marketplace fulfillment.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <Button
          variant="outline"
          size="sm"
          className="border-slate-700 bg-slate-950/60 text-slate-200 hover:bg-slate-800"
          asChild
        >
          <Link href="/products">Explore all products</Link>
        </Button>
      </div>
    </motion.div>
  );
};
