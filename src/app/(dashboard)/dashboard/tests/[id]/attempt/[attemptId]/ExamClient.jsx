"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";

import QuestionDisplay from "./QuestionDisplay";
import QuestionPalette from "./QuestionPalette";
import ExamTimer from "./ExamTimer";
import SubmitModal from "./SubmitModal";
import ThemeToggle from "@/components/ThemeToggle";

// ── NEW IMPORTS ──
import { useQuestionTimer } from "@/hooks/useQuestionTimer";
import { useViolationTracker } from "@/hooks/useViolationTracker";
import QuestionBenchmark from "@/components/tests/QuestionBenchmark";

// ==================== HELPERS ====================

/**
 * Build a Map: sectionId → Question[]
 * Questions with no sectionId go to "__none__"
 * Order follows section order, then question order within section.
 */
function buildSectionQuestionMap(questions, sections) {
  if (!sections || sections.length === 0) return null;

  const map = new Map();

  // Initialize all sections (including __none__ for unassigned)
  for (const section of sections) {
    map.set(section.id, []);
  }
  map.set("__none__", []);

  for (const q of questions) {
    const key = q.sectionId && map.has(q.sectionId) ? q.sectionId : "__none__";
    map.get(key).push(q);
  }

  return map;
}

/**
 * Build a flat ordered array of questions respecting section order.
 * Section 1 questions → Section 2 questions → ... → Unassigned
 */
function buildOrderedQuestions(questions, sections, sectionQuestionMap) {
  if (!sections || sections.length === 0 || !sectionQuestionMap)
    return questions;

  const ordered = [];
  for (const section of sections) {
    ordered.push(...(sectionQuestionMap.get(section.id) || []));
  }
  // Append unassigned at the end
  ordered.push(...(sectionQuestionMap.get("__none__") || []));
  return ordered;
}

/**
 * Given a global question index and sections, return which section index it belongs to.
 */
function getSectionIndexForQuestion(globalIndex, sections, sectionQuestionMap) {
  if (!sections || !sectionQuestionMap) return 0;

  let offset = 0;
  for (let i = 0; i < sections.length; i++) {
    const sectionQs = sectionQuestionMap.get(sections[i].id) || [];
    if (globalIndex < offset + sectionQs.length) return i;
    offset += sectionQs.length;
  }
  return sections.length - 1;
}

/**
 * Get the global index of the first question in a section.
 */
function getSectionStartIndex(sectionIndex, sections, sectionQuestionMap) {
  if (!sections || !sectionQuestionMap) return 0;
  let offset = 0;
  for (let i = 0; i < sectionIndex; i++) {
    offset += (sectionQuestionMap.get(sections[i].id) || []).length;
  }
  return offset;
}

/**
 * Get the global index of the last question in a section.
 */
function getSectionEndIndex(sectionIndex, sections, sectionQuestionMap) {
  const start = getSectionStartIndex(
    sectionIndex,
    sections,
    sectionQuestionMap,
  );
  const sectionQs = sectionQuestionMap?.get(sections[sectionIndex]?.id) || [];
  return start + sectionQs.length - 1;
}

// ==================== EXAM CLIENT ====================

