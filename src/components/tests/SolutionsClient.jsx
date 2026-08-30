"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import SolutionQuestionDisplay from "./SolutionQuestionDisplay";
import SolutionPalette from "./SolutionPalette";
import ThemeToggle from "@/components/ThemeToggle";
import LatexRenderer from "@/components/LatexRenderer";

// ==================== SECTION HELPERS ====================

function buildSectionQuestionMap(questions, sections) {
  if (!sections || sections.length === 0) return null;
  const map = new Map();
  for (const section of sections) map.set(section.id, []);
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

function isCorrect(question, userAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false;
  const correct = question.correctAnswer;

  if (["MCQ", "ASSERTION_REASON", "CASE_STUDY"].includes(question.type)) {
    return String(userAnswer) === String(correct);
  }
  if (["INTEGER", "NUMERICAL"].includes(question.type)) {
    return parseFloat(userAnswer) === parseFloat(correct);
  }
  if (question.type === "MULTIPLE_CORRECT") {
    const userArr = Array.isArray(userAnswer)
      ? [...userAnswer].sort()
      : [userAnswer].sort();
    const correctArr = Array.isArray(correct)
      ? [...correct].sort()
      : [correct].sort();
    return JSON.stringify(userArr) === JSON.stringify(correctArr);
  }
  if (question.type === "MATCH_THE_FOLLOWING") {
    return JSON.stringify(userAnswer) === JSON.stringify(correct);
  }
  return String(userAnswer) === String(correct);
}

// ==================== MAIN SOLUTIONS CLIENT ====================

export default function SolutionsClient({
  test,
  attempt,
  user,
  questions: rawQuestions,
  savedResponses = {},
  questionAttemptMap = {},
  benchmarks = {},
}) {
  const router = useRouter();

  const sections = test.sections || [];
  const hasSections = sections.length > 0;

  const sectionQuestionMap = useMemo(
    () => buildSectionQuestionMap(rawQuestions, sections),
    [rawQuestions, sections],
  );

  const questions = useMemo(
    () => buildOrderedQuestions(rawQuestions, sections, sectionQuestionMap),
    [rawQuestions, sections, sectionQuestionMap],
  );

  const answers = savedResponses.answers || {};
  const markedForReview = new Set(savedResponses.markedForReview || []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [showPalette, setShowPalette] = useState(true);
  const [filter, setFilter] = useState("all");
  const [language, setLanguage] = useState("English");
  const [showQuestionPaperModal, setShowQuestionPaperModal] = useState(false);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null;
  const currentIsCorrect = currentQuestion
    ? isCorrect(currentQuestion, currentAnswer)
    : false;
  const currentAttempted =
    currentAnswer !== undefined && currentAnswer !== null;

  const { localIndex, sectionTotal } = getLocalIndex(
    currentIndex,
    sections,
    sectionQuestionMap,
  );
  const displayNumber = hasSections ? localIndex + 1 : currentIndex + 1;
  const displayTotal =
    hasSections && sectionTotal ? sectionTotal : questions.length;

  // Sync section tabs with active question
  useEffect(() => {
    if (!hasSections) return;
    const sIdx = getSectionIndexForQuestion(
      currentIndex,
      sections,
      sectionQuestionMap,
    );
    setCurrentSectionIndex(sIdx);
  }, [currentIndex, hasSections, sections, sectionQuestionMap]);

  // Generate filtered question indices
  const filteredIndices = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const userAns = answers[q.id];
        const attempted = userAns !== undefined && userAns !== null;
        const correct = isCorrect(q, userAns);
        const isMarked = questionAttemptMap[q.id]?.markedForReview;

        if (filter === "correct") return correct;
        if (filter === "wrong") return attempted && !correct;
        if (filter === "skipped") return !attempted;
        if (filter === "marked") return isMarked;
        return true;
      })
      .map(({ idx }) => idx);
  }, [questions, answers, filter, questionAttemptMap]);

  // Snap to first question in filtered subset
  useEffect(() => {
    if (filteredIndices.length > 0 && !filteredIndices.includes(currentIndex)) {
      setCurrentIndex(filteredIndices[0]);
    }
  }, [filter, filteredIndices, currentIndex]);

  // Stats calculation
  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let marked = 0;
    for (const q of questions) {
      const ans = answers[q.id];
      const isMarked = questionAttemptMap[q.id]?.markedForReview;
      if (isMarked) marked++;
      if (ans === undefined || ans === null) skipped++;
      else if (isCorrect(q, ans)) correct++;
      else wrong++;
    }
    return { correct, wrong, skipped, marked, total: questions.length };
  }, [questions, answers, questionAttemptMap]);

  const goToQuestion = useCallback((index) => {
    setCurrentIndex(index);
    if (window.innerWidth < 1024) setShowPalette(false);
  }, []);

  const goNext = useCallback(() => {
    const list =
      filter === "all" ? questions.map((_, i) => i) : filteredIndices;
    if (list.length === 0) return;

    const currentPos = list.indexOf(currentIndex);
    if (currentPos >= 0 && currentPos < list.length - 1) {
      setCurrentIndex(list[currentPos + 1]);
    }
  }, [filter, filteredIndices, currentIndex, questions]);

  const goPrev = useCallback(() => {
    const list =
      filter === "all" ? questions.map((_, i) => i) : filteredIndices;
    if (list.length === 0) return;

    const currentPos = list.indexOf(currentIndex);
    if (currentPos > 0) {
      setCurrentIndex(list[currentPos - 1]);
    }
  }, [filter, filteredIndices, currentIndex]);

  const goToSection = (sectionIdx) => {
    if (!hasSections) return;
    const startIdx = getSectionStartIndex(
      sectionIdx,
      sections,
      sectionQuestionMap,
    );
    setCurrentSectionIndex(sectionIdx);
    setCurrentIndex(startIdx);
    if (window.innerWidth < 1024) setShowPalette(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev]);

  const handleExit = () => {
    router.push(`/dashboard/tests/${test.id}/result/${attempt.id}`);
  };

  const activePositionInFilter = filteredIndices.indexOf(currentIndex) + 1;
  const isFirst =
    filter === "all" ? currentIndex === 0 : activePositionInFilter <= 1;
  const isLast =
    filter === "all"
      ? currentIndex === questions.length - 1
      : activePositionInFilter >= filteredIndices.length;

  return (
    <div
      className="fixed inset-0 bg-[#f1f5f9] dark:bg-slate-950 flex flex-col z-[9999] overflow-hidden select-none font-sans"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ── 1. Topmost Navy Header (Matching Exam Engine) ── */}
      <header className="bg-[#1c2e4a] text-white px-3 sm:px-5 py-2 flex items-center justify-between border-b border-slate-700 shadow-sm flex-shrink-0">
        {/* Left: Test Title */}
        <div className="flex items-center gap-1.5 min-w-0 pr-3">
          <span className="text-xs sm:text-sm text-slate-200 font-normal hidden sm:inline">
            Question Paper Name:
          </span>
          <span className="text-xs sm:text-sm text-amber-400 font-bold truncate">
            {test.title}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 ml-2 hidden md:inline">
            📖 Result & Solutions
          </span>
        </div>

        {/* Right: Language, Theme, Exit */}
        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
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

          <button
            onClick={handleExit}
            className="bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded transition-colors shadow-sm cursor-pointer"
          >
            ← Back to Result
          </button>
        </div>
      </header>

      {/* ── 2. Sections Sub-Bar & Solution Filter Tabs ── */}
      <div className="bg-[#e2e8f0] dark:bg-slate-800/90 border-b border-gray-300 dark:border-slate-700 px-3 sm:px-5 py-1 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-1">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex-shrink-0 pr-1">
            Sections:
          </span>

          {hasSections ? (
            <div className="flex items-center gap-1.5">
              {sections.map((sec, idx) => {
                const isActive = idx === currentSectionIndex;
                const qs = sectionQuestionMap?.get(sec.id) || [];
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
                    {sec.name} ({qs.length})
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-3.5 py-1 text-xs font-bold rounded-t bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 border border-blue-500 border-b-transparent">
              All Questions ({questions.length})
            </div>
          )}

          {/* Filter Pills */}
          <div className="flex items-center gap-1 border-l border-gray-300 dark:border-slate-700 pl-3 ml-2 flex-shrink-0">
            <button
              onClick={() => setFilter("all")}
              className={`px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer transition-all ${
                filter === "all"
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                  : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300"
              }`}
            >
              All ({stats.total})
            </button>
            <button
              onClick={() => setFilter("correct")}
              className={`px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer transition-all ${
                filter === "correct"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-emerald-50 border border-emerald-500 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200"
              }`}
            >
              Correct ({stats.correct})
            </button>
            <button
              onClick={() => setFilter("wrong")}
              className={`px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer transition-all ${
                filter === "wrong"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "bg-rose-50 border border-rose-500 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-200"
              }`}
            >
              Incorrect ({stats.wrong})
            </button>
            <button
              onClick={() => setFilter("skipped")}
              className={`px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer transition-all ${
                filter === "skipped"
                  ? "bg-slate-600 text-white shadow-sm"
                  : "bg-slate-50 border border-slate-500 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300"
              }`}
            >
              Skipped ({stats.skipped})
            </button>
          </div>
        </div>

        {/* Mobile palette toggle button */}
        <button
          onClick={() => setShowPalette((p) => !p)}
          className="lg:hidden px-2.5 py-1 bg-blue-600 text-white rounded text-xs font-bold flex-shrink-0 cursor-pointer"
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
              <SolutionQuestionDisplay
                question={currentQuestion}
                questionNumber={displayNumber}
                totalQuestions={displayTotal}
                globalNumber={currentIndex + 1}
                globalTotal={questions.length}
                userAnswer={currentAnswer}
                isCorrect={currentIsCorrect}
                attempted={currentAttempted}
                questionAttempt={questionAttemptMap[currentQuestion.id]}
                benchmark={benchmarks[currentQuestion.id]}
                isMarked={markedForReview.has(currentQuestion.id)}
              />
            ) : (
              <div className="text-center py-20 text-slate-400 text-sm">
                No matching questions found for this filter.
              </div>
            )}
          </div>

          {/* Bottom Action Strip (Matching Exam Engine) */}
          <footer className="bg-[#f8fafc] dark:bg-slate-900 border-t border-gray-300 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 flex-shrink-0">
            {/* Left status info */}
            <div className="flex items-center gap-2">
              <div
                className={`px-3 py-1.5 rounded text-xs font-bold ${
                  !currentAttempted
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700"
                    : currentIsCorrect
                      ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
                      : "bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800"
                }`}
              >
                {!currentAttempted
                  ? "○ Skipped"
                  : currentIsCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
              </div>

              <span className="text-xs text-slate-500 font-semibold pl-2">
                {filter === "all" ? (
                  `Question ${currentIndex + 1} of ${questions.length}`
                ) : (
                  `Question ${activePositionInFilter} of ${filteredIndices.length} (${filter})`
                )}
              </span>
            </div>

            {/* Right navigation buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={goPrev}
                disabled={isFirst}
                className="bg-[#cbd5e1] hover:bg-[#b0bec5] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 disabled:opacity-40 text-xs sm:text-sm font-semibold px-3.5 sm:px-4 py-2 rounded transition-colors cursor-pointer"
              >
                « Previous
              </button>

              <button
                onClick={goNext}
                disabled={isLast}
                className="bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 rounded transition-colors shadow-sm cursor-pointer disabled:opacity-40"
              >
                Next »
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
          <SolutionPalette
            questions={questions}
            answers={answers}
            questionAttemptMap={questionAttemptMap}
            currentIndex={currentIndex}
            onGoToQuestion={goToQuestion}
            onClose={() => setShowPalette(false)}
            user={user}
            onOpenQuestionPaper={() => setShowQuestionPaperModal(true)}
            onExit={handleExit}
            sections={hasSections ? sections : undefined}
            currentSectionIndex={currentSectionIndex}
            sectionQuestionMap={sectionQuestionMap}
            filter={filter}
            filteredIndices={filteredIndices}
          />
        </aside>
      </div>

      {/* ── 4. Question Paper View Modal (Matching Exam Engine) ── */}
      {showQuestionPaperModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 bg-[#1c2e4a] text-white flex items-center justify-between flex-shrink-0">
              <h2 className="font-bold text-sm sm:text-base">
                Question Paper: {test.title}
              </h2>
              <button
                onClick={() => setShowQuestionPaperModal(false)}
                className="text-white hover:text-amber-400 font-bold text-sm cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {questions.map((q, idx) => {
                const userAns = answers[q.id];
                const attempted = userAns !== undefined && userAns !== null;
                const correct = isCorrect(q, userAns);

                return (
                  <div
                    key={q.id}
                    className="border-b border-gray-200 dark:border-slate-800 pb-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                        Q{idx + 1}. <LatexRenderer text={q.text} />
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          !attempted
                            ? "bg-slate-100 text-slate-600"
                            : correct
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {!attempted
                          ? "Skipped"
                          : correct
                            ? "Correct"
                            : "Incorrect"}
                      </span>
                    </div>

                    {q.options && Array.isArray(q.options) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4 text-xs text-slate-600 dark:text-slate-400 mt-2">
                        {q.options.map((opt, oi) => (
                          <div key={oi}>
                            ({oi + 1}){" "}
                            <LatexRenderer
                              text={typeof opt === "object" ? opt.text : opt}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}