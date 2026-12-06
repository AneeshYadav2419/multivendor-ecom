import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-indigo-500/25 bg-indigo-500/15 text-indigo-300",
        secondary: "border-slate-700 bg-slate-800/80 text-slate-300",
        success: "border-emerald-500/25 bg-emerald-500/15 text-emerald-300",
        warning: "border-amber-500/25 bg-amber-500/15 text-amber-300",
        destructive: "border-rose-500/25 bg-rose-500/15 text-rose-300",
        outline: "border-slate-700 text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
