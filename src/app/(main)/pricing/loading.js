export default function PricingLoading() {
  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark">
      {/* Hero skeleton */}
      <div className="text-center py-16 px-4 space-y-4">
        <div className="h-8 w-48 bg-gray-200 dark:bg-slate-800 rounded-full mx-auto animate-pulse" />
        <div className="h-12 w-96 max-w-full bg-gray-200 dark:bg-slate-800 rounded-2xl mx-auto animate-pulse" />
        <div className="h-5 w-72 bg-gray-200 dark:bg-slate-800 rounded-full mx-auto animate-pulse" />
      </div>

      {/* Cards skeleton */}
      <div className="max-w-5xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-8 space-y-5 animate-pulse"
            >
              <div className="h-5 w-24 bg-gray-200 dark:bg-slate-800 rounded-full" />
              <div className="h-10 w-32 bg-gray-200 dark:bg-slate-800 rounded-xl" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((j) => (
                  <div
                    key={j}
                    className="h-4 bg-gray-200 dark:bg-slate-800 rounded-full"
                  />
                ))}
              </div>
              <div className="h-12 bg-gray-200 dark:bg-slate-800 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
