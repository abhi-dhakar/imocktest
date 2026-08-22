"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import SolutionQuestionDisplay from "./SolutionQuestionDisplay";
import SolutionPalette from "./SolutionPalette";
import ThemeToggle from "@/components/ThemeToggle";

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
    const userArr = Array.isArray(userAnswer) ? [...userAnswer].sort() : [userAnswer].sort();
    const correctArr = Array.isArray(correct) ? [...correct].sort() : [correct].sort();
    return JSON.stringify(userArr) === JSON.stringify(correctArr);
  }
  if (question.type === "MATCH_THE_FOLLOWING") {
    return JSON.stringify(userAnswer) === JSON.stringify(correct);
  }
  return String(userAnswer) === String(correct);
}

export default function SolutionsClient({
  test,
  attempt,
  questions: rawQuestions,
  savedResponses,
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

  // ── STRICT FILTER TRANSITION ──
  // If user changes filter, snap immediately to first question in that subset
  useEffect(() => {
    if (filteredIndices.length > 0 && !filteredIndices.includes(currentIndex)) {
      setCurrentIndex(filteredIndices[0]);
    }
  }, [filter, filteredIndices, currentIndex]);

  // Compute stats
  const stats = useMemo(() => {
    let correct = 0, wrong = 0, skipped = 0, marked = 0;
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

  // ── STRICT FILTER NAVIGATION ──
  const goNext = useCallback(() => {
    const list = filter === "all" ? questions.map((_, i) => i) : filteredIndices;
    if (list.length === 0) return;

    const currentPos = list.indexOf(currentIndex);
    if (currentPos >= 0 && currentPos < list.length - 1) {
      setCurrentIndex(list[currentPos + 1]);
    }
  }, [filter, filteredIndices, currentIndex, questions]);

  const goPrev = useCallback(() => {
    const list = filter === "all" ? questions.map((_, i) => i) : filteredIndices;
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

  // Determine local display tracking for active bottom nav stats
  const activePositionInFilter = filteredIndices.indexOf(currentIndex) + 1;

  return (
    <div className="fixed inset-0 bg-gray-50 dark:bg-slate-950 flex flex-col z-[9999] overflow-hidden">
      {/* ── Top Bar ── */}
      <SolutionTopBar
        test={test}
        stats={stats}
        onExit={handleExit}
        sections={sections}
        currentSectionIndex={currentSectionIndex}
        onSectionChange={goToSection}
        sectionQuestionMap={sectionQuestionMap}
        answers={answers}
        filter={filter}
        onFilterChange={setFilter}
      />

      {/* ── Main Content ── */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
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
              <div className="text-center text-gray-500 mt-20">
                No matching questions found for this filter.
              </div>
            )}
          </div>

          <SolutionBottomNav
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            onPrev={goPrev}
            onNext={goNext}
            onTogglePalette={() => setShowPalette((p) => !p)}
            isCorrect={currentIsCorrect}
            attempted={currentAttempted}
            filter={filter}
            filteredCount={filteredIndices.length}
            activePositionInFilter={activePositionInFilter}
          />
        </div>

        {showPalette && (
          <SolutionPalette
            questions={questions}
            answers={answers}
            questionAttemptMap={questionAttemptMap}
            currentIndex={currentIndex}
            onGoToQuestion={goToQuestion}
            onClose={() => setShowPalette(false)}
            sections={hasSections ? sections : undefined}
            currentSectionIndex={currentSectionIndex}
            sectionQuestionMap={sectionQuestionMap}
            stats={stats}
            filter={filter}
            filteredIndices={filteredIndices}
          />
        )}
      </div>
    </div>
  );
}

// ── SUB-COMPONENTS ──

function SolutionTopBar({
  test,
  stats,
  onExit,
  sections,
  currentSectionIndex,
  onSectionChange,
  sectionQuestionMap,
  answers,
  filter,
  onFilterChange,
}) {
  const hasSections = sections && sections.length > 0;

  const filters = [
    { key: "all", label: "All", count: stats.total, color: "bg-gray-900 dark:bg-white text-white dark:text-gray-900" },
    { key: "correct", label: "Correct", count: stats.correct, color: "bg-green-500 text-white" },
    { key: "wrong", label: "Wrong", count: stats.wrong, color: "bg-red-500 text-white" },
    { key: "skipped", label: "Skipped", count: stats.skipped, color: "bg-gray-500 text-white" },
    { key: "marked", label: "Marked", count: stats.marked, color: "bg-purple-500 text-white" },
  ];

  function getSectionProgress(section) {
    if (!sectionQuestionMap) return { answered: 0, total: 0 };
    const qs = sectionQuestionMap.get(section.id) || [];
    const answered = qs.filter((q) => answers[q.id] !== undefined).length;
    return { answered, total: qs.length };
  }

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex-shrink-0 select-none">
      <div className="px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold uppercase tracking-wide">
              📖 Solutions
            </span>
            <h1 className="font-heading font-bold text-sm sm:text-base truncate">
              {test.title}
            </h1>
          </div>
         
        </div>

        <ThemeToggle />

        <button
          onClick={onExit}
          className="bg-primary hover:bg-primary-hover text-white font-bold text-sm px-4 py-2 rounded-xl transition-colors cursor-pointer"
        >
          ← Back to Result
        </button>
      </div>

      <div className="px-4 pb-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide border-t border-gray-100 dark:border-slate-800 pt-2">
        {filters.map((f) => (
          <button
            key={`top-filter-${f.key}`}
            onClick={() => onFilterChange(f.key)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 cursor-pointer ${
              filter === f.key
                ? f.color + " shadow-md"
                : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            <span>{f.label}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
              filter === f.key ? "bg-white/25" : "bg-white dark:bg-slate-900"
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {hasSections && (
        <div className="px-4 pb-2 flex items-center gap-1.5 overflow-x-auto scrollbar-hide border-t border-gray-100 dark:border-slate-800 pt-2">
          {sections.map((section, idx) => {
            const isActive = idx === currentSectionIndex;
            const { answered, total } = getSectionProgress(section);

            return (
              <button
                key={`section-tab-${section.id}`}
                onClick={() => onSectionChange(idx)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 border cursor-pointer ${
                  isActive
                    ? "bg-primary text-white border-primary"
                    : "bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:border-primary/50"
                }`}
              >
                <span>{section.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                  isActive ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-slate-700 text-gray-500"
                }`}>
                  {answered}/{total}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SolutionBottomNav({
  currentIndex,
  totalQuestions,
  onPrev,
  onNext,
  onTogglePalette,
  isCorrect,
  attempted,
  filter,
  filteredCount,
  activePositionInFilter,
}) {
  const isFirst = filter === "all" ? currentIndex === 0 : activePositionInFilter <= 1;
  const isLast = filter === "all" ? currentIndex === totalQuestions - 1 : activePositionInFilter >= filteredCount;

  return (
    <div className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-4 py-3 flex-shrink-0 select-none">
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePalette}
          className="lg:hidden p-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
        >
          🗂️
        </button>

        <div className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
          !attempted
            ? "bg-gray-100 dark:bg-slate-800 text-gray-500"
            : isCorrect
              ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
              : "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
        }`}>
          {!attempted ? "○ Skipped" : isCorrect ? "✓ Correct" : "✗ Wrong"}
        </div>

        <div className="flex-1" />

        <button
          onClick={onPrev}
          disabled={isFirst}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          ← Prev
        </button>

        <span className="text-sm text-gray-500 min-w-[100px] text-center font-semibold">
          {filter === "all" ? (
            `${currentIndex + 1} / ${totalQuestions}`
          ) : (
            <>
              {activePositionInFilter} / {filteredCount}
              <span className="block text-[9px] text-primary font-bold uppercase tracking-wider mt-0.5">
                {filter} filter
              </span>
            </>
          )}
        </span>

        <button
          onClick={onNext}
          disabled={isLast}
          className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold disabled:opacity-30 transition-colors cursor-pointer"
        >
          Next →
        </button>
      </div>
    </div>
  );
}