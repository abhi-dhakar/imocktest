"use client";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <div className="font-bold text-gray-700 dark:text-gray-200 mb-1">
        Range: {data.range}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-600 dark:text-gray-400">Students:</span>
        <span className="font-extrabold text-gray-900 dark:text-gray-100">
          {data.count}
        </span>
      </div>
      {data.isUser && (
        <div className="mt-1 text-xs font-bold text-primary uppercase tracking-wide">
          Your Score Range
        </div>
      )}
    </div>
  );
}

export default function ScoreDistributionChart({ distribution, userPercent }) {
  if (!distribution?.length) return null;

  const data = distribution.map((d) => ({
    ...d,
    isUser: userPercent >= d.min && userPercent < d.max,
  }));

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-2">
        Score Distribution
      </h3>
      <p className="text-xs text-gray-500 mb-6">
        How students scored on this test — your bucket is highlighted
      </p>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 20, right: 0, bottom: 0, left: 0 }} barCategoryGap="10%">
          <XAxis
            dataKey="range"
            axisLine={false}
            tickLine={false}
            tick={({ x, y, payload }) => {
              const item = data.find((d) => d.range === payload.value);
              const isUser = item?.isUser;
              return (
                <text
                  x={x}
                  y={y + 12}
                  textAnchor="middle"
                  fill={isUser ? "#2563eb" : "#64748b"}
                  fontSize={10}
                  fontWeight={isUser ? 800 : 600}
                >
                  {payload.value}
                </text>
              );
            }}
          />
          <Tooltip cursor={{ fill: "rgba(148,163,184,0.08)" }} content={<CustomTooltip />} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={800}>
            {data.map((entry) => (
              <Cell
                key={`cell-${entry.range}`}
                fill={entry.isUser ? "#2563eb" : "#cbd5e1"}
              />
            ))}
            <LabelList
              dataKey="count"
              position="top"
              fill="#475569"
              fontSize={11}
              fontWeight={700}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}