import { SkeletonBox, SkeletonLine } from "@/components/dashboard/Skeleton";

export default function AnalyticsLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      {/* Header */}
      <div>
        <SkeletonLine className="h-8 w-48 mb-2" />
        <SkeletonLine className="h-4 w-64" />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-28" />
        ))}
      </div>

      {/* Chart */}
      <SkeletonBox className="h-72" />

      {/* Two column stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonBox className="h-64" />
        <SkeletonBox className="h-64" />
      </div>

      {/* Recent activity */}
      <SkeletonBox className="h-96" />
    </div>
  );
}
