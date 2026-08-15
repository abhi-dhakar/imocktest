import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/Skeleton";

export default function OnboardingLoading() {
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 animate-pulse">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <SkeletonCircle className="h-16 w-16 mx-auto" />
          <SkeletonLine className="h-8 w-80 max-w-full mx-auto" />
          <SkeletonLine className="h-4 w-96 max-w-full mx-auto" />
        </div>

        {/* Progress steps */}
        <div className="flex justify-center gap-2">
          {[...Array(3)].map((_, i) => (
            <SkeletonLine key={i} className="h-2 w-16 rounded-full" />
          ))}
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 justify-center flex-wrap">
          {[...Array(6)].map((_, i) => (
            <SkeletonLine key={i} className="h-9 w-24 rounded-lg" />
          ))}
        </div>

        {/* Exam grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border-2 border-gray-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
            >
              <SkeletonCircle className="h-14 w-14 rounded-xl mx-auto" />
              <SkeletonLine className="h-4 w-3/4 mx-auto" />
              <SkeletonLine className="h-3 w-full" />
            </div>
          ))}
        </div>

        {/* Continue button */}
        <div className="flex justify-center pt-4">
          <SkeletonLine className="h-12 w-48 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
