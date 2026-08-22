// src/hooks/useViolationTracker.js
"use client";

import { useRef, useCallback, useEffect } from "react";

export function useViolationTracker({
  testId,
  attemptId,
  enabled = true,
  onViolation,
} = {}) {
  const violationsRef = useRef({
    TAB_SWITCH: 0,
    VISIBILITY_HIDDEN: 0,
    FULLSCREEN_EXIT: 0,
    WINDOW_BLUR: 0,
  });

  const flushQueueRef = useRef([]);
  const flushTimeoutRef = useRef(null);

  // ── Debounced server flush ──
  const debouncedFlush = useCallback(() => {
    if (flushTimeoutRef.current) return;

    flushTimeoutRef.current = setTimeout(async () => {
      flushTimeoutRef.current = null;
      const queue = [...flushQueueRef.current];
      flushQueueRef.current = [];

      if (!queue.length || !attemptId || !testId) return;

      for (const event of queue) {
        try {
          await fetch(
            `/api/tests/${testId}/attempt/${attemptId}/violation`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(event),
            }
          );
        } catch (err) {
          // If network fails, re-queue silently
          flushQueueRef.current.push(event);
        }
      }
    }, 1500);
  }, [testId, attemptId]);

  // ── Log a violation locally and queue for server sync ──
  const logViolation = useCallback(
    (type, metadata = null) => {
      if (!enabled || !attemptId) return;

      violationsRef.current[type] =
        (violationsRef.current[type] || 0) + 1;

      flushQueueRef.current.push({ type, metadata });

      if (onViolation) {
        onViolation(type, violationsRef.current[type]);
      }

      debouncedFlush();
    },
    [enabled, attemptId, onViolation, debouncedFlush]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (flushTimeoutRef.current) {
        clearTimeout(flushTimeoutRef.current);
      }
    };
  }, []);

  return {
    logViolation,
    getViolations: () => ({ ...violationsRef.current }),
  };
}