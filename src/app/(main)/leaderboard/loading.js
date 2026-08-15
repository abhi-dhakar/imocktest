import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/Skeleton";

export default function LeaderboardLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse">
      {/* Header */}
      <div className="text-center space-y-3">
        <SkeletonLine className="h-8 w-64 mx-auto" />
        <SkeletonLine className="h-4 w-96 max-w-full mx-auto" />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 justify-center flex-wrap">
        {[...Array(4)].map((_, i) => (
          <SkeletonLine key={i} className="h-10 w-32 rounded-xl" />
        ))}
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-4">
        {/* 2nd place */}
        <div className="pt-8">
          <SkeletonBox className="h-40" />
        </div>
        {/* 1st place */}
        <div>
          <SkeletonBox className="h-52" />
        </div>
        {/* 3rd place */}
        <div className="pt-12">
          <SkeletonBox className="h-36" />
        </div>
      </div>

      {/* Rankings list */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-slate-800 last:border-0"
          >
            {/* Rank */}
            <SkeletonLine className="h-8 w-8 rounded-lg" />

            {/* Avatar */}
            <SkeletonCircle className="h-10 w-10" />

            {/* Name + info */}
            <div className="flex-1 space-y-1.5">
              <SkeletonLine className="h-4 w-32" />
              <SkeletonLine className="h-3 w-24" />
            </div>

            {/* Score */}
            <div className="text-right space-y-1">
              <SkeletonLine className="h-5 w-16" />
              <SkeletonLine className="h-3 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
