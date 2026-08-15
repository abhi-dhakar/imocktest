import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/Skeleton";

export default function ExamsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse">
      {/* Header */}
      <div className="text-center space-y-3">
        <SkeletonLine className="h-8 w-64 mx-auto" />
        <SkeletonLine className="h-4 w-96 max-w-full mx-auto" />
      </div>

      {/* Search bar */}
      <div className="max-w-2xl mx-auto">
        <SkeletonLine className="h-12 w-full rounded-xl" />
      </div>

      {/* Category filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {[...Array(8)].map((_, i) => (
          <SkeletonLine
            key={i}
            className="h-10 w-28 flex-shrink-0 rounded-xl"
          />
        ))}
      </div>

      {/* Category sections */}
      {[...Array(3)].map((_, sectionIdx) => (
        <div key={sectionIdx} className="space-y-4">
          {/* Section header */}
          <div className="flex items-center gap-3">
            <SkeletonCircle className="h-8 w-8 rounded-lg" />
            <SkeletonLine className="h-6 w-40" />
          </div>

          {/* Exam cards grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <SkeletonCircle className="h-14 w-14 rounded-xl mx-auto" />
                <SkeletonLine className="h-5 w-3/4 mx-auto" />
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-8 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
