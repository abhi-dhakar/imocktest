import { SkeletonLine, SkeletonCircle } from "@/components/Skeleton";

export default function SignupLoading() {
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
          <div className="space-y-2 text-center">
            <SkeletonLine className="h-7 w-56 mx-auto" />
            <SkeletonLine className="h-4 w-64 mx-auto" />
          </div>

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-2">
            <SkeletonLine className="h-11 rounded-xl" />
            <SkeletonLine className="h-11 rounded-xl" />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <SkeletonLine className="h-px flex-1" />
            <SkeletonLine className="h-3 w-8" />
            <SkeletonLine className="h-px flex-1" />
          </div>

          {/* Fields: name, email, password, confirm */}
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-1.5">
                <SkeletonLine className="h-3 w-20" />
                <SkeletonLine className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>

          {/* Terms checkbox */}
          <div className="flex items-start gap-2">
            <SkeletonLine className="h-4 w-4 rounded flex-shrink-0" />
            <SkeletonLine className="h-4 flex-1" />
          </div>

          {/* Submit */}
          <SkeletonLine className="h-11 w-full rounded-xl" />

          {/* Bottom link */}
          <SkeletonLine className="h-4 w-56 mx-auto" />
        </div>
      </div>
    </div>
  );
}
