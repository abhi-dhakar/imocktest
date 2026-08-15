import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/dashboard/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      {/* Welcome header */}
      <div className="flex items-center gap-4">
        <SkeletonCircle className="h-14 w-14" />
        <div className="space-y-2">
          <SkeletonLine className="h-6 w-64" />
          <SkeletonLine className="h-4 w-40" />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonBox key={i} className="h-28" />
        ))}
      </div>

      {/* Two column content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SkeletonBox className="lg:col-span-2 h-96" />
        <SkeletonBox className="h-96" />
      </div>

      {/* Recent tests / activity */}
      <SkeletonBox className="h-64" />
    </div>
  );
}
