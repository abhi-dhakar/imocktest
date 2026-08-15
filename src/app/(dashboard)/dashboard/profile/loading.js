import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/dashboard/Skeleton";

export default function ProfileLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      {/* Profile header card */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <SkeletonCircle className="h-20 w-20" />
          <div className="flex-1 space-y-2">
            <SkeletonLine className="h-6 w-48" />
            <SkeletonLine className="h-4 w-64" />
            <div className="flex gap-2">
              <SkeletonLine className="h-6 w-16 rounded-full" />
              <SkeletonLine className="h-6 w-20 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-24" />
        ))}
      </div>

      {/* Profile form */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <SkeletonLine className="h-6 w-40" />

        {[...Array(4)].map((_, i) => (
          <div key={i}>
            <SkeletonLine className="h-3 w-20 mb-2" />
            <SkeletonLine className="h-11 w-full rounded-xl" />
          </div>
        ))}

        <SkeletonLine className="h-11 w-32 rounded-xl mt-4" />
      </div>

      {/* Recent activity */}
      <SkeletonBox className="h-64" />
    </div>
  );
}
