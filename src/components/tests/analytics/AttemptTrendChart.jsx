"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Dot,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="font-extrabold text-primary text-lg">
        {payload[0].value}%
      </div>
    </div>
  );
}

function CustomDot(props) {
  const { cx, cy, payload } = props;
  const isLatest = payload?.isLatest;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={isLatest ? 7 : 5}
      fill={isLatest ? "#2563eb" : "#93c5fd"}
      stroke="white"
      strokeWidth={2}
    />
  );
}

export default function AttemptTrendChart({ previousAttempts, currentPercent, totalMarks }) {
  if (!previousAttempts?.length) return null;

  // Build series: old attempts (oldest first) + current attempt
  const allAttempts = [
    ...previousAttempts
      .slice()
      .reverse()
      .map((a, idx) => ({
        label: `Attempt ${idx + 1}`,
        score: Math.round((a.score / totalMarks) * 100 * 10) / 10,
        date: new Date(a.submittedAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        isLatest: false,
      })),
    {
      label: `Attempt ${previousAttempts.length + 1}`,
      score: Math.round(currentPercent * 10) / 10,
      date: "Today",
      isLatest: true,
    },
  ];

  const minScore = Math.max(0, Math.min(...allAttempts.map((a) => a.score)) - 10);
  const maxScore = Math.min(100, Math.max(...allAttempts.map((a) => a.score)) + 10);

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-1">Attempt Trend</h3>
      <p className="text-xs text-gray-500 mb-5">
        Your score progression across {allAttempts.length} attempt
        {allAttempts.length > 1 ? "s" : ""}
      </p>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={allAttempts} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(148,163,184,0.2)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fontWeight: 600, fill: "currentColor" }}
            className="text-gray-500"
          />
          <YAxis
            domain={[minScore, maxScore]}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: "currentColor" }}
            className="text-gray-400"
            width={38}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={50}
            stroke="rgba(148,163,184,0.35)"
            strokeDasharray="4 4"
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#2563eb"
            strokeWidth={3}
            dot={<CustomDot />}
            activeDot={{ r: 8, fill: "#2563eb", stroke: "white", strokeWidth: 2 }}
            animationDuration={900}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Improvement badge */}
      {allAttempts.length >= 2 && (() => {
        const first = allAttempts[0].score;
        const last = allAttempts[allAttempts.length - 1].score;
        const diff = last - first;
        return (
          <div className={`mt-4 text-center text-xs font-bold px-4 py-2 rounded-xl inline-block ${
            diff > 0
              ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
              : diff < 0
                ? "bg-red-50 dark:bg-red-950/20 text-red-600"
                : "bg-gray-50 dark:bg-slate-800 text-gray-500"
          }`}>
            {diff > 0 ? `📈 +${diff.toFixed(1)}%` : diff < 0 ? `📉 ${diff.toFixed(1)}%` : "➖ No change"} since first attempt
          </div>
        );
      })()}
    </div>
  );
}
