"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

import QuestionDisplay from "./QuestionDisplay";
import QuestionPalette from "./QuestionPalette";
import ExamTimer from "./ExamTimer";
import SubmitModal from "./SubmitModal";
import ThemeToggle from "@/components/ThemeToggle";

export default function ExamClient({
  test,
  attempt,
  questions,
  timeRemainingSeconds,
  savedResponses,
}) {
  const router = useRouter();

  // ─── State ───────────────────────────────────────────────
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(savedResponses.answers || {});
  const [markedForReview, setMarkedForReview] = useState(
    new Set(savedResponses.markedForReview || []),
  );
  const [visited, setVisited] = useState(new Set(savedResponses.visited || []));
  const [showPalette, setShowPalette] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [error, setError] = useState("");

  // Anti-cheat states
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [violationMessage, setViolationMessage] = useState("");
  const [violationCountdown, setViolationCountdown] = useState(10);
  const [examStarted, setExamStarted] = useState(false);
  const [showEntryScreen, setShowEntryScreen] = useState(true);

  // ═══ KEY FIX: Use deadline timestamp instead of interval counter ═══
  const violationDeadlineRef = useRef(null);
  const violationRafRef = useRef(null);
  const forceSubmitCalledRef = useRef(false);

  const saveTimeoutRef = useRef(null);
  const currentQuestion = questions[currentIndex];

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Disable right-click, copy, dev tools, shortcuts
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    const handleCopy = (e) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e) => {
      if (e.key === "F12") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.shiftKey && e.key === "I") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.shiftKey && e.key === "J") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.shiftKey && e.key === "C") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.key === "u") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.key === "p") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.key === "a") {
        e.preventDefault();
        return false;
      }
      if (e.ctrlKey && e.key === "c") {
        e.preventDefault();
        return false;
      }
      if (e.altKey && e.key === "Tab") {
        e.preventDefault();
        return false;
      }
      if (e.key === "Meta" || e.key === "OS") {
        e.preventDefault();
        return false;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        enterFullscreen();
        return false;
      }
    };

    const handleSelectStart = (e) => {
      if (e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        return false;
      }
    };

    const handleDragStart = (e) => {
      e.preventDefault();
      return false;
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCopy);
    document.addEventListener("paste", handleCopy);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCopy);
      document.removeEventListener("paste", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Detect DevTools open
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;

    const detectDevTools = () => {
      const threshold = 160;
      const widthDiff = window.outerWidth - window.innerWidth > threshold;
      const heightDiff = window.outerHeight - window.innerHeight > threshold;

      if (widthDiff || heightDiff) {
        triggerViolation("Developer tools detected! Close them immediately.");
      }
    };

    const interval = setInterval(detectDevTools, 1000);
    return () => clearInterval(interval);
  }, [examStarted]);

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Prevent leaving - show browser native dialog
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue =
        "Your test is in progress! If you leave, your test will be auto-submitted.";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [examStarted]);

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Mouse leave detection - warn BEFORE they switch
  // ═══════════════════════════════════════════════════════════
  //   useEffect(() => {
  //     if (!examStarted) return;

  //     const handleMouseLeave = (e) => {
  //       // Mouse moved to top of screen (likely going to address bar/tabs)
  //       if (e.clientY <= 0) {
  //         if (!showViolationModal) {
  //           setTabSwitchCount((prev) => prev + 1);
  //           triggerViolation(
  //             "You are trying to leave the test! Return immediately or your test will be auto-submitted.",
  //           );
  //         }
  //       }
  //     };

  //     document.addEventListener("mouseleave", handleMouseLeave);
  //     return () => document.removeEventListener("mouseleave", handleMouseLeave);
  //   }, [examStarted, showViolationModal]);

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Tab/Window switch detection (fires after switch)
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
        triggerViolation(
          "You switched away from the test! Your test will be automatically submitted.",
        );
      }
    };

    const handleWindowBlur = () => {
      // Don't double-count if violation modal is already showing
      if (!showViolationModal) {
        setTabSwitchCount((prev) => prev + 1);
        triggerViolation(
          "Window lost focus! Your test will be automatically submitted.",
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [examStarted, showViolationModal]);

  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Keyboard shortcuts that might switch context
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;

    const handleKeyDown = (e) => {
      // Alt+Tab (can't block but detect intent)
      if (e.altKey && e.key === "Tab") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation(
            "Alt+Tab detected! Do not switch windows during the test.",
          );
        }
        return false;
      }

      // Ctrl+Tab (switch browser tab)
      if (e.ctrlKey && e.key === "Tab") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation(
            "Tab switching detected! Do not switch tabs during the test.",
          );
        }
        return false;
      }

      // Ctrl+W (close tab)
      if (e.ctrlKey && e.key === "w") {
        e.preventDefault();
        if (!showViolationModal) {
          triggerViolation(
            "You tried to close the tab! Your test will be auto-submitted.",
          );
        }
        return false;
      }

      // Ctrl+T (new tab)
      if (e.ctrlKey && e.key === "t") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation("New tab attempt detected! Stay on this page.");
        }
        return false;
      }

      // Ctrl+N (new window)
      if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation("New window attempt detected! Stay on this page.");
        }
        return false;
      }

      // Windows/Super key
      if (e.key === "Meta" || e.key === "OS") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation("System key detected! Do not minimize the window.");
        }
        return false;
      }

      // Print Screen
      if (e.key === "PrintScreen") {
        e.preventDefault();
        if (!showViolationModal) {
          setTabSwitchCount((prev) => prev + 1);
          triggerViolation(
            "Screenshot attempt detected! Screenshots are not allowed.",
          );
        }
        return false;
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [examStarted, showViolationModal]);
  // ═══════════════════════════════════════════════════════════
  // ANTI-CHEAT: Fullscreen exit detection
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && examStarted) {
        triggerViolation(
          "You exited fullscreen mode! Your test will be automatically submitted.",
        );
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [examStarted]);

  // ═══════════════════════════════════════════════════════════
  // VIOLATION TIMER: Uses Date.now() deadline - NEVER FREEZES
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!showViolationModal || !violationDeadlineRef.current) return;

    // Cancel any existing animation frame
    if (violationRafRef.current) {
      cancelAnimationFrame(violationRafRef.current);
    }

    const tick = () => {
      const now = Date.now();
      const deadline = violationDeadlineRef.current;

      if (!deadline) return;

      const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
      setViolationCountdown(remaining);

      if (remaining <= 0) {
        // Time's up - force submit
        if (!forceSubmitCalledRef.current) {
          forceSubmitCalledRef.current = true;
          forceSubmit();
        }
        return;
      }

      // Keep ticking using requestAnimationFrame + setTimeout combo
      // This ensures it works even when tab is hidden
      violationRafRef.current = requestAnimationFrame(() => {
        // setTimeout as fallback when rAF is throttled
      });

      // setTimeout runs even in background (with 1s minimum in hidden tabs)
      setTimeout(tick, 200);
    };

    tick();

    return () => {
      if (violationRafRef.current) {
        cancelAnimationFrame(violationRafRef.current);
      }
    };
  }, [showViolationModal]);

  // ═══════════════════════════════════════════════════════════
  // BACKUP: Worker-based timer that runs in background
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!showViolationModal || !violationDeadlineRef.current) return;

    // Create inline Web Worker for background countdown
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
          }, 200);
        }
        if (e.data.type === 'stop') {
          if (interval) clearInterval(interval);
        }
      };
    `;

    let worker = null;

    try {
      const blob = new Blob([workerCode], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      worker = new Worker(url);

      worker.onmessage = (e) => {
        const { remaining } = e.data;
        setViolationCountdown(remaining);

        if (remaining <= 0 && !forceSubmitCalledRef.current) {
          forceSubmitCalledRef.current = true;
          forceSubmit();
        }
      };

      worker.postMessage({
        type: "start",
        deadline: violationDeadlineRef.current,
      });

      URL.revokeObjectURL(url);
    } catch (err) {
      // Web Worker not supported, fall back to setTimeout chain
      console.log("Worker fallback active");
    }

    return () => {
      if (worker) {
        worker.postMessage({ type: "stop" });
        worker.terminate();
      }
    };
  }, [showViolationModal]);

  // ═══════════════════════════════════════════════════════════
  // Trigger violation - sets a DEADLINE timestamp
  // ═══════════════════════════════════════════════════════════
  const triggerViolation = (message) => {
    // Don't stack violations
    if (showViolationModal) return;

    forceSubmitCalledRef.current = false;
    violationDeadlineRef.current = Date.now() + 10000; // 10 seconds from NOW
    setViolationMessage(message);
    setViolationCountdown(10);
    setShowViolationModal(true);
  };

  const dismissViolation = () => {
    violationDeadlineRef.current = null;
    forceSubmitCalledRef.current = false;

    if (violationRafRef.current) {
      cancelAnimationFrame(violationRafRef.current);
    }

    setShowViolationModal(false);
    enterFullscreen();
  };

  // ═══════════════════════════════════════════════════════════
  // Fullscreen management
  // ═══════════════════════════════════════════════════════════
  const enterFullscreen = async () => {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      }
    } catch (err) {
      console.log("Fullscreen not supported");
    }
  };

  const handleStartExam = async () => {
    await enterFullscreen();
    setExamStarted(true);
    setShowEntryScreen(false);
  };

  // ─── Mark current as visited ─────────────────────────────
  useEffect(() => {
    if (currentQuestion) {
      setVisited((prev) => new Set([...prev, currentQuestion.id]));
    }
  }, [currentIndex, currentQuestion]);

  // ─── Auto-save every 30s ─────────────────────────────────
  const saveAnswers = useCallback(
    async (force = false) => {
      if (!force && isSaving) return;

      setIsSaving(true);
      try {
        await fetch(`/api/tests/${test.id}/attempt/${attempt.id}/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers,
            markedForReview: [...markedForReview],
            visited: [...visited],
          }),
        });
        setLastSaved(new Date());
      } catch (err) {
        console.error("Auto-save failed:", err);
      } finally {
        setIsSaving(false);
      }
    },
    [answers, markedForReview, visited, test.id, attempt.id, isSaving],
  );

  useEffect(() => {
    if (!examStarted) return;
    const interval = setInterval(() => saveAnswers(), 30000);
    return () => clearInterval(interval);
  }, [saveAnswers, examStarted]);

  // ─── Keyboard navigation ──────────────────────────────────
  useEffect(() => {
    if (!examStarted) return;

    const handleKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
        return;
      if (e.key === "ArrowRight")
        setCurrentIndex((p) => Math.min(p + 1, questions.length - 1));
      if (e.key === "ArrowLeft") setCurrentIndex((p) => Math.max(p - 1, 0));
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [questions.length, examStarted]);

  // ─── Answer handler ───────────────────────────────────────
  const handleAnswer = (questionId, answer) => {
    setAnswers((prev) => {
      if (answer === null || answer === undefined || answer === "") {
        const newAnswers = { ...prev };
        delete newAnswers[questionId];
        return newAnswers;
      }
      return { ...prev, [questionId]: answer };
    });
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) newSet.delete(questionId);
      else newSet.add(questionId);
      return newSet;
    });
  };

  const clearAnswer = (questionId) => {
    handleAnswer(questionId, null);
  };

  const goToQuestion = (index) => {
    setCurrentIndex(index);
    if (window.innerWidth < 1024) setShowPalette(false);
  };

  const goNext = () => {
    saveAnswers();
    setCurrentIndex((p) => Math.min(p + 1, questions.length - 1));
  };

  const goPrev = () => {
    setCurrentIndex((p) => Math.max(p - 1, 0));
  };

  // ─── Submit handler ───────────────────────────────────────
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch(
        `/api/tests/${test.id}/attempt/${attempt.id}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers,
            markedForReview: [...markedForReview],
            visited: [...visited],
            tabSwitchCount,
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");

      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch (e) {}

      router.push(`/dashboard/tests/${test.id}/result/${attempt.id}`);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  const forceSubmit = async () => {
    setShowViolationModal(false);
    violationDeadlineRef.current = null;
    await handleSubmit();
  };

  const handleTimeUp = useCallback(async () => {
    await handleSubmit();
  }, [answers, markedForReview, visited]);

  // ─── Stats ────────────────────────────────────────────────
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.size;
  const notVisitedCount = questions.length - visited.size;
  const skippedCount = visited.size - answeredCount;

  // ═══════════════════════════════════════════════════════════
  // ENTRY SCREEN
  // ═══════════════════════════════════════════════════════════
  // In the showEntryScreen block, update the restrictions:
  if (showEntryScreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-[9999]">
        <div className="max-w-lg w-full mx-4 bg-white dark:bg-slate-900 rounded-2xl p-8 text-center shadow-2xl">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            Secure Exam Mode
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
            This test will open in fullscreen mode. The following restrictions
            apply:
          </p>

          <div className="text-left space-y-3 mb-8 bg-gray-50 dark:bg-slate-800 rounded-xl p-4">
            <RestrictionItem icon="🖥️" text="Test runs in fullscreen only" />

            <RestrictionItem
              icon="⏱️"
              text="10 second auto-submit countdown on violation"
            />
            <RestrictionItem
              icon="🔄"
              text="Countdown never pauses even if you leave"
            />
            <RestrictionItem
              icon="📸"
              text="Screenshots are detected and blocked"
            />
            <RestrictionItem
              icon="🔒"
              text="Right-click, copy, and dev tools disabled"
            />
            <RestrictionItem
              icon="⌨️"
              text="Alt+Tab, Ctrl+Tab, Ctrl+W are blocked"
            />
            <RestrictionItem icon="📋" text="All violations are recorded" />
          </div>

          <button
            onClick={handleStartExam}
            className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl text-lg transition-all cursor-pointer shadow-lg shadow-primary/30"
          >
            Enter Fullscreen & Start →
          </button>

          <p className="text-xs text-gray-400 mt-4">
            By clicking start, you agree to take this test under secure
            conditions
          </p>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // MAIN EXAM INTERFACE
  // ═══════════════════════════════════════════════════════════
  return (
    <div
      className="fixed inset-0 bg-gray-50 dark:bg-slate-950 flex flex-col z-[9999] overflow-hidden select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Bar */}
      <ExamTopBar
        test={test}
        timeRemainingSeconds={timeRemainingSeconds}
        onTimeUp={handleTimeUp}
        isSaving={isSaving}
        lastSaved={lastSaved}
        tabSwitchCount={tabSwitchCount}
        onSubmit={() => setShowSubmitModal(true)}
      />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {currentQuestion ? (
              <QuestionDisplay
                question={currentQuestion}
                questionNumber={currentIndex + 1}
                totalQuestions={questions.length}
                selectedAnswer={answers[currentQuestion.id]}
                isMarked={markedForReview.has(currentQuestion.id)}
                onAnswer={(answer) => handleAnswer(currentQuestion.id, answer)}
                onToggleMark={() => toggleMarkForReview(currentQuestion.id)}
                onClear={() => clearAnswer(currentQuestion.id)}
              />
            ) : (
              <div className="text-center text-gray-500 mt-20">
                No questions found
              </div>
            )}
          </div>

          <BottomNav
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            onPrev={goPrev}
            onNext={goNext}
            onSubmit={() => setShowSubmitModal(true)}
            isMarked={
              currentQuestion ? markedForReview.has(currentQuestion.id) : false
            }
            onToggleMark={() =>
              currentQuestion && toggleMarkForReview(currentQuestion.id)
            }
            onClear={() => currentQuestion && clearAnswer(currentQuestion.id)}
            hasAnswer={
              currentQuestion
                ? answers[currentQuestion.id] !== undefined
                : false
            }
            onTogglePalette={() => setShowPalette((p) => !p)}
          />
        </div>

        {showPalette && (
          <QuestionPalette
            questions={questions}
            answers={answers}
            markedForReview={markedForReview}
            visited={visited}
            currentIndex={currentIndex}
            onGoToQuestion={goToQuestion}
            answeredCount={answeredCount}
            markedCount={markedCount}
            notVisitedCount={notVisitedCount}
            skippedCount={skippedCount}
            onClose={() => setShowPalette(false)}
          />
        )}
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <SubmitModal
          questions={questions}
          answers={answers}
          markedForReview={markedForReview}
          visited={visited}
          isSubmitting={isSubmitting}
          error={error}
          onConfirm={handleSubmit}
          onCancel={() => setShowSubmitModal(false)}
        />
      )}

      {/* ═══════════════════════════════════════════════════ */}
      {/* VIOLATION MODAL                                    */}
      {/* ═══════════════════════════════════════════════════ */}
      {showViolationModal && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-shake">
            <div className="bg-red-600 p-6 text-white text-center">
              <div className="text-5xl mb-3">🚨</div>
              <h2 className="font-heading text-xl font-extrabold">
                VIOLATION DETECTED
              </h2>
            </div>

            <div className="p-6">
              <p className="text-center text-sm text-gray-700 dark:text-gray-300 mb-4">
                {violationMessage}
              </p>

              <div className="text-center mb-6">
                <div
                  className={`inline-flex items-center justify-center h-24 w-24 rounded-full border-4 ${
                    violationCountdown <= 3
                      ? "bg-red-100 dark:bg-red-950/50 border-red-600 animate-pulse"
                      : "bg-red-50 dark:bg-red-950/30 border-red-500"
                  }`}
                >
                  <span className="text-4xl font-extrabold text-red-600 font-mono">
                    {violationCountdown}
                  </span>
                </div>
                <p className="text-xs text-red-500 font-bold mt-3 uppercase tracking-wide">
                  {violationCountdown <= 3
                    ? "⚠️ SUBMITTING SOON!"
                    : `Auto-submitting in ${violationCountdown}s`}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Timer continues even if you switch tabs
                </p>
              </div>

              <div className="bg-red-50 dark:bg-red-950/20 rounded-xl p-3 text-center text-sm mb-6">
                <span className="text-red-600 font-bold">
                  Total violations: {tabSwitchCount}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={dismissViolation}
                  className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  ✓ Return to Test
                </button>
                <button
                  onClick={forceSubmit}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Submit Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Restriction Item ─────────────────────────────────────
function RestrictionItem({ icon, text }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-lg">{icon}</span>
      <span className="text-gray-700 dark:text-gray-300">{text}</span>
    </div>
  );
}

// ─── Exam Top Bar ──────────────────────────────────────────
function ExamTopBar({
  test,
  timeRemainingSeconds,
  onTimeUp,
  isSaving,
  lastSaved,
  tabSwitchCount,
  onSubmit,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-3 flex items-center gap-3 flex-wrap">
      <div className="flex-1 min-w-0">
        <h1 className="font-heading font-bold text-sm sm:text-base truncate">
          {test.title}
        </h1>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {isSaving ? (
            <span className="text-blue-500">💾 Saving...</span>
          ) : lastSaved ? (
            <span className="text-green-600 dark:text-green-400">
              ✓ Saved {lastSaved.toLocaleTimeString("en-IN")}
            </span>
          ) : null}
          {tabSwitchCount > 0 && (
            <span className="text-red-500 font-semibold">
              ⚠️ {tabSwitchCount} violation
              {tabSwitchCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center">
        <ThemeToggle />
      </div>
      
      <ExamTimer initialSeconds={timeRemainingSeconds} onTimeUp={onTimeUp} />

      <button
        onClick={onSubmit}
        className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-4 py-2 rounded-xl transition-colors cursor-pointer"
      >
        Submit Test
      </button>
    </div>
  );
}

// ─── Bottom Navigation ─────────────────────────────────────
function BottomNav({
  currentIndex,
  totalQuestions,
  onPrev,
  onNext,
  onSubmit,
  isMarked,
  onToggleMark,
  onClear,
  hasAnswer,
  onTogglePalette,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-4 py-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={onTogglePalette}
          className="lg:hidden p-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
        >
          🗂️
        </button>

        {hasAnswer && (
          <button
            onClick={onClear}
            className="text-sm px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}

        <button
          onClick={onToggleMark}
          className={`text-sm px-3 py-2 rounded-lg border font-semibold transition-colors cursor-pointer ${
            isMarked
              ? "bg-purple-600 border-purple-600 text-white"
              : "border-purple-300 dark:border-purple-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30"
          }`}
        >
          {isMarked ? "🔖 Marked" : "🔖 Mark for Review"}
        </button>

        <div className="flex-1" />

        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          ← Prev
        </button>

        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {totalQuestions}
        </span>

        {currentIndex === totalQuestions - 1 ? (
          <button
            onClick={onSubmit}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Submit →
          </button>
        ) : (
          <button
            onClick={onNext}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
