import { SkeletonBox, SkeletonLine } from "@/components/dashboard/Skeleton";

export default function AttemptsLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      {/* Header */}
      <div>
        <SkeletonLine className="h-8 w-48 mb-2" />
        <SkeletonLine className="h-4 w-64" />
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <SkeletonLine className="h-10 w-32" />
        <SkeletonLine className="h-10 w-32" />
      </div>

      {/* Attempts list */}
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4"
          >
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gray-100 dark:bg-slate-800 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonLine className="h-5 w-2/3" />
                <div className="flex gap-3">
                  <SkeletonLine className="h-3 w-20" />
                  <SkeletonLine className="h-3 w-20" />
                  <SkeletonLine className="h-3 w-20" />
                </div>
              </div>
              <SkeletonLine className="h-8 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
