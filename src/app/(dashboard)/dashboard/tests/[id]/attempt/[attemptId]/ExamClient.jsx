"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";

import QuestionDisplay from "./QuestionDisplay";
import QuestionPalette from "./QuestionPalette";
import ExamTimer from "./ExamTimer";
import SubmitModal from "./SubmitModal";
import ThemeToggle from "@/components/ThemeToggle";

// ── Timing & Tracking Hooks ──
import { useQuestionTimer } from "@/hooks/useQuestionTimer";
import { useViolationTracker } from "@/hooks/useViolationTracker";
import QuestionBenchmark from "@/components/tests/QuestionBenchmark";
import LatexRenderer from "@/components/LatexRenderer";

// ==================== HELPERS ====================

function buildSectionQuestionMap(questions, sections) {
  if (!sections || sections.length === 0) return null;

  const map = new Map();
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

function buildOrderedQuestions(questions, sections, sectionQuestionMap) {
  if (!sections || sections.length === 0 || !sectionQuestionMap)
    return questions;

  const ordered = [];
  for (const section of sections) {
    ordered.push(...(sectionQuestionMap.get(section.id) || []));
  }
  ordered.push(...(sectionQuestionMap.get("__none__") || []));
  return ordered;
}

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

function getSectionStartIndex(sectionIndex, sections, sectionQuestionMap) {
  if (!sections || !sectionQuestionMap) return 0;
  let offset = 0;
  for (let i = 0; i < sectionIndex; i++) {
    offset += (sectionQuestionMap.get(sections[i].id) || []).length;
  }
  return offset;
}

function getSectionEndIndex(sectionIndex, sections, sectionQuestionMap) {
  const start = getSectionStartIndex(
    sectionIndex,
    sections,
    sectionQuestionMap,
  );
  const sectionQs = sectionQuestionMap?.get(sections[sectionIndex]?.id) || [];
  return start + sectionQs.length - 1;
}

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

// ==================== EXAM CLIENT ====================

export default function ExamClient({
  test,
  attempt,
  user,
  questions: rawQuestions,
  timeRemainingSeconds,
  savedResponses,
  benchmarks = {},
  restoredTiming = {},
}) {
  const router = useRouter();

  // ── Section setup ──
  const sections = test.sections || [];
  const hasSections = sections.length > 0;
  const allowSectionSwitching = test.allowSectionSwitching ?? true;

  const sectionQuestionMap = useMemo(
    () => buildSectionQuestionMap(rawQuestions, sections),
    [rawQuestions, sections],
  );

  const questions = useMemo(
    () => buildOrderedQuestions(rawQuestions, sections, sectionQuestionMap),
    [rawQuestions, sections, sectionQuestionMap],
  );

  // ── Core states ──
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState(savedResponses.answers || {});
  const [selectedOption, setSelectedOption] = useState(
    savedResponses.answers?.[rawQuestions[0]?.id] ?? null,
  );
  const [markedForReview, setMarkedForReview] = useState(
    new Set(savedResponses.markedForReview || []),
  );
  const [visited, setVisited] = useState(new Set(savedResponses.visited || []));
  const [showPalette, setShowPalette] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showQuestionPaperModal, setShowQuestionPaperModal] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [language, setLanguage] = useState("English");
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [tabSwitchCount, setTabSwitchCount] = useState(
    savedResponses.tabSwitchCount || 0,
  );
  const [error, setError] = useState("");

  // Anti-cheat states
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [violationMessage, setViolationMessage] = useState("");
  const [violationCountdown, setViolationCountdown] = useState(10);
  const [examStarted, setExamStarted] = useState(false);
  const [showEntryScreen, setShowEntryScreen] = useState(true);

  // Sequential mode
  const [unlockedUpTo, setUnlockedUpTo] = useState(0);

  const violationDeadlineRef = useRef(null);
  const violationRafRef = useRef(null);
  const forceSubmitCalledRef = useRef(false);

  const currentQuestion = questions[currentIndex];

  const { localIndex, sectionTotal } = getLocalIndex(
    currentIndex,
    sections,
    sectionQuestionMap,
  );
  const displayNumber = hasSections ? localIndex + 1 : currentIndex + 1;
  const displayTotal =
    hasSections && sectionTotal ? sectionTotal : questions.length;

  // ── Keep section sync with index ──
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

  // Sync selectedOption with saved answers whenever navigating to a question
  useEffect(() => {
    if (currentQuestion) {
      setSelectedOption(answers[currentQuestion.id] ?? null);
    }
  }, [currentIndex, currentQuestion, answers]);

  // ── Timing Hook ──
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

  // Track active visit
  useEffect(() => {
    if (examStarted && currentQuestion) {
      startQuestion(currentQuestion.id);
      setVisited((prev) => new Set([...prev, currentQuestion.id]));
    }
  }, [currentIndex, examStarted, currentQuestion, startQuestion]);

  // ── Violation Tracker ──
  const { logViolation } = useViolationTracker({
    testId: test.id,
    attemptId: attempt.id,
    enabled: examStarted,
  });

  // ── Security Keyboards / Anti-cheat ──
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

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCopy);
    document.addEventListener("paste", handleCopy);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCopy);
      document.removeEventListener("paste", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Window blur / Tab switch
  useEffect(() => {
    if (!examStarted) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
        pauseTimer();
        triggerViolation(
          "You switched away from the test window! Please return immediately.",
          "VISIBILITY_HIDDEN",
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
          "Window lost focus! Please return to the test window.",
          "WINDOW_BLUR",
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

  // Fullscreen change detection
  useEffect(() => {
    if (!examStarted) return;
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && examStarted) {
        triggerViolation(
          "You exited fullscreen mode! Your test will be auto-submitted if you don't return.",
          "FULLSCREEN_EXIT",
        );
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [examStarted]);

  // Violation Timer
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

  const triggerViolation = (message, type = "WINDOW_BLUR") => {
    if (showViolationModal) return;
    forceSubmitCalledRef.current = false;
    violationDeadlineRef.current = Date.now() + 10000;
    setViolationMessage(message);
    setViolationCountdown(10);
    setShowViolationModal(true);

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

  // ── Auto-save ──
  const saveAnswers = useCallback(
    async (
      force = false,
      currentAnswers = answers,
      currentMarked = markedForReview,
    ) => {
      if (!force && isSaving) return;
      setIsSaving(true);
      try {
        await fetch(`/api/tests/${test.id}/attempt/${attempt.id}/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: currentAnswers,
            markedForReview: [...currentMarked],
            visited: [...visited],
            timingData: getTimingData(),
            activeTime: getActiveTime(),
          }),
        });
        setLastSaved(new Date());
      } catch (err) {
        console.error("Auto-save failed:", err);
      } finally {
        setIsSaving(false);
      }
    },
    [
      answers,
      markedForReview,
      visited,
      test.id,
      attempt.id,
      isSaving,
      getTimingData,
      getActiveTime,
    ],
  );

  useEffect(() => {
    if (!examStarted) return;
    const interval = setInterval(() => saveAnswers(), 30000);
    return () => clearInterval(interval);
  }, [saveAnswers, examStarted]);

  // ── Action Handlers ──
  const handleSelectOption = (answer) => {
    setSelectedOption(answer);
  };

  const handleClearResponse = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;

    setSelectedOption(null);

    const updatedAnswers = { ...answers };
    delete updatedAnswers[qId];

    const updatedMarked = new Set(markedForReview);
    updatedMarked.delete(qId);

    setAnswers(updatedAnswers);
    setMarkedForReview(updatedMarked);
    setTimerAnswer(qId, null);

    saveAnswers(false, updatedAnswers, updatedMarked);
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

  // ── Save & Next button (Commits answer as Answered / Green) ──
  const handleSaveAndNext = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;

    const updatedAnswers = { ...answers };
    const updatedMarked = new Set(markedForReview);

    if (
      selectedOption !== null &&
      selectedOption !== undefined &&
      selectedOption !== ""
    ) {
      updatedAnswers[qId] = selectedOption;
      updatedMarked.delete(qId); // Unmark so it is Answered (Green)
      setTimerAnswer(qId, selectedOption);
    } else {
      delete updatedAnswers[qId];
      updatedMarked.delete(qId);
      setTimerAnswer(qId, null);
    }

    setAnswers(updatedAnswers);
    setMarkedForReview(updatedMarked);

    saveAnswers(false, updatedAnswers, updatedMarked);
    stopCurrentSession();

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((p) => p + 1);
    }
  };

  // ── Mark for Review & Next button ──
  const handleMarkAndNext = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;

    const updatedAnswers = { ...answers };
    const updatedMarked = new Set(markedForReview);
    updatedMarked.add(qId);

    if (
      selectedOption !== null &&
      selectedOption !== undefined &&
      selectedOption !== ""
    ) {
      updatedAnswers[qId] = selectedOption;
      setTimerAnswer(qId, selectedOption);
    } else {
      delete updatedAnswers[qId];
      setTimerAnswer(qId, null);
    }

    setAnswers(updatedAnswers);
    setMarkedForReview(updatedMarked);
    toggleTimerReview(qId);

    saveAnswers(false, updatedAnswers, updatedMarked);
    stopCurrentSession();

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((p) => p + 1);
    }
  };

  const goPrev = () => {
    stopCurrentSession();
    setCurrentIndex((p) => Math.max(p - 1, 0));
  };

  // ── Submit ──
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");
    stopCurrentSession();

    const finalAnswers = { ...answers };
    const finalMarked = new Set(markedForReview);
    if (
      currentQuestion &&
      selectedOption !== null &&
      selectedOption !== undefined &&
      selectedOption !== ""
    ) {
      finalAnswers[currentQuestion.id] = selectedOption;
    }

    try {
      const res = await fetch(
        `/api/tests/${test.id}/attempt/${attempt.id}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answers: finalAnswers,
            markedForReview: [...finalMarked],
            visited: [...visited],
            tabSwitchCount,
            timingData: getTimingData(),
            activeTime: getActiveTime(),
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

  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.size;
  const notVisitedCount = questions.length - visited.size;
  const skippedCount = visited.size - answeredCount;

  // ═══════════════════════════════════════════════════════
  // ENTRY SCREEN (SECURE EXAM MODE)
  // ═══════════════════════════════════════════════════════
  if (showEntryScreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-[9999] p-4">
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 text-center shadow-2xl border border-slate-800">
          <div className="text-5xl mb-3">🔒</div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
            Secure Examination Mode
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mb-4">
            Candidate: <strong>{user?.name || "Student"}</strong> (Roll No: <strong>{user?.rollNo || "Not Assigned"}</strong>)
          </p>

          {hasSections && (
            <div className="mb-4 text-left bg-blue-50/50 dark:bg-slate-800/60 border border-blue-200 dark:border-slate-700 rounded-xl p-3.5">
              <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-2">
                📋 Test Structure ({sections.length} Sections):
              </p>
              <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {sections.map((sec, idx) => (
                  <div key={sec.id} className="flex justify-between">
                    <span>{idx + 1}. {sec.name}</span>
                    <span className="text-slate-500">{(sectionQuestionMap?.get(sec.id) || []).length} Questions</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-left space-y-2.5 mb-6 bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2"><span>🖥️</span><span>Fullscreen examination environment</span></div>
            <div className="flex items-center gap-2"><span>⏱️</span><span>10-second auto-submit timer on tab switch</span></div>
            <div className="flex items-center gap-2"><span>🔒</span><span>Dev tools, copy, and key shortcuts disabled</span></div>
          </div>

          <button
            onClick={handleStartExam}
            className="w-full bg-[#1c2e4a] hover:bg-[#16253c] text-white font-bold py-3.5 rounded-xl text-sm sm:text-base transition-all shadow-lg cursor-pointer"
          >
            I am Ready to Begin →
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════
  // MAIN TCS iON EXAM INTERFACE
  // ═══════════════════════════════════════════════════════
  return (
    <div
      className="fixed inset-0 bg-[#f1f5f9] dark:bg-slate-950 flex flex-col z-[9999] overflow-hidden select-none font-sans"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ── 1. Topmost Navy Header ── */}
      <header className="bg-[#1c2e4a] text-white px-3 sm:px-5 py-2 flex items-center justify-between border-b border-slate-700 shadow-sm flex-shrink-0">
        {/* Left: Test Name */}
        <div className="flex items-center gap-1.5 min-w-0 pr-3">
          <span className="text-xs sm:text-sm text-slate-200 font-normal hidden sm:inline">
            Question Paper Name:
          </span>
          <span className="text-xs sm:text-sm text-amber-400 font-bold truncate">
            {test.title}
          </span>
        </div>

        {/* Right: Timer & View In */}
        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
          <ExamTimer initialSeconds={timeRemainingSeconds} onTimeUp={handleTimeUp} />

          <div className="hidden md:flex items-center gap-1 text-xs text-slate-200">
            <span>View In:</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-400 rounded px-1.5 py-0.5 text-xs focus:outline-none cursor-pointer"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          <div className="flex items-center">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* ── 2. Sections Sub-Bar ── */}
      <div className="bg-[#e2e8f0] dark:bg-slate-800/90 border-b border-gray-300 dark:border-slate-700 px-3 sm:px-5 py-1 flex items-center gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex-shrink-0 pr-1">
          Sections:
        </span>

        {hasSections ? (
          <div className="flex items-center gap-1.5">
            {sections.map((sec, idx) => {
              const isActive = idx === currentSectionIndex;
              return (
                <button
                  key={sec.id}
                  onClick={() => goToSection(idx)}
                  className={`px-3.5 py-1 text-xs font-bold rounded-t transition-all cursor-pointer whitespace-nowrap border ${
                    isActive
                      ? "bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 border-blue-500 border-b-transparent shadow-sm"
                      : "bg-[#cbd5e1] dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-300 dark:hover:bg-slate-600"
                  }`}
                >
                  {sec.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="px-3.5 py-1 text-xs font-bold rounded-t bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 border border-blue-500 border-b-transparent">
            All Questions
          </div>
        )}

        {/* Mobile palette toggle button */}
        <button
          onClick={() => setShowPalette((p) => !p)}
          className="lg:hidden ml-auto px-2 py-0.5 bg-blue-600 text-white rounded text-xs font-bold"
        >
          {showPalette ? "Hide Palette" : "View Palette"}
        </button>
      </div>

      {/* ── 3. Main Split View (Question Left + Palette Right) ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Question Pane */}
        <main className="flex-1 flex flex-col bg-white dark:bg-slate-950 overflow-hidden">
          {/* Scrollable Question Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {currentQuestion ? (
              <div className="max-w-4xl mx-auto space-y-3">
                {/* Live Peer Benchmark */}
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
                  selectedAnswer={selectedOption}
                  isMarked={markedForReview.has(currentQuestion.id)}
                  onAnswer={(answer) => handleSelectOption(answer)}
                  onToggleMark={() => toggleMarkForReview(currentQuestion.id)}
                  onClear={handleClearResponse}
                />
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                No question available
              </div>
            )}
          </div>

          {/* Bottom Action Strip */}
          <footer className="bg-[#f8fafc] dark:bg-slate-900 border-t border-gray-300 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 flex-shrink-0">
            {/* Left buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkAndNext}
                className="bg-[#6b5b95] hover:bg-[#5b4d82] text-white text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 rounded transition-colors shadow-sm cursor-pointer"
              >
                Mark for Review & Next
              </button>

              <button
                onClick={handleClearResponse}
                className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-gray-300 dark:border-slate-600 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded transition-colors cursor-pointer"
              >
                Clear Response
              </button>
            </div>

            {/* Right buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="bg-[#cbd5e1] hover:bg-[#b0bec5] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 disabled:opacity-40 text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded transition-colors cursor-pointer"
              >
                « Previous
              </button>

              <button
                onClick={handleSaveAndNext}
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 rounded transition-colors shadow-sm cursor-pointer"
              >
                Save & Next »
              </button>
            </div>
          </footer>
        </main>

        {/* Right: Question Palette Sidebar */}
        <aside
          className={`${
            showPalette ? "block" : "hidden"
          } lg:block w-full lg:w-80 flex-shrink-0 h-full fixed lg:static inset-0 z-40 lg:z-auto bg-white dark:bg-slate-900`}
        >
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
            user={user}
            onOpenQuestionPaper={() => setShowQuestionPaperModal(true)}
            onOpenInstructions={() => setShowInstructionsModal(true)}
            onSubmit={() => setShowSubmitModal(true)}
            sections={hasSections ? sections : undefined}
            currentSectionIndex={currentSectionIndex}
            sectionQuestionMap={sectionQuestionMap}
          />
        </aside>
      </div>

      {/* ── 4. Submit Modal ── */}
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
          activeTimeMs={getActiveTime()}
        />
      )}

      {/* ── 5. Question Paper View Modal ── */}
      {showQuestionPaperModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 bg-[#1c2e4a] text-white flex items-center justify-between">
              <h2 className="font-bold text-base">Question Paper: {test.title}</h2>
              <button
                onClick={() => setShowQuestionPaperModal(false)}
                className="text-white hover:text-amber-400 font-bold text-sm"
              >
                ✕ Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="border-b border-gray-200 dark:border-slate-800 pb-4">
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-2">
                    Q{idx + 1}. <LatexRenderer text={q.text} />
                  </div>
                  {q.options && Array.isArray(q.options) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4 text-xs text-slate-600 dark:text-slate-400">
                      {q.options.map((opt, oi) => (
                        <div key={oi}>
                          ({oi + 1}) <LatexRenderer text={typeof opt === "object" ? opt.text : opt} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 6. Instructions Modal ── */}
      {showInstructionsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-slate-800 mb-4">
              <h2 className="font-bold text-base text-slate-900 dark:text-white">Exam Instructions</h2>
              <button
                onClick={() => setShowInstructionsModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-3">
              <p>1. Total duration of examination is {test.duration} minutes.</p>
              <p>2. The clock will be set at the server. The countdown timer in the top right corner will display the remaining time.</p>
              <p>3. The Question Palette on the right shows the status of each question using symbols:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong className="text-green-600">Green:</strong> Answered</li>
                <li><strong className="text-red-600">Red:</strong> Not Answered</li>
                <li><strong>White/Grey Box:</strong> Not Visited</li>
                <li><strong className="text-purple-600">Purple:</strong> Marked for Review</li>
                <li><strong className="text-purple-600">Purple with Green dot:</strong> Answered & Marked for Review</li>
              </ul>
              <p>4. Click <strong>Save & Next</strong> to save answer for current question and proceed to next.</p>
            </div>
            <button
              onClick={() => setShowInstructionsModal(false)}
              className="mt-6 w-full bg-[#1c2e4a] text-white py-2.5 rounded font-bold text-xs uppercase"
            >
              Close Instructions
            </button>
          </div>
        </div>
      )}

      {/* ── 7. Violation Modal ── */}
      {showViolationModal && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-shake border border-red-500">
            <div className="bg-red-600 p-5 text-white text-center">
              <div className="text-4xl mb-2">🚨</div>
              <h2 className="font-extrabold text-lg">VIOLATION DETECTED</h2>
            </div>
            <div className="p-5 text-center">
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mb-4">
                {violationMessage}
              </p>
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full border-4 border-red-500 bg-red-50 dark:bg-red-950/40 mb-3">
                <span className="text-3xl font-extrabold text-red-600 font-mono">
                  {violationCountdown}
                </span>
              </div>
              <p className="text-xs text-red-600 font-bold mb-4">
                Auto-submitting in {violationCountdown} seconds
              </p>
              <div className="flex gap-2">
                <button
                  onClick={dismissViolation}
                  className="flex-1 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xs"
                >
                  ✓ Return to Test
                </button>
                <button
                  onClick={forceSubmit}
                  className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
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