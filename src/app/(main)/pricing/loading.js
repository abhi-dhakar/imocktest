import { SkeletonBox, SkeletonLine } from "@/components/Skeleton";

export default function PricingLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-pulse">
      {/* Header */}
      <div className="text-center space-y-3">
        <SkeletonLine className="h-6 w-32 rounded-full mx-auto" />
        <SkeletonLine className="h-10 w-96 max-w-full mx-auto" />
        <SkeletonLine className="h-4 w-80 max-w-full mx-auto" />
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center">
        <SkeletonLine className="h-12 w-64 rounded-xl" />
      </div>

      {/* Pricing cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={`bg-white dark:bg-slate-900 border-2 rounded-2xl p-6 space-y-6 ${
              i === 1
                ? "border-primary/30 scale-105"
                : "border-gray-200 dark:border-slate-800"
            }`}
          >
            {/* Plan badge */}
            {i === 1 && (
              <SkeletonLine className="h-6 w-24 rounded-full mx-auto" />
            )}

            {/* Plan name */}
            <div className="space-y-2">
              <SkeletonLine className="h-6 w-24" />
              <SkeletonLine className="h-3 w-full" />
            </div>

            {/* Price */}
            <div className="space-y-2">
              <SkeletonLine className="h-12 w-40" />
              <SkeletonLine className="h-3 w-24" />
            </div>

            {/* CTA button */}
            <SkeletonLine className="h-12 w-full rounded-xl" />

            {/* Features list */}
            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-slate-800">
              {[...Array(6)].map((_, j) => (
                <div key={j} className="flex items-center gap-2">
                  <SkeletonLine className="h-4 w-4 rounded-full flex-shrink-0" />
                  <SkeletonLine className="h-3 flex-1" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* FAQ section */}
      <div className="max-w-3xl mx-auto pt-12 space-y-4">
        <SkeletonLine className="h-8 w-48 mx-auto mb-6" />
        {[...Array(5)].map((_, i) => (
          <SkeletonBox key={i} className="h-16" />
        ))}
      </div>
    </div>
  );
}
