import { SkeletonBox, SkeletonLine } from "@/components/dashboard/Skeleton";

export default function SettingsLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      {/* Header */}
      <div>
        <SkeletonLine className="h-8 w-32 mb-2" />
        <SkeletonLine className="h-4 w-64" />
      </div>

      {/* Settings sections */}
      {[...Array(3)].map((_, sectionIdx) => (
        <div
          key={sectionIdx}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <SkeletonLine className="h-6 w-40" />

          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-3 border-t border-gray-100 dark:border-slate-800"
            >
              <div className="space-y-1.5">
                <SkeletonLine className="h-4 w-40" />
                <SkeletonLine className="h-3 w-56" />
              </div>
              <SkeletonLine className="h-6 w-11 rounded-full" />
            </div>
          ))}
        </div>
      ))}

      {/* Danger zone */}
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl p-6 space-y-4">
        <SkeletonLine className="h-6 w-32" />
        <SkeletonLine className="h-4 w-full max-w-md" />
        <SkeletonLine className="h-10 w-32 rounded-xl" />
      </div>
    </div>
  );
}
