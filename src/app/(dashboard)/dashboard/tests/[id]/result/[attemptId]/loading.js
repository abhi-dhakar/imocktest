import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/dashboard/Skeleton";

export default function ResultLoading() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
      {/* Header with score */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <SkeletonCircle className="h-24 w-24 mx-auto" />
        <SkeletonLine className="h-8 w-48 mx-auto" />
        <SkeletonLine className="h-4 w-64 mx-auto" />

        {/* Big score number */}
        <SkeletonLine className="h-16 w-40 mx-auto rounded-xl" />

        {/* Grade badges */}
        <div className="flex justify-center gap-2">
          <SkeletonLine className="h-6 w-20 rounded-full" />
          <SkeletonLine className="h-6 w-20 rounded-full" />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-24" />
        ))}
      </div>

      {/* Section-wise breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <SkeletonLine className="h-6 w-48" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between">
              <SkeletonLine className="h-4 w-32" />
              <SkeletonLine className="h-4 w-16" />
            </div>
            <SkeletonLine className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>

      {/* Questions review */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <SkeletonLine className="h-6 w-48" />

        {/* Question palette (numbered grid) */}
        <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
          {[...Array(30)].map((_, i) => (
            <SkeletonCircle key={i} className="h-9 w-9" />
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
          {[...Array(4)].map((_, i) => (
            <SkeletonLine key={i} className="h-4 w-20" />
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 justify-center">
        <SkeletonLine className="h-12 w-40 rounded-xl" />
        <SkeletonLine className="h-12 w-40 rounded-xl" />
      </div>
    </div>
  );
}
