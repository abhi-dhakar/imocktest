"use client";

import { useState, useEffect, useRef } from "react";

export default function ExamTimer({ initialSeconds, onTimeUp }) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const deadlineRef = useRef(Date.now() + initialSeconds * 1000);
  const calledUp = useRef(false);
  const workerRef = useRef(null);

  useEffect(() => {
    deadlineRef.current = Date.now() + initialSeconds * 1000;

    // Web Worker for background accuracy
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
      // Fallback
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

  const pad = (n) => String(n).padStart(2, "0");
  const formattedTime =
    hours > 0
      ? `${pad(hours)}:${pad(mins)}:${pad(secs)}`
      : `${pad(mins)}:${pad(secs)}`;

  return (
    <div className="flex items-center gap-2 bg-[#0f172a]/90 text-white border border-slate-700/60 px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold tracking-wide shadow-inner">
      <svg
        className="h-4 w-4 text-amber-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span className="text-slate-200">Time Left:</span>
      <span className="text-amber-400 font-mono font-bold text-sm tracking-wider">
        {formattedTime}
      </span>
    </div>
  );
}