export default function ExamClient({
  test,
  attempt,
  questions: rawQuestions,
  timeRemainingSeconds,
  savedResponses,
  benchmarks = {},       // ── NEW Prop ──
  restoredTiming = {},   // ── NEW Prop ──
}) {
  const router = useRouter();

  // ── Section setup ─────────────────────────────────────
  const sections = test.sections || [];
  const hasSections = sections.length > 0;
  const allowSectionSwitching = test.allowSectionSwitching ?? true;

  // Build section→question mapping once
  const sectionQuestionMap = useMemo(
    () => buildSectionQuestionMap(rawQuestions, sections),
    [rawQuestions, sections],
  );

  // Reorder questions to match section order
  const questions = useMemo(
    () => buildOrderedQuestions(rawQuestions, sections, sectionQuestionMap),
    [rawQuestions, sections, sectionQuestionMap],
  );

  // ── Core state ────────────────────────────────────────
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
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
  const [tabSwitchCount, setTabSwitchCount] = useState(savedResponses.tabSwitchCount || 0);
  const [error, setError] = useState("");

  // Anti-cheat states
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [violationMessage, setViolationMessage] = useState("");
  const [violationCountdown, setViolationCountdown] = useState(10);
  const [examStarted, setExamStarted] = useState(false);
  const [showEntryScreen, setShowEntryScreen] = useState(true);

  // Sequential mode: track which section is "active" (furthest unlocked)
  const [unlockedUpTo, setUnlockedUpTo] = useState(0);

  const violationDeadlineRef = useRef(null);
  const violationRafRef = useRef(null);
  const forceSubmitCalledRef = useRef(false);

  const currentQuestion = questions[currentIndex];

  // Local numbering within the current section
  const { localIndex, sectionTotal } = getLocalIndex(
    currentIndex,
    sections,
    sectionQuestionMap,
  );
  const displayNumber = hasSections ? localIndex + 1 : currentIndex + 1;
  const displayTotal =
    hasSections && sectionTotal ? sectionTotal : questions.length;

  // ── Keep currentSectionIndex in sync with currentIndex ─
  useEffect(() => {
    if (!hasSections) return;
    const sIdx = getSectionIndexForQuestion(
      currentIndex,
      sections,
      sectionQuestionMap,
    );
    setCurrentSectionIndex(sIdx);
    setUnlockedUpTo((prev) => Math.max(prev, sIdx));
  }, [currentIndex, hasSections, sections, sectionQuestionMap]);

  // ── Section completeness check ────────────────────────
  const isSectionComplete = useCallback(
    (sectionIdx) => {
      if (!hasSections || !sectionQuestionMap) return true;
      const section = sections[sectionIdx];
      if (!section) return true;
      const sectionQs = sectionQuestionMap.get(section.id) || [];
      return sectionQs.every((q) => answers[q.id] !== undefined);
    },
    [hasSections, sections, sectionQuestionMap, answers],
  );

  // ═══════════════════════════════════════════════════════
  // NEW: TIMING HOOK INTEGRATION
  // ═══════════════════════════════════════════════════════
  const {
    timingMap,
    startQuestion,
    stopCurrentSession,
    pauseTimer,
    resumeTimer,
    setAnswer: setTimerAnswer,
    toggleReview: toggleTimerReview,
    getCurrentQuestionTime,
    getTimingData,
    getActiveTime,
  } = useQuestionTimer({
    questions,
    restoredState: restoredTiming,
    autoSaveInterval: 30000,
  });

  // Track active visits
  useEffect(() => {
    if (examStarted && currentQuestion) {
      startQuestion(currentQuestion.id);
      setVisited((prev) => new Set([...prev, currentQuestion.id]));
    }
  }, [currentIndex, examStarted, currentQuestion, startQuestion]);

  // ═══════════════════════════════════════════════════════
  // NEW: VIOLATION LOG ENGINE
  // ═══════════════════════════════════════════════════════
  const { logViolation } = useViolationTracker({
    testId: test.id,
    attemptId: attempt.id,
    enabled: examStarted,
  });

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: Disable right-click, copy, dev tools
  // ═══════════════════════════════════════════════════════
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
      const blocked = [
        e.key === "F12",
        e.ctrlKey && e.shiftKey && ["I", "J", "C"].includes(e.key),
        e.ctrlKey && ["u", "s", "p", "a", "c"].includes(e.key),
        e.altKey && e.key === "Tab",
        e.key === "Meta" || e.key === "OS",
      ];
      if (blocked.some(Boolean)) {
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

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: DevTools detection
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;
    const detectDevTools = () => {
      const widthDiff = window.outerWidth - window.innerWidth > 160;
      const heightDiff = window.outerHeight - window.innerHeight > 160;
      if (widthDiff || heightDiff) {
        triggerViolation("Developer tools detected! Close them immediately.", "WINDOW_BLUR");
      }
    };
    const interval = setInterval(detectDevTools, 1000);
    return () => clearInterval(interval);
  }, [examStarted]);

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: Before unload
  // ═══════════════════════════════════════════════════════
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

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: Tab/window switch detection
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
        pauseTimer();
        triggerViolation(
          "You switched away from the test! Your test will be automatically submitted.",
          "VISIBILITY_HIDDEN"
        );
      } else {
        resumeTimer();
      }
    };
    const handleWindowBlur = () => {
      if (!showViolationModal) {
        setTabSwitchCount((prev) => prev + 1);
        pauseTimer();
        triggerViolation(
          "Window lost focus! Your test will be automatically submitted.",
          "WINDOW_BLUR"
        );
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [examStarted, showViolationModal, pauseTimer, resumeTimer]);

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: Keyboard shortcuts
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;
    const handleKeyDown = (e) => {
      const violations = {
        "Alt+Tab": e.altKey && e.key === "Tab",
        "Ctrl+Tab": e.ctrlKey && e.key === "Tab",
        "Ctrl+W": e.ctrlKey && e.key === "w",
        "Ctrl+T": e.ctrlKey && e.key === "t",
        "Ctrl+N": e.ctrlKey && e.key === "n",
        Meta: e.key === "Meta" || e.key === "OS",
        PrintScreen: e.key === "PrintScreen",
      };
      for (const [name, triggered] of Object.entries(violations)) {
        if (triggered) {
          e.preventDefault();
          if (!showViolationModal) {
            setTabSwitchCount((prev) => prev + 1);
            triggerViolation(
              `${name} detected! Do not switch windows during the test.`,
              "TAB_SWITCH"
            );
          }
          return false;
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [examStarted, showViolationModal]);

  // ═══════════════════════════════════════════════════════
  // ANTI-CHEAT: Fullscreen exit
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!examStarted) return;
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && examStarted) {
        triggerViolation(
          "You exited fullscreen mode! Your test will be automatically submitted.",
          "FULLSCREEN_EXIT"
        );
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [examStarted]);

  // ═══════════════════════════════════════════════════════
  // VIOLATION TIMER: RAF + setTimeout chain
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!showViolationModal || !violationDeadlineRef.current) return;
    if (violationRafRef.current) cancelAnimationFrame(violationRafRef.current);

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((violationDeadlineRef.current - Date.now()) / 1000),
      );
      setViolationCountdown(remaining);
      if (remaining <= 0) {
        if (!forceSubmitCalledRef.current) {
          forceSubmitCalledRef.current = true;
          forceSubmit();
        }
        return;
      }
      violationRafRef.current = requestAnimationFrame(() => {});
      setTimeout(tick, 200);
    };
    tick();

    return () => {
      if (violationRafRef.current)
        cancelAnimationFrame(violationRafRef.current);
    };
  }, [showViolationModal]);

  // ═══════════════════════════════════════════════════════
  // BACKUP: Web Worker timer
  // ═══════════════════════════════════════════════════════
  useEffect(() => {
    if (!showViolationModal || !violationDeadlineRef.current) return;
    const workerCode = `
      let deadline = null; let interval = null;
      self.onmessage = function(e) {
        if (e.data.type === 'start') {
          deadline = e.data.deadline;
          if (interval) clearInterval(interval);
          interval = setInterval(() => {
            const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            self.postMessage({ remaining });
            if (remaining <= 0) clearInterval(interval);
          }, 200);
        }
        if (e.data.type === 'stop') { if (interval) clearInterval(interval); }
      };
    `;
    let worker = null;
    try {
      const blob = new Blob([workerCode], { type: "application/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
      worker.onmessage = (e) => {
        setViolationCountdown(e.data.remaining);
        if (e.data.remaining <= 0 && !forceSubmitCalledRef.current) {
          forceSubmitCalledRef.current = true;
          forceSubmit();
        }
      };
      worker.postMessage({
        type: "start",
        deadline: violationDeadlineRef.current,
      });
    } catch (err) {
      console.log("Worker fallback active");
    }

    return () => {
      if (worker) {
        worker.postMessage({ type: "stop" });
        worker.terminate();
      }
    };
  }, [showViolationModal]);

  // ── Trigger violation ─────────────────────────────────
  const triggerViolation = (message, type = "WINDOW_BLUR") => {
    if (showViolationModal) return;
    forceSubmitCalledRef.current = false;
    violationDeadlineRef.current = Date.now() + 10000;
    setViolationMessage(message);
    setViolationCountdown(10);
    setShowViolationModal(true);

    // Relational Database Logging
    logViolation(type, {
      questionId: currentQuestion?.id || null,
      timestamp: Date.now(),
    });
  };

  const dismissViolation = () => {
    violationDeadlineRef.current = null;
    forceSubmitCalledRef.current = false;
    if (violationRafRef.current) cancelAnimationFrame(violationRafRef.current);
    setShowViolationModal(false);
    resumeTimer();
    enterFullscreen();
  };

  // ── Fullscreen ────────────────────────────────────────
  const enterFullscreen = async () => {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) await elem.requestFullscreen();
      else if (elem.webkitRequestFullscreen)
        await elem.webkitRequestFullscreen();
      else if (elem.msRequestFullscreen) await elem.msRequestFullscreen();
    } catch (err) {
      console.log("Fullscreen not supported");
    }
  };

  const handleStartExam = async () => {
    await enterFullscreen();
    setExamStarted(true);
    setShowEntryScreen(false);
  };

  // ── Auto-save (NEW: Timing logs added) ────────────────────────────────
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
            timingData: getTimingData(), // Timing Array Sync
            activeTime: getActiveTime(), // Accumulative ms Sync
          }),
        });
        setLastSaved(new Date());
      } catch (err) {
        console.error("Auto-save failed:", err);
      } finally {
        setIsSaving(false);
      }
    },
    [answers, markedForReview, visited, test.id, attempt.id, isSaving, getTimingData, getActiveTime],
  );

  useEffect(() => {
    if (!examStarted) return;
    const interval = setInterval(() => saveAnswers(), 30000);
    return () => clearInterval(interval);
  }, [saveAnswers, examStarted]);

  // ── Keyboard navigation ───────────────────────────────
  useEffect(() => {
    if (!examStarted) return;
    const handleKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
        return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [questions.length, examStarted, currentIndex, currentSectionIndex]);

  // ── Answer handlers (NEW: Hooked to Timer) ───────────
  const handleAnswer = (questionId, answer) => {
    setAnswers((prev) => {
      if (answer === null || answer === undefined || answer === "") {
        const newAnswers = { ...prev };
        delete newAnswers[questionId];
        return newAnswers;
      }
      return { ...prev, [questionId]: answer };
    });
    setTimerAnswer(questionId, answer);
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) newSet.delete(questionId);
      else newSet.add(questionId);
      return newSet;
    });
    toggleTimerReview(questionId);
  };

  const clearAnswer = (questionId) => handleAnswer(questionId, null);

  const goToQuestion = (index) => {
    if (!allowSectionSwitching && hasSections) {
      const targetSectionIdx = getSectionIndexForQuestion(
        index,
        sections,
        sectionQuestionMap,
      );
      if (targetSectionIdx > unlockedUpTo) return;
    }
    stopCurrentSession();
    setCurrentIndex(index);
    if (window.innerWidth < 1024) setShowPalette(false);
  };

  // ── Section navigation ────────────────────────────────
  const goToSection = (sectionIdx) => {
    if (!hasSections) return;
    if (!allowSectionSwitching && sectionIdx > unlockedUpTo) return;

    const startIdx = getSectionStartIndex(
      sectionIdx,
      sections,
      sectionQuestionMap,
    );
    stopCurrentSession();
    setCurrentSectionIndex(sectionIdx);
    setCurrentIndex(startIdx);
    if (window.innerWidth < 1024) setShowPalette(false);
  };

  // ── goNext: respects section boundaries in sequential mode ──
  const goNext = () => {
    saveAnswers();
    stopCurrentSession();

    if (!hasSections || allowSectionSwitching) {
      setCurrentIndex((p) => Math.min(p + 1, questions.length - 1));
      return;
    }

    const sectionEndIdx = getSectionEndIndex(
      currentSectionIndex,
      sections,
      sectionQuestionMap,
    );

    if (currentIndex < sectionEndIdx) {
      setCurrentIndex((p) => p + 1);
    } else {
      const nextSectionIdx = currentSectionIndex + 1;
      if (nextSectionIdx < sections.length) {
        if (isSectionComplete(currentSectionIndex)) {
          setUnlockedUpTo((prev) => Math.max(prev, nextSectionIdx));
          goToSection(nextSectionIdx);
        }
      }
    }
  };

  const goPrev = () => {
    stopCurrentSession();
    setCurrentIndex((p) => Math.max(p - 1, 0));
  };

  // ── Is at section boundary (last Q of current section) ─
  const isAtSectionEnd =
    hasSections && !allowSectionSwitching
      ? currentIndex ===
        getSectionEndIndex(currentSectionIndex, sections, sectionQuestionMap)
      : false;

  const isLastSection = currentSectionIndex === sections.length - 1;
  const isLastQuestion = currentIndex === questions.length - 1;

  // ── Submit (NEW: Final timing blocks integrated) ──
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");
    stopCurrentSession();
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
            timingData: getTimingData(), // Timing statistics finalized
            activeTime: getActiveTime(), // Total milliseconds completed
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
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
  }, [answers, markedForReview, visited, getTimingData, getActiveTime]);

  // ── Stats ─────────────────────────────────────────────
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.size;
  const notVisitedCount = questions.length - visited.size;
  const skippedCount = visited.size - answeredCount;

  // ═══════════════════════════════════════════════════════
  // ENTRY SCREEN
  // ═══════════════════════════════════════════════════════
  if (showEntryScreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-[9999]">
        <div className="max-w-lg w-full mx-4 bg-white dark:bg-slate-900 rounded-2xl p-8 text-center shadow-2xl">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            Secure Exam Mode
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            This test will open in fullscreen mode. The following restrictions
            apply:
          </p>

          {/* Section info on entry screen */}
          {hasSections && (
            <div className="mb-4 text-left bg-primary/5 border border-primary/20 rounded-xl p-4">
              <p className="text-xs font-bold text-primary mb-2">
                📋 This test has {sections.length} sections:
              </p>
              <div className="space-y-1.5">
                {sections.map((section, idx) => {
                  const sectionQs = sectionQuestionMap?.get(section.id) || [];
                  return (
                    <div
                      key={section.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {idx + 1}. {section.name}
                      </span>
                      <div className="flex items-center gap-2 text-gray-500">
                        <span>{sectionQs.length} Qs</span>
                        {section.duration && (
                          <span className="text-amber-600">
                            ~{section.duration} min
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {allowSectionSwitching
                  ? "🔀 Free switching — you can move between sections anytime"
                  : "➡️ Sequential — complete each section before moving to next"}
              </p>
            </div>
          )}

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

  // ═══════════════════════════════════════════════════════
  // MAIN EXAM INTERFACE
  // ═══════════════════════════════════════════════════════
  return (
    <div
      className="fixed inset-0 bg-gray-50 dark:bg-slate-950 flex flex-col z-[9999] overflow-hidden select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ── Top Bar ── */}
      <ExamTopBar
        test={test}
        timeRemainingSeconds={timeRemainingSeconds}
        onTimeUp={handleTimeUp}
        isSaving={isSaving}
        lastSaved={lastSaved}
        tabSwitchCount={tabSwitchCount}
        onSubmit={() => setShowSubmitModal(true)}
        // Section props
        sections={sections}
        currentSectionIndex={currentSectionIndex}
        allowSectionSwitching={allowSectionSwitching}
        onSectionChange={goToSection}
        unlockedUpTo={unlockedUpTo}
        sectionQuestionMap={sectionQuestionMap}
        answers={answers}
      />

      {/* ── Main Content ── */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {currentQuestion ? (
              <div className="space-y-4">
                {/* Peer Benchmarking Widget */}
                <QuestionBenchmark
                  getCurrentTimeMs={getCurrentQuestionTime}
                  benchmark={benchmarks[currentQuestion.id]}
                  hasAnswered={answers[currentQuestion.id] !== undefined}
                  mode="live"
                />

                <QuestionDisplay
                  question={currentQuestion}
                  questionNumber={displayNumber}
                  totalQuestions={displayTotal}
                  selectedAnswer={answers[currentQuestion.id]}
                  isMarked={markedForReview.has(currentQuestion.id)}
                  onAnswer={(answer) => handleAnswer(currentQuestion.id, answer)}
                  onToggleMark={() => toggleMarkForReview(currentQuestion.id)}
                  onClear={() => clearAnswer(currentQuestion.id)}
                />
              </div>
            ) : (
              <div className="text-center text-gray-500 mt-20">
                No questions found
              </div>
            )}
          </div>

          <BottomNav
            currentIndex={localIndex}
            totalQuestions={displayTotal}
            globalIndex={currentIndex}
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
            // Section-aware props
            hasSections={hasSections}
            allowSectionSwitching={allowSectionSwitching}
            isAtSectionEnd={isAtSectionEnd}
            isLastSection={isLastSection}
            isLastQuestion={isLastQuestion}
            currentSectionComplete={isSectionComplete(currentSectionIndex)}
            currentSectionName={sections[currentSectionIndex]?.name}
            nextSectionName={sections[currentSectionIndex + 1]?.name}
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
            // Section props
            sections={hasSections ? sections : undefined}
            currentSectionIndex={currentSectionIndex}
            sectionQuestionMap={sectionQuestionMap}
          />
        )}
      </div>

      {/* ── Submit Modal ── */}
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
          sections={hasSections ? sections : undefined}
          sectionQuestionMap={sectionQuestionMap}
        />
      )}

      {/* ── Violation Modal ── */}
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
                  className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm cursor-pointer"
                >
                  ✓ Return to Test
                </button>
                <button
                  onClick={forceSubmit}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm cursor-pointer"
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

/**
 * Convert a global question index to a local index within its section.
 * Returns { localIndex, sectionTotal }
 */
function getLocalIndex(globalIndex, sections, sectionQuestionMap) {
  if (!sections || sections.length === 0 || !sectionQuestionMap) {
    return { localIndex: globalIndex, sectionTotal: null };
  }
  let offset = 0;
  for (let i = 0; i < sections.length; i++) {
    const qs = sectionQuestionMap.get(sections[i].id) || [];
    if (globalIndex < offset + qs.length) {
      return { localIndex: globalIndex - offset, sectionTotal: qs.length };
    }
    offset += qs.length;
  }
  return { localIndex: globalIndex, sectionTotal: null };
}

// ==================== SUB-COMPONENTS ====================

function RestrictionItem({ icon, text }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-lg">{icon}</span>
      <span className="text-gray-700 dark:text-gray-300">{text}</span>
    </div>
  );
}

// ── Exam Top Bar ──────────────────────────────────────────
function ExamTopBar({
  test,
  timeRemainingSeconds,
  onTimeUp,
  isSaving,
  lastSaved,
  tabSwitchCount,
  onSubmit,
  sections,
  currentSectionIndex,
  allowSectionSwitching,
  onSectionChange,
  unlockedUpTo,
  sectionQuestionMap,
  answers,
}) {
  const hasSections = sections && sections.length > 0;

  function isSectionLocked(idx) {
    if (allowSectionSwitching !== false) return false;
    return idx > unlockedUpTo;
  }

  function getSectionProgress(section) {
    if (!sectionQuestionMap) return { answered: 0, total: 0 };
    const qs = sectionQuestionMap.get(section.id) || [];
    const answered = qs.filter((q) => answers[q.id] !== undefined).length;
    return { answered, total: qs.length };
  }

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex-shrink-0">
      {/* Main topbar row */}
      <div className="px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <h1 className="font-heading font-bold text-sm sm:text-base truncate">
            {test.title}
          </h1>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {isSaving ? (
              <span className="text-blue-500 animate-pulse">💾 Saving...</span>
            ) : lastSaved ? (
              <span className="text-green-600 dark:text-green-400">
                ✓ Saved {lastSaved.toLocaleTimeString("en-IN")}
              </span>
            ) : null}
            {tabSwitchCount > 0 && (
              <span className="text-red-500 font-semibold">
                ⚠️ {tabSwitchCount} violation{tabSwitchCount > 1 ? "s" : ""}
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

      {/* Section tabs row (only when sections exist) */}
      {hasSections && (
        <div className="px-4 pb-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide border-t border-gray-100 dark:border-slate-800 pt-2">
          {sections.map((section, idx) => {
            const locked = isSectionLocked(idx);
            const isActive = idx === currentSectionIndex;
            const { answered, total } = getSectionProgress(section);
            const isComplete = answered === total && total > 0;

            return (
              <button
                key={section.id}
                onClick={() => !locked && onSectionChange(idx)}
                disabled={locked}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 border cursor-pointer ${
                  isActive
                    ? "bg-primary text-white border-primary"
                    : locked
                      ? "bg-gray-100 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-400 cursor-not-allowed opacity-60"
                      : "bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:border-primary/50"
                }`}
              >
                {locked ? (
                  <span>🔒</span>
                ) : isComplete ? (
                  <span className="text-green-400">✓</span>
                ) : null}
                <span>{section.name}</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : isComplete
                        ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
                        : "bg-gray-100 dark:bg-slate-700 text-gray-500"
                  }`}
                >
                  {answered}/{total}
                </span>
                {section.duration && !locked && (
                  <span
                    className={`text-xs ${isActive ? "text-white/70" : "text-amber-500"}`}
                  >
                    ~{section.duration}m
                  </span>
                )}
              </button>
            );
          })}

          {allowSectionSwitching === false && (
            <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
              ➡️ Sequential
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── Bottom Navigation ─────────────────────────────────────
function BottomNav({
  currentIndex,
  globalIndex,
  totalQuestions,
  onPrev,
  onNext,
  onSubmit,
  isMarked,
  onToggleMark,
  onClear,
  hasAnswer,
  onTogglePalette,
  // Section-aware
  hasSections,
  allowSectionSwitching,
  isAtSectionEnd,
  isLastSection,
  isLastQuestion,
  currentSectionComplete,
  currentSectionName,
  nextSectionName,
}) {
  const showNextSection =
    hasSections && !allowSectionSwitching && isAtSectionEnd && !isLastSection;
  const showSubmit =
    isLastQuestion ||
    (hasSections && !allowSectionSwitching && isAtSectionEnd && isLastSection);

  return (
    <div className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-4 py-3 flex-shrink-0">
      {showNextSection && !currentSectionComplete && (
        <div className="mb-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400 text-center">
          ⚠️ Answer all questions in <strong>{currentSectionName}</strong> to
          unlock <strong>{nextSectionName}</strong>
        </div>
      )}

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
          disabled={globalIndex === 0}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          ← Prev
        </button>

        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {totalQuestions}
        </span>

        {showSubmit ? (
          <button
            onClick={onSubmit}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Submit →
          </button>
        ) : showNextSection ? (
          <button
            onClick={onNext}
            disabled={!currentSectionComplete}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
              currentSectionComplete
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-gray-200 dark:bg-slate-700 text-gray-400 cursor-not-allowed"
            }`}
          >
            {currentSectionComplete
              ? `Next: ${nextSectionName} →`
              : `Complete ${currentSectionName} first`}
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