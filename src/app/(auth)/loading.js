import {
  SkeletonBox,
  SkeletonLine,
  SkeletonCircle,
} from "@/components/Skeleton";

export default function AuthLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-pulse">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <SkeletonCircle className="h-14 w-14 mx-auto mb-3" />
          <SkeletonLine className="h-6 w-32 mx-auto" />
        </div>

        {/* Form card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          {/* Title */}
          <div className="space-y-2 text-center">
            <SkeletonLine className="h-7 w-40 mx-auto" />
            <SkeletonLine className="h-4 w-56 mx-auto" />
          </div>

          {/* Social login buttons */}
          <div className="space-y-2">
            <SkeletonLine className="h-11 w-full rounded-xl" />
            <SkeletonLine className="h-11 w-full rounded-xl" />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <SkeletonLine className="h-px flex-1" />
            <SkeletonLine className="h-3 w-8" />
            <SkeletonLine className="h-px flex-1" />
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-1.5">
                <SkeletonLine className="h-3 w-16" />
                <SkeletonLine className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>

          {/* Submit button */}
          <SkeletonLine className="h-11 w-full rounded-xl" />

          {/* Bottom link */}
          <SkeletonLine className="h-4 w-48 mx-auto" />
        </div>
      </div>
    </div>
  );
}
