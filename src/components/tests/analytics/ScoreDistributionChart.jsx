"use client";

export default function ScoreDistributionChart({ distribution, userPercent }) {
  if (!distribution?.length) return null;

  const maxCount = Math.max(...distribution.map((d) => d.count), 1);
  const userBucket = distribution.findIndex(
    (d) => userPercent >= d.min && userPercent < d.max,
  );

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-2">
        Score Distribution
      </h3>
      <p className="text-xs text-gray-500 mb-6">
        How students scored on this test — your bucket is highlighted
      </p>

      <div className="flex items-end justify-between gap-2 h-48 mb-3">
        {distribution.map((bucket, idx) => {
          const height = (bucket.count / maxCount) * 100;
          const isUser = idx === userBucket;
          return (
            <div key={bucket.range} className="flex-1 flex flex-col items-center gap-2">
              <div className="text-xs font-bold text-gray-600 dark:text-gray-400">
                {bucket.count}
              </div>
              <div className="w-full flex-1 flex items-end">
                <div
                  className={`w-full rounded-t-lg transition-all duration-700 ${
                    isUser
                      ? "bg-gradient-to-t from-primary to-blue-400 shadow-lg shadow-primary/30"
                      : "bg-gradient-to-t from-gray-300 to-gray-200 dark:from-slate-700 dark:to-slate-600"
                  }`}
                  style={{ height: `${Math.max(height, 4)}%` }}
                />
              </div>
              {isUser && (
                <div className="text-[10px] font-bold text-primary uppercase tracking-wide">
                  You
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between gap-2 pt-3 border-t border-gray-100 dark:border-slate-800">
        {distribution.map((bucket, idx) => (
          <div
            key={bucket.range}
            className={`flex-1 text-center text-[10px] font-semibold ${
              idx === userBucket
                ? "text-primary"
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {bucket.range}
          </div>
        ))}
      </div>
    </div>
  );
}