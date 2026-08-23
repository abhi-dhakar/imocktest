"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = {
  Correct: "#22c55e",
  Wrong: "#ef4444",
  Skipped: "#94a3b8",
};

const RADIAN = Math.PI / 180;

function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      className="text-xs font-extrabold"
      style={{ fontSize: 13, fontWeight: 800 }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
      <span className="font-bold" style={{ color: COLORS[name] }}>
        {name}
      </span>
      <span className="ml-2 font-extrabold text-gray-900 dark:text-gray-100">
        {value} questions
      </span>
    </div>
  );
}

export default function AnswerPieChart({ correct, wrong, skipped, total }) {
  const data = [
    { name: "Correct", value: correct },
    { name: "Wrong", value: wrong },
    { name: "Skipped", value: skipped },
  ].filter((d) => d.value > 0);

  if (!data.length) return null;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <h3 className="font-heading text-lg font-bold mb-1">Answer Breakdown</h3>
      <p className="text-xs text-gray-500 mb-4">
        Distribution of your {total} responses
      </p>

      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={105}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={CustomLabel}
            animationBegin={0}
            animationDuration={900}
          >
            {data.map((entry) => (
              <Cell
                key={`cell-${entry.name}`}
                fill={COLORS[entry.name]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={10}
            formatter={(value, entry) => (
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                {value} ({entry.payload.value})
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Centre label */}
      <div className="mt-2 flex justify-center gap-6 text-center">
        <div>
          <div className="text-2xl font-extrabold text-green-600">{correct}</div>
          <div className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">Correct</div>
        </div>
        <div className="w-px bg-gray-200 dark:bg-slate-700" />
        <div>
          <div className="text-2xl font-extrabold text-red-500">{wrong}</div>
          <div className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">Wrong</div>
        </div>
        <div className="w-px bg-gray-200 dark:bg-slate-700" />
        <div>
          <div className="text-2xl font-extrabold text-slate-400">{skipped}</div>
          <div className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">Skipped</div>
        </div>
      </div>
    </div>
  );
}
