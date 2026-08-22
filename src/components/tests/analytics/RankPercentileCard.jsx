"use client";

import CircularProgress from "./CircularProgress";

export default function RankPercentileCard({
  rank,
  percentile,
  totalAttempts,
  userScore,
  topperStats,
  totalMarks,
}) {
  if (!rank) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center">
        <div className="text-4xl mb-3">🏆</div>
        <p className="text-gray-500">
          Rank data will be available once more students attempt this test.
        </p>
      </div>
    );
  }

  const scoreGap = topperStats ? topperStats.topScore - userScore : 0;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Rank Card */}
      <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg">
        <div className="absolute -top-10 -right-10 text-9xl opacity-10">🏆</div>
        <div className="relative z-10">
          <div className="text-xs uppercase tracking-widest opacity-90 font-bold mb-2">
            Your Rank
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-extrabold">#{rank}</span>
            <span className="text-xl opacity-80">/ {totalAttempts}</span>
          </div>
          <p className="text-sm opacity-90 mt-2">
            You're ranked <strong>{rank}</strong> out of{" "}
            <strong>{totalAttempts}</strong> students
          </p>
          {topperStats && rank > 1 && (
            <p className="text-xs opacity-80 mt-3 pt-3 border-t border-white/20">
              🎯 {scoreGap.toFixed(1)} marks behind top rank
            </p>
          )}
        </div>
      </div>

      {/* Percentile Card */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 flex items-center gap-6">
        <CircularProgress
          percent={percentile}
          size={140}
          strokeWidth={12}
          progressColor="#2563eb"
          trackColor="rgba(37,99,235,0.15)"
          label={`${percentile?.toFixed(1)}`}
          sublabel="Percentile"
        />
        <div className="flex-1">
          <div className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
            Percentile
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            You performed better than{" "}
            <strong className="text-primary text-lg">
              {percentile?.toFixed(1)}%
            </strong>{" "}
            of students who took this test.
          </p>
          {percentile >= 90 && (
            <div className="mt-3 text-xs px-3 py-1.5 rounded-full bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 inline-block font-semibold">
              🌟 Top 10% Performer
            </div>
          )}
        </div>
      </div>
    </div>
  );
}