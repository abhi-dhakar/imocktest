"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <div className="font-bold text-gray-700 dark:text-gray-200 mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.fill }} />
          <span className="text-gray-600 dark:text-gray-400">{p.name}:</span>
          <span className="font-extrabold text-gray-900 dark:text-gray-100">{p.value.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

export default function ComparisonBarChart({ percent, topperStats }) {
  if (!topperStats) return null;

  const data = [
    {
      name: "You",
      score: Math.round(percent * 10) / 10,
      isYou: true,
    },
    {
      name: "Average",
      score: Math.round(topperStats.avgPercent * 10) / 10,
      isYou: false,
    },
    {
      name: "Topper",
      score: Math.round(topperStats.topPercent * 10) / 10,
      isYou: false,
    },
  ];

  const barColors = {
    You: "#2563eb",
    Average: "#94a3b8",
    Topper: "#f59e0b",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-1">You vs Others</h3>
      <p className="text-xs text-gray-500 mb-5">
        Score comparison across {topperStats.totalUsers} student attempts
      </p>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={52} barCategoryGap="30%">
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(148,163,184,0.2)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fontWeight: 700, fill: "currentColor" }}
            className="text-gray-600 dark:text-gray-400"
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: "currentColor" }}
            className="text-gray-400"
            width={38}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(148,163,184,0.08)" }}
          />
          <Bar dataKey="score" name="Score" radius={[8, 8, 0, 0]} animationDuration={800}>
            {data.map((entry) => (
              <Cell
                key={`bar-${entry.name}`}
                fill={barColors[entry.name]}
                opacity={entry.name === "You" ? 1 : 0.7}
              />
            ))}
          </Bar>
          {/* Pass/fail reference line at 33% */}
          <ReferenceLine
            y={50}
            stroke="rgba(148,163,184,0.4)"
            strokeDasharray="4 4"
            label={{ value: "50%", position: "right", fontSize: 10, fill: "#94a3b8" }}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Legend row */}
      <div className="mt-4 flex items-center justify-center gap-5">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full flex-shrink-0"
              style={{ background: barColors[d.name] }}
            />
            <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
              {d.name}
            </span>
            <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200">
              {d.score}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
