import { Skeleton } from "@/components/ui/skeleton";

export const ProductCardSkeleton: React.FC = () => (
  <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40">
    <Skeleton className="aspect-[4/5] w-full rounded-none bg-slate-800/60" />
    <div className="flex flex-1 flex-col gap-3 p-5">
      <Skeleton className="h-3 w-20 bg-slate-800/60" />
      <Skeleton className="h-5 w-full bg-slate-800/60" />
      <Skeleton className="h-5 w-2/3 bg-slate-800/50" />
      <div className="mt-auto pt-2">
        <Skeleton className="h-7 w-24 bg-slate-800/60" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};
