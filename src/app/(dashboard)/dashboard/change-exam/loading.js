import { SkeletonBox, SkeletonLine } from "@/components/dashboard/Skeleton";

export default function ChangeExamLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      {/* Header */}
      <div>
        <SkeletonLine className="h-8 w-64 mb-2" />
        <SkeletonLine className="h-4 w-80" />
      </div>

      {/* Search */}
      <SkeletonLine className="h-12 w-full max-w-md rounded-xl" />

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {[...Array(6)].map((_, i) => (
          <SkeletonLine
            key={i}
            className="h-10 w-28 flex-shrink-0 rounded-xl"
          />
        ))}
      </div>

      {/* Exam cards grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(12)].map((_, i) => (
          <SkeletonBox key={i} className="h-40" />
        ))}
      </div>
    </div>
  );
}
