export default function BillingLoading() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-8 w-56 bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        <div className="h-4 w-72 bg-gray-200 dark:bg-slate-800 rounded-full animate-pulse" />
      </div>

      {/* Subscription card */}
      <div className="h-40 bg-gray-200 dark:bg-slate-800 rounded-3xl animate-pulse" />

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="h-5 w-40 bg-gray-200 dark:bg-slate-800 rounded-full animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 bg-gray-100 dark:bg-slate-800/60 rounded-xl animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
