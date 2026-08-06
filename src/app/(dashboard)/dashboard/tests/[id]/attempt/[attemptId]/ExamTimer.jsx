"use client";

import { useState, useEffect, useRef } from "react";

export default function ExamTimer({ initialSeconds, onTimeUp }) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const deadlineRef = useRef(Date.now() + initialSeconds * 1000);
  const calledUp = useRef(false);
  const workerRef = useRef(null);

  useEffect(() => {
    deadlineRef.current = Date.now() + initialSeconds * 1000;

    // ─── Web Worker for background accuracy ─────────────
    const workerCode = `
      let deadline = null;
      let interval = null;

      self.onmessage = function(e) {
        if (e.data.type === 'start') {
          deadline = e.data.deadline;
          if (interval) clearInterval(interval);
          interval = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            self.postMessage({ remaining });
            if (remaining <= 0) {
              clearInterval(interval);
            }
          }, 500);
        }
        if (e.data.type === 'stop') {
          if (interval) clearInterval(interval);
        }
      };
    `;

    try {
      const blob = new Blob([workerCode], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      workerRef.current = new Worker(url);

      workerRef.current.onmessage = (e) => {
        const { remaining } = e.data;
        setSeconds(remaining);

        if (remaining <= 0 && !calledUp.current) {
          calledUp.current = true;
          onTimeUp();
        }
      };

      workerRef.current.postMessage({
        type: "start",
        deadline: deadlineRef.current,
      });

      URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback: setTimeout chain with Date.now()
      const fallbackTick = () => {
        const remaining = Math.max(
          0,
          Math.ceil((deadlineRef.current - Date.now()) / 1000),
        );
        setSeconds(remaining);

        if (remaining <= 0) {
          if (!calledUp.current) {
            calledUp.current = true;
            onTimeUp();
          }
          return;
        }

        setTimeout(fallbackTick, 500);
      };
      fallbackTick();
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.postMessage({ type: "stop" });
        workerRef.current.terminate();
      }
    };
  }, []);

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const isWarning = seconds < 300;
  const isDanger = seconds < 60;

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono font-bold text-sm border ${
        isDanger
          ? "bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 animate-pulse"
          : isWarning
            ? "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-300 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400"
            : "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300"
      }`}
    >
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      {hours > 0
        ? `${pad(hours)}:${pad(mins)}:${pad(secs)}`
        : `${pad(mins)}:${pad(secs)}`}
    </div>
  );
}
