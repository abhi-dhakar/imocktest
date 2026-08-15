import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/Skeleton";

export default function HomeLoading() {
  return (
    <div className="animate-pulse">
      {/* Hero section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-6">
            <SkeletonLine className="h-6 w-32 rounded-full" />
            <SkeletonLine className="h-14 w-full max-w-md" />
            <SkeletonLine className="h-14 w-3/4 max-w-md" />
            <div className="space-y-2 pt-2">
              <SkeletonLine className="h-4 w-full max-w-lg" />
              <SkeletonLine className="h-4 w-5/6 max-w-lg" />
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <SkeletonLine className="h-12 w-40 rounded-xl" />
              <SkeletonLine className="h-12 w-36 rounded-xl" />
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-6 pt-6">
              <div className="flex items-center gap-2">
                <SkeletonCircle className="h-8 w-8" />
                <div className="space-y-1">
                  <SkeletonLine className="h-4 w-16" />
                  <SkeletonLine className="h-3 w-20" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <SkeletonCircle className="h-8 w-8" />
                <div className="space-y-1">
                  <SkeletonLine className="h-4 w-16" />
                  <SkeletonLine className="h-3 w-20" />
                </div>
              </div>
            </div>
          </div>

          {/* Right visual */}
          <div>
            <SkeletonBox className="h-96 lg:h-[500px]" />
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="text-center space-y-2">
                <SkeletonLine className="h-8 w-20 mx-auto" />
                <SkeletonLine className="h-3 w-24 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular exams section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="text-center mb-8 space-y-3">
          <SkeletonLine className="h-8 w-64 mx-auto" />
          <SkeletonLine className="h-4 w-96 max-w-full mx-auto" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <SkeletonBox key={i} className="h-40" />
          ))}
        </div>
      </section>

      {/* Features section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="text-center mb-10 space-y-3">
          <SkeletonLine className="h-8 w-72 mx-auto" />
          <SkeletonLine className="h-4 w-96 max-w-full mx-auto" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-3"
            >
              <SkeletonCircle className="h-12 w-12 rounded-xl" />
              <SkeletonLine className="h-5 w-40" />
              <div className="space-y-2">
                <SkeletonLine className="h-3 w-full" />
                <SkeletonLine className="h-3 w-5/6" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
