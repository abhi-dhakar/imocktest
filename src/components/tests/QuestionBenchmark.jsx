// src/components/tests/QuestionBenchmark.jsx
"use client";

import { useState, useEffect } from "react";

export default function QuestionBenchmark({
  getCurrentTimeMs, // ── Callback prop instead of state value
  benchmark,
  hasAnswered = false,
  mode = "live",
}) {
  const [displayTime, setDisplayTime] = useState(0);

  useEffect(() => {
    if (typeof getCurrentTimeMs !== "function") return;

    setDisplayTime(getCurrentTimeMs()); // initial run

    if (mode !== "live") return;

    const interval = setInterval(() => {
      setDisplayTime(getCurrentTimeMs());
    }, 1000); // ticks once per second directly in local component state

    return () => clearInterval(interval);
  }, [getCurrentTimeMs, mode]);

  // Always show user time; only hide peer median if benchmark is unavailable or has insufficient data
  const hasPeerData = benchmark && benchmark.medianTime && benchmark.attemptCount >= 30;

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const diffMs = hasPeerData ? displayTime - benchmark.medianTime : 0;
  const isSlower = diffMs > 0;
  const isSignificant = hasPeerData
    ? Math.abs(diffMs) > benchmark.medianTime * 0.3
    : false;


  if (mode === "live") {
    return (
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 opacity-80 mt-1 select-none">
        <span>⏱ {formatTime(displayTime)}</span>
        {hasPeerData && (
          <>
            <span className="text-gray-300 dark:text-slate-600">|</span>
            <span>Typical ~{formatTime(benchmark.medianTime)}</span>
            {isSignificant && isSlower && (
              <span className="text-amber-500 dark:text-amber-400 ml-1">
                slightly slower
              </span>
            )}
          </>
        )}
      </div>
    );
  }

  return null;
}