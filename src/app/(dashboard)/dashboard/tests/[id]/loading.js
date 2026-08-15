import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/dashboard/Skeleton";

export default function TestDetailLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      {/* Back link */}
      <SkeletonLine className="h-4 w-32" />

      {/* Test header */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          <SkeletonCircle className="h-16 w-16 rounded-2xl flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="flex gap-2">
              <SkeletonLine className="h-5 w-16 rounded-full" />
              <SkeletonLine className="h-5 w-20 rounded-full" />
            </div>
            <SkeletonLine className="h-7 w-2/3" />
            <SkeletonLine className="h-4 w-full" />
          </div>
        </div>
      </div>

      {/* Info cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-24" />
        ))}
      </div>

      {/* Instructions section */}
      <SkeletonBox className="h-48" />

      {/* Action buttons */}
      <div className="flex gap-3">
        <SkeletonLine className="h-12 w-40 rounded-xl" />
        <SkeletonLine className="h-12 w-32 rounded-xl" />
      </div>
    </div>
  );
}
