// src/hooks/useQuestionTimer.js
// Core client-side hook for per-question timing, visit tracking, and answer changes.
// Runs entirely in local state. Syncs to server only on save/submit/navigation.

import { useState, useRef, useCallback, useEffect } from "react";

/**
 * @typedef {Object} QuestionTimingState
 * @property {number} totalTimeSpent - Accumulated milliseconds
 * @property {number} visitCount - Number of times question was opened
 * @property {number} answerChanges - Number of answer changes
 * @property {any} selectedOption - Current selected answer
 * @property {boolean} markedForReview - Review flag
 * @property {string} status - UNATTEMPTED | ATTEMPTED | MARKED | MARKED_ANSWERED
 */

export function useQuestionTimer({
  questions = [],         // Array of { id, order } for all test questions
  restoredState = {},     // Restored timing from server (on refresh)
  onSave,                 // Callback: (timingData) => void
  autoSaveInterval = 30000, // 30 seconds
} = {}) {
  // ── Core state: map of questionId → timing data ──
  const [timingMap, setTimingMap] = useState(() => {
    const initial = {};
    for (const q of questions) {
      const restored = restoredState[q.id];
      initial[q.id] = {
        totalTimeSpent: restored?.totalTimeSpent || 0,
        visitCount: restored?.visitCount || 0,
        answerChanges: restored?.answerChanges || 0,
        selectedOption: restored?.selectedOption ?? null,
        markedForReview: restored?.markedForReview || false,
        status: restored?.status || "UNATTEMPTED",
      };
    }
    return initial;
  });

  // ── Refs for active timing (not in state to avoid re-renders every ms) ──
  const currentQuestionRef = useRef(null);
  const sessionStartRef = useRef(null);
  const isPausedRef = useRef(false);
  const pausedAtRef = useRef(null);
  const accumulatedBeforePauseRef = useRef(0);

  // ── Active time tracking (total test active time) ──
  const testActiveTimeRef = useRef(0);
  const testSessionStartRef = useRef(Date.now());

  // ── Start timing a question ──
  const startQuestion = useCallback(
    (questionId) => {
      // Stop previous question timer
      if (currentQuestionRef.current && sessionStartRef.current) {
        stopCurrentSession();
      }

      currentQuestionRef.current = questionId;
      sessionStartRef.current = Date.now();
      isPausedRef.current = false;
      accumulatedBeforePauseRef.current = 0;

      // Increment visit count
      setTimingMap((prev) => {
        const q = prev[questionId];
        if (!q) return prev;
        return {
          ...prev,
          [questionId]: {
            ...q,
            visitCount: q.visitCount + 1,
          },
        };
      });
    },
    [] // stopCurrentSession is stable via ref
  );

  // ── Stop current question session and accumulate time ──
  const stopCurrentSession = useCallback(() => {
    const qId = currentQuestionRef.current;
    if (!qId || !sessionStartRef.current) return;

    let sessionTime;
    if (isPausedRef.current && pausedAtRef.current) {
      // Timer was paused (e.g., tab hidden)
      sessionTime =
        accumulatedBeforePauseRef.current +
        (pausedAtRef.current - sessionStartRef.current);
    } else {
      sessionTime = Date.now() - sessionStartRef.current;
    }

    setTimingMap((prev) => {
      const q = prev[qId];
      if (!q) return prev;
      return {
        ...prev,
        [qId]: {
          ...q,
          totalTimeSpent: q.totalTimeSpent + sessionTime,
        },
      };
    });

    currentQuestionRef.current = null;
    sessionStartRef.current = null;
  }, []);

  // ── Pause timer (tab hidden, blur) ──
  const pauseTimer = useCallback(() => {
    if (isPausedRef.current || !sessionStartRef.current) return;
    isPausedRef.current = true;
    pausedAtRef.current = Date.now();
    accumulatedBeforePauseRef.current =
      Date.now() - sessionStartRef.current;
  }, []);

  // ── Resume timer (tab visible, focus) ──
  const resumeTimer = useCallback(() => {
    if (!isPausedRef.current) return;
    isPausedRef.current = false;
    // Reset session start to now; accumulated time is preserved
    sessionStartRef.current = Date.now();
    pausedAtRef.current = null;
  }, []);

  // ── Record answer selection ──
  const setAnswer = useCallback((questionId, option) => {
    setTimingMap((prev) => {
      const q = prev[questionId];
      if (!q) return prev;

      const isChange =
        q.selectedOption !== null &&
        JSON.stringify(q.selectedOption) !== JSON.stringify(option);

      const newStatus =
        q.markedForReview ? "MARKED_ANSWERED" : "ATTEMPTED";

      return {
        ...prev,
        [questionId]: {
          ...q,
          selectedOption: option,
          answerChanges: isChange
            ? q.answerChanges + 1
            : q.answerChanges,
          status: newStatus,
        },
      };
    });
  }, []);

  // ── Toggle mark for review ──
  const toggleReview = useCallback((questionId) => {
    setTimingMap((prev) => {
      const q = prev[questionId];
      if (!q) return prev;

      const newMarked = !q.markedForReview;
      let newStatus = q.status;
      if (newMarked) {
        newStatus =
          q.selectedOption !== null ? "MARKED_ANSWERED" : "MARKED";
      } else {
        newStatus =
          q.selectedOption !== null ? "ATTEMPTED" : "UNATTEMPTED";
      }

      return {
        ...prev,
        [questionId]: {
          ...q,
          markedForReview: newMarked,
          status: newStatus,
        },
      };
    });
  }, []);

  // ── Get current elapsed time for active question (for live display) ──
  const getCurrentQuestionTime = useCallback(() => {
    const qId = currentQuestionRef.current;
    if (!qId) return 0;

    const base = timingMap[qId]?.totalTimeSpent || 0;
    let currentSession = 0;

    if (sessionStartRef.current) {
      if (isPausedRef.current && pausedAtRef.current) {
        currentSession = accumulatedBeforePauseRef.current;
      } else {
        currentSession = Date.now() - sessionStartRef.current;
      }
    }

    return base + currentSession;
  }, [timingMap]);

  // ── Get all timing data formatted for server ──
  const getTimingData = useCallback(() => {
    // Flush current session before exporting
    const qId = currentQuestionRef.current;
    let flushTime = 0;
    if (qId && sessionStartRef.current) {
      if (isPausedRef.current && pausedAtRef.current) {
        flushTime = accumulatedBeforePauseRef.current;
      } else {
        flushTime = Date.now() - sessionStartRef.current;
      }
    }

    return Object.entries(timingMap).map(([questionId, data]) => ({
      questionId,
      questionOrder:
        questions.find((q) => q.id === questionId)?.order || 0,
      totalTimeSpent:
        data.totalTimeSpent + (questionId === qId ? flushTime : 0),
      visitCount: data.visitCount,
      answerChanges: data.answerChanges,
      selectedOption: data.selectedOption,
      markedForReview: data.markedForReview,
      status: data.status,
    }));
  }, [timingMap, questions]);

  // ── Get total active test time ──
  const getActiveTime = useCallback(() => {
    return Date.now() - testSessionStartRef.current;
  }, []);

  // ── Visibility change handler (pause/resume on tab switch) ──
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        pauseTimer();
      } else {
        resumeTimer();
      }
    };

    const handleBlur = () => pauseTimer();
    const handleFocus = () => resumeTimer();

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, [pauseTimer, resumeTimer]);

  // ── Auto-save interval ──
  useEffect(() => {
    if (!onSave) return;

    const interval = setInterval(() => {
      onSave({
        timingData: getTimingData(),
        activeTime: getActiveTime(),
      });
    }, autoSaveInterval);

    return () => clearInterval(interval);
  }, [onSave, getTimingData, getActiveTime, autoSaveInterval]);

  // ── Cleanup on unmount: flush current session ──
  useEffect(() => {
    return () => {
      stopCurrentSession();
    };
  }, [stopCurrentSession]);

  return {
    timingMap,
    startQuestion,
    stopCurrentSession,
    pauseTimer,
    resumeTimer,
    setAnswer,
    toggleReview,
    getCurrentQuestionTime,
    getTimingData,
    getActiveTime,
  };
}