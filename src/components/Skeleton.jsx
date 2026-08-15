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
