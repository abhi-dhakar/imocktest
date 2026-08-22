// src/components/tests/analytics/PerformanceRadar.jsx
"use client";

export default function PerformanceRadar({ sectionStats }) {
  if (!sectionStats || sectionStats.length < 3) return null;

  const size = 300;
  const center = size / 2;
  const maxRadius = size / 2 - 40;
  const numAxes = sectionStats.length;
  const angleStep = (Math.PI * 2) / numAxes;

  const points = sectionStats.map((s, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const value = s.accuracy / 100;
    const r = value * maxRadius;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r,
      labelX: center + Math.cos(angle) * (maxRadius + 20),
      labelY: center + Math.sin(angle) * (maxRadius + 20),
      accuracy: s.accuracy,
      name: s.section.name,
    };
  });

  const pathD =
    points.map((p, i) => (i === 0 ? "M" : "L") + `${p.x},${p.y}`).join(" ") +
    " Z";

  const rings = [0.25, 0.5, 0.75, 1].map((r) => r * maxRadius);

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 select-none">
      <h3 className="font-heading text-lg font-bold mb-2">Section Performance</h3>
      <p className="text-xs text-gray-500 mb-6">Accuracy across each section (%)</p>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <svg width={size} height={size} className="flex-shrink-0">
          {/* Grid Rings */}
          {rings.map((r, i) => (
            <circle
              key={`radar-ring-${i}`}
              cx={center}
              cy={center}
              r={r}
              fill="none"
              stroke="currentColor"
              className="text-gray-200 dark:text-slate-700"
              strokeWidth="1"
            />
          ))}

          {/* Grid Axes */}
          {points.map((p, i) => {
            const angle = angleStep * i - Math.PI / 2;
            const axisX = center + Math.cos(angle) * maxRadius;
            const axisY = center + Math.sin(angle) * maxRadius;
            return (
              <line
                key={`radar-axis-${i}`}
                x1={center}
                y1={center}
                x2={axisX}
                y2={axisY}
                stroke="currentColor"
                className="text-gray-200 dark:text-slate-700"
                strokeWidth="1"
              />
            );
          })}

          {/* Polygon area */}
          <path
            d={pathD}
            fill="rgba(37, 99, 235, 0.2)"
            stroke="#2563eb"
            strokeWidth="2"
          />

          {/* Vertices */}
          {points.map((p, i) => (
            <circle
              key={`radar-vertex-${i}`}
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#2563eb"
              stroke="white"
              strokeWidth="2"
            />
          ))}

          {/* Axis labels */}
          {points.map((p, i) => (
            <text
              key={`radar-label-${i}`}
              x={p.labelX}
              y={p.labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-xs font-bold fill-gray-700 dark:fill-gray-300"
            >
              {p.name}
            </text>
          ))}
        </svg>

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