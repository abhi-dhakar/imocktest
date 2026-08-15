export default function LeaderboardLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-gray-200 dark:bg-slate-800 rounded-lg" />
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          className="h-16 bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl"
        />
      ))}
    </div>
  );
}
