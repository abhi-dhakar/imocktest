"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <div className="font-bold text-gray-700 dark:text-gray-200 mb-2 border-b border-gray-100 dark:border-slate-700 pb-1">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: p.fill }}
              />
              <span className="text-gray-600 dark:text-gray-400 capitalize">
                {p.name}:
              </span>
            </div>
            <span className="font-extrabold text-gray-900 dark:text-gray-100">
              {p.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SectionBreakdownChart({ sectionStats }) {
  if (!sectionStats || sectionStats.length === 0) return null;

  const data = sectionStats.map((s) => ({
    name: s.section.name,
    Correct: s.correct,
    Wrong: s.wrong,
    Skipped: s.skipped,
    total: s.totalQuestions,
  }));

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-1">
        Questions by Section
      </h3>
      <p className="text-xs text-gray-500 mb-6">
        Distribution of correct, wrong, and skipped questions per section
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, bottom: 20, left: -20 }}
          barSize={40}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(148,163,184,0.2)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fontWeight: 600, fill: "currentColor" }}
            className="text-gray-600 dark:text-gray-400"
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "currentColor" }}
            className="text-gray-400"
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(148,163,184,0.08)" }} />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            wrapperStyle={{ fontSize: "12px", fontWeight: 600 }}
          />
          <Bar
            dataKey="Correct"
            stackId="a"
            fill="#22c55e"
            radius={[0, 0, 4, 4]}
            animationDuration={800}
          />
          <Bar
            dataKey="Wrong"
            stackId="a"
            fill="#ef4444"
            animationDuration={800}
          />
          <Bar
            dataKey="Skipped"
            stackId="a"
            fill="#94a3b8"
            radius={[4, 4, 0, 0]}
            animationDuration={800}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
