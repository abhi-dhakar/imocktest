export function SkeletonBox({ className = "" }) {
  return (
    <div
      className={`bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl ${className}`}
    />
  );
}

export function SkeletonLine({ className = "" }) {
  return (
    <div className={`bg-gray-200 dark:bg-slate-800 rounded-lg ${className}`} />
  );
}

export function SkeletonCircle({ className = "" }) {
  return (
    <div
      className={`bg-gray-200 dark:bg-slate-800 rounded-full ${className}`}
    />
  );
}

export function SkeletonCard({ className = "" }) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 ${className}`}
    >
      <SkeletonLine className="h-5 w-2/3" />
      <SkeletonLine className="h-4 w-full" />
      <SkeletonLine className="h-4 w-1/2" />
    </div>
  );
}
