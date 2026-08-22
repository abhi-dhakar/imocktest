// src/components/tests/TimeAnalysis.jsx
"use client";

import { useState, useEffect } from "react";

export default function TimeAnalysis({ attemptId, testId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const url = testId
          ? `/api/tests/${testId}/attempt/${attemptId}/analysis`
          : `/api/tests/attempt/${attemptId}/analysis`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to load analysis");
        const data = await res.json();
        setAnalysis(data.analysis);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (attemptId) fetchAnalysis();
  }, [attemptId, testId]);

  const formatTime = (ms) => {
    if (!ms && ms !== 0) return "—";
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-heading text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
          ⏱ Time Analysis
        </h3>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4" />
          <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2" />
          <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (error || !analysis?.summary) return null;

  const {
    summary,
    subjectBreakdown,
    timeLossQuestions,
    overthinkingQuestions,
  } = analysis;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden select-none">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800">
        <h3 className="font-heading text-lg font-bold text-gray-900 dark:text-gray-100">
          ⏱ Time Analysis
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          How you spent your time compared to peers
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* ── Summary Grid ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniStat
            label="Avg / Question"
            value={formatTime(summary.averageTimePerQuestion)}
          />
          <MiniStat
            label="Median / Question"
            value={formatTime(summary.medianTimePerQuestion)}
          />
          <MiniStat
            label="Fastest"
            value={`Q${summary.fastestQuestion?.questionOrder} (${formatTime(summary.fastestQuestion?.time)})`}
          />
          <MiniStat
            label="Slowest"
            value={`Q${summary.slowestQuestion?.questionOrder} (${formatTime(summary.slowestQuestion?.time)})`}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <MiniStat label="Attempted" value={summary.totalAttempted} />
          <MiniStat label="Unattempted" value={summary.totalUnattempted} />
          <MiniStat
            label="Most Visited"
            value={`Q${summary.mostVisitedQuestion?.questionOrder} (${summary.mostVisitedQuestion?.visits}×)`}
          />
        </div>

        {/* ── Subject Breakdown ── */}
        {subjectBreakdown?.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
              Subject-wise Timing
            </h4>
            <div className="space-y-2">
              {subjectBreakdown.map((s, idx) => {
                const diffClass =
                  s.difference > 5000
                    ? "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                    : s.difference < -3000
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                      : "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-400";

                return (
                  <div
                    key={`subj-breakdown-${s.subject}-${idx}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50"
                  >
                    <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                      {s.subject}
                    </span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-500 dark:text-gray-400">
                        Your avg:{" "}
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatTime(s.yourAverage)}
                        </span>
                      </span>
                      {s.typicalAverage && (
                        <span className="text-gray-500 dark:text-gray-400">
                          Typical:{" "}
                          <span className="text-gray-700 dark:text-gray-300">
                            {formatTime(s.typicalAverage)}
                          </span>
                        </span>
                      )}
                      {s.difference !== null && (
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${diffClass}`}
                        >
                          {s.difference > 0 ? "+" : ""}
                          {formatTime(Math.abs(s.difference))}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subject insight */}
            {(() => {
              const worstSubject = [...subjectBreakdown]
                .filter((s) => s.difference !== null)
                .sort((a, b) => b.difference - a.difference)[0];

              if (!worstSubject || worstSubject.difference <= 5000) return null;

              return (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 p-2 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                  💡 <strong>{worstSubject.subject}</strong> is currently your
                  biggest time-management area — you spend{" "}
                  {formatTime(worstSubject.difference)} more per question than
                  typical.
                </p>
              );
            })()}
          </div>
        )}

        {/* ── Time Loss ── */}
        {timeLossQuestions?.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-red-600 dark:text-red-400 mb-3">
              ⚠ Time-Loss Questions
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              Questions where you spent significantly more time than typical but
              did not gain the mark.
            </p>
            <div className="space-y-2">
              {timeLossQuestions.slice(0, expanded ? undefined : 5).map((q, idx) => (
                <div
                  key={`time-loss-q-${q.questionOrder}-${idx}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/30"
                >
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Q{q.questionOrder}
                  </span>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-gray-600 dark:text-gray-400">
                      Your time:{" "}
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        {formatTime(q.yourTime)}
                      </span>
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      Typical: {formatTime(q.typicalTime)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 font-semibold">
                      +{formatTime(q.timeLost)} lost
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Overthinking Patterns ── */}
        {overthinkingQuestions?.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-amber-600 dark:text-amber-400 mb-3">
              🔄 High Time-Investment Questions
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              Questions with multiple revisits, answer changes, or excessive
              time spent.
            </p>
            <div className="space-y-2">
              {overthinkingQuestions
                .slice(0, expanded ? undefined : 5)
                .map((q, idx) => (
                  <div
                    key={`overthinking-q-${q.questionOrder}-${idx}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30"
                  >
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Q{q.questionOrder}
                    </span>
                    <div className="flex items-center gap-3 text-xs flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold font-mono">
                        {q.visits} visits
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-semibold font-mono">
                        {q.answerChanges} changes
                      </span>
                      <span className="text-gray-600 dark:text-gray-400 font-semibold">
                        {formatTime(q.timeSpent)}
                      </span>
                      <span
                        className={`font-semibold ${
                          q.result === "Correct"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {q.result}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ── Expand/Collapse ── */}
        {(timeLossQuestions?.length > 5 ||
          overthinkingQuestions?.length > 5) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full text-center text-xs font-semibold text-primary hover:underline py-2 cursor-pointer"
          >
            {expanded ? "Show less" : "Show all details"}
          </button>
        )}
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="bg-gray-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
      <div className="text-sm font-extrabold text-gray-900 dark:text-gray-100 truncate">
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wide text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
        {label}
      </div>
    </div>
  );
}