// src/components/tests/analytics/PerformanceRadar.jsx
"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <div className="font-bold text-gray-700 dark:text-gray-200 mb-1">{data.subject}</div>
      <div className="flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
        <span className="text-gray-600 dark:text-gray-400">Accuracy:</span>
        <span className="font-extrabold text-gray-900 dark:text-gray-100">{data.accuracy}%</span>
      </div>
    </div>
  );
}

export default function PerformanceRadar({ sectionStats }) {
  if (!sectionStats || sectionStats.length < 3) return null;

  const data = sectionStats.map((s) => ({
    subject: s.section.name,
    accuracy: s.accuracy,
    fullMark: 100,
  }));

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 select-none">
      <h3 className="font-heading text-lg font-bold mb-2">Section Performance</h3>
      <p className="text-xs text-gray-500 mb-6">Accuracy across each section (%)</p>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="w-full md:w-1/2 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
              <PolarGrid stroke="rgba(148,163,184,0.3)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "currentColor", fontSize: 12, fontWeight: 600 }}
                className="text-gray-600 dark:text-gray-400"
              />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="Accuracy"
                dataKey="accuracy"
                stroke="#2563eb"
                fill="rgba(37, 99, 235, 0.2)"
                fillOpacity={1}
                strokeWidth={2}
                dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
              />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend listing */}
        <div className="flex-1 space-y-2 w-full">
          {sectionStats.map((s) => (
            <div
              key={`legend-stat-${s.section.id}`}
              className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-slate-800/50"
            >
              <span className="text-sm font-semibold">{s.section.name}</span>
              <span className={`text-sm font-extrabold ${
                s.accuracy >= 75 ? "text-green-600" : s.accuracy >= 50 ? "text-yellow-600" : "text-red-600"
              }`}>
                {s.accuracy}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}