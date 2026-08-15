export default function TestsLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="h-10 w-64 bg-gray-200 dark:bg-slate-800 rounded-lg" />
      <div className="flex gap-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-10 w-24 bg-gray-100 dark:bg-slate-800 rounded-xl"
          />
        ))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-48 bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl"
          />
        ))}
      </div>
    </div>
  );
}
