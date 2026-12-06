import Link from "next/link";
import { CheckCircle2, ChevronRight, Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckoutHeaderProps {
  step: "shipping" | "payment" | "success";
}

const steps = [
  { id: "cart", label: "Cart", href: "/cart" },
  { id: "shipping", label: "Shipping", href: "/shipping" },
  { id: "payment", label: "Payment" },
] as const;

export const CheckoutHeader: React.FC<CheckoutHeaderProps> = ({ step }) => {
  const activeIdx = step === "shipping" ? 1 : 2;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-0 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-fuchsia-500">
            <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            AuraMarket
          </span>
        </Link>

        <nav
          aria-label="Checkout progress"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium sm:gap-2 sm:text-sm"
        >
          {steps.map((s, idx) => {
            const isCompleted = idx < activeIdx || step === "success";
            const isCurrent = idx === activeIdx && step !== "success";

            return (
              <div key={s.id} className="flex items-center gap-1.5 sm:gap-2">
                {idx > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                )}
                {"href" in s && isCompleted ? (
                  <Link
                    href={s.href}
                    className="flex items-center gap-1 text-slate-200 transition-colors hover:text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{s.label}</span>
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "flex items-center gap-1",
                      isCompleted && "text-slate-200",
                      isCurrent && "border-b-2 border-indigo-400 pb-0.5 font-semibold text-indigo-300",
                      !isCompleted && !isCurrent && "text-slate-500"
                    )}
                  >
                    {isCompleted && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    )}
                    {s.label}
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1.5 text-xs text-slate-400 md:flex">
          <Lock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Secure Checkout</span>
        </div>
      </div>
    </header>
  );
};
