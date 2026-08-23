"use client";

export default function CircularProgress({
  percent,
  size = 200,
  strokeWidth = 12,
  trackColor = "rgba(0,0,0,0.1)",
  progressColor = "#2563eb",
  label,
  sublabel,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safePct = Math.min(Math.max(percent ?? 0, 0), 100);
  const offset = circumference - (safePct / 100) * circumference;


  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-3xl font-extrabold">{label}</div>
        {sublabel && (
          <div className="text-xs uppercase tracking-wider opacity-70 mt-1">
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
}