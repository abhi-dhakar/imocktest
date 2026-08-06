"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TestInstructionsClient({
  test,
  canAttempt,
  hasInProgress,
}) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!agreed) {
      setError("Please agree to the instructions before starting");
      return;
    }

    setError("");
    setStarting(true);

    try {
      const res = await fetch(`/api/tests/${test.id}/start`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to start test");
      }

      router.push(`/dashboard/tests/${test.id}/attempt/${data.attempt.id}`);
    } catch (err) {
      setError(err.message);
      setStarting(false);
    }
  };

  if (hasInProgress) return null;

  if (!canAttempt) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl p-6 text-center">
        <div className="text-3xl mb-2">🚫</div>
        <h3 className="font-bold text-red-800 dark:text-red-400">
          Maximum attempts reached
        </h3>
        <p className="text-sm text-red-700 dark:text-red-500 mt-1">
          You have used all your attempts for this test.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      {/* Agreement */}
      <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl bg-gray-50 dark:bg-slate-800/50 mb-4">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded cursor-pointer"
        />
        <div className="text-sm">
          <div className="font-semibold">
            I have read all the instructions carefully
          </div>
          <div className="text-gray-500 mt-0.5">
            I agree that once I start the test, the timer will begin and cannot
            be paused.
          </div>
        </div>
      </label>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5 mb-4">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleStart}
          disabled={starting || !agreed}
          className="flex-1 bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-lg shadow-lg shadow-primary/20"
        >
          {starting ? "Starting..." : "Start Test →"}
        </button>
      </div>

      <p className="text-xs text-center text-gray-500 mt-3">
        Test will open in fullscreen mode for the best experience
      </p>
    </div>
  );
}
