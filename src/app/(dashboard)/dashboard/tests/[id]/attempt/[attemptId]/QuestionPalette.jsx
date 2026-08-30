"use client";

import { useMemo } from "react";

// ── Shape calculation function ──
function getQuestionStatus(
  question,
  globalIndex,
  answers,
  markedForReview,
  visited,
  currentIndex,
) {
  const id = question.id;
  const isAnswered = answers[id] !== undefined;
  const isMarked = markedForReview.has(id);
  const isVisited = visited.has(id);

  if (isAnswered && isMarked) return "answered-marked";
  if (isAnswered) return "answered";
  if (isMarked) return "marked";
  if (isVisited) return "not-answered";
  return "not-visited";
}

export default function QuestionPalette({
  questions,
  answers,
  markedForReview,
  visited,
  currentIndex,
  onGoToQuestion,
  answeredCount,
  markedCount,
  notVisitedCount,
  skippedCount,
  onClose,
  user,
  onOpenQuestionPaper,
  onOpenInstructions,
  onSubmit,
  // Section props
  sections,
  currentSectionIndex = 0,
  sectionQuestionMap,
}) {
  const hasSections = sections && sections.length > 0 && sectionQuestionMap;

  // Which questions to show + their global offset
  let gridQuestions = questions;
  let gridOffset = 0;
  let activeSection = null;

  if (hasSections) {
    activeSection = sections[currentSectionIndex];
    if (activeSection) {
      gridQuestions = sectionQuestionMap.get(activeSection.id) || [];
      for (let i = 0; i < currentSectionIndex; i++) {
        gridOffset += (sectionQuestionMap.get(sections[i].id) || []).length;
      }
    }
  }

  // Calculate TCS iON standard 5-status categories
  const stats = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let marked = 0;
    let answeredMarked = 0;

    const list = hasSections ? gridQuestions : questions;

    for (const q of list) {
      const isAns = answers[q.id] !== undefined;
      const isMkd = markedForReview.has(q.id);
      const isVis = visited.has(q.id);

      if (isAns && isMkd) answeredMarked++;
      else if (isAns) answered++;
      else if (isMkd) marked++;
      else if (isVis) notAnswered++;
      else notVisited++;
    }

    return {
      answered,
      notAnswered,
      notVisited,
      marked,
      answeredMarked,
    };
  }, [hasSections, gridQuestions, questions, answers, markedForReview, visited]);

  const padNumber = (n) => String(n).padStart(2, "0");

  return (
    <div className="w-full lg:w-80 bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 flex flex-col h-full overflow-hidden select-none">
      {/* ── Candidate Profile Header ── */}
      <div className="p-3.5 bg-slate-50 dark:bg-slate-900/90 border-b border-gray-200 dark:border-slate-800 flex items-center gap-3">
        {/* Photo Box */}
        <div className="h-14 w-12 flex-shrink-0 border border-gray-300 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 rounded flex flex-col items-center justify-center overflow-hidden">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt="Candidate"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 tracking-tighter">
              PHOTO
            </span>
          )}
        </div>

        {/* Candidate Info */}
        <div className="min-w-0 flex-1">
          <div className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100 truncate">
            {user?.name || "Candidate"}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate mt-0.5">
            Roll No: <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.rollNo || "Not Assigned"}</span>
          </div>
        </div>

        {/* Mobile close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-lg"
          >
            ✕
          </button>
        )}
      </div>

      {/* ── Status Count Badges & Legends ── */}
      <div className="p-3 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 text-[11px]">
        <div className="grid grid-cols-2 gap-x-2 gap-y-2.5">
          {/* 1. Answered */}
          <div className="flex items-center gap-2">
            <div
              className="h-7 w-7 flex-shrink-0 bg-[#28a745] text-white font-bold flex items-center justify-center text-xs shadow-sm"
              style={{
                clipPath: "polygon(50% 0%, 100% 25%, 100% 100%, 0% 100%, 0% 25%)",
              }}
            >
              {stats.answered}
            </div>
            <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">
              Answered
            </span>
          </div>

          {/* 2. Not Answered */}
          <div className="flex items-center gap-2">
            <div
              className="h-7 w-7 flex-shrink-0 bg-[#dc3545] text-white font-bold flex items-center justify-center text-xs shadow-sm"
              style={{
                clipPath: "polygon(0% 0%, 100% 0%, 100% 75%, 50% 100%, 0% 75%)",
              }}
            >
              {stats.notAnswered}
            </div>
            <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">
              Not Answered
            </span>
          </div>

          {/* 3. Not Visited */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 flex-shrink-0 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center text-xs rounded-sm shadow-sm">
              {stats.notVisited}
            </div>
            <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">
              Not Visited
            </span>
          </div>

          {/* 4. Marked for Review */}
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 flex-shrink-0 bg-[#7c3aed] text-white font-bold flex items-center justify-center text-xs rounded-full shadow-sm">
              {stats.marked}
            </div>
            <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">
              Marked for Review
            </span>
          </div>
        </div>

        {/* 5. Ans & Marked for Review (span full width) */}
        <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-gray-100 dark:border-slate-800/80">
          <div className="h-7 w-7 flex-shrink-0 bg-[#7c3aed] text-white font-bold flex items-center justify-center text-xs rounded-full relative shadow-sm">
            {stats.answeredMarked}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#28a745] border-2 border-white dark:border-slate-900" />
          </div>
          <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] leading-tight">
            Ans & Marked for Review <span className="text-[10px] text-slate-500 block">(will be evaluated)</span>
          </span>
        </div>
      </div>

      {/* ── Question Palette Title Bar ── */}
      <div className="bg-[#1c2e4a] text-white text-xs font-bold px-3.5 py-1.5 flex items-center justify-between">
        <span>Question Palette:</span>
        {hasSections && activeSection && (
          <span className="text-[10px] text-amber-300 truncate max-w-[140px]">
            {activeSection.name}
          </span>
        )}
      </div>

      {/* ── Question Grid Buttons ── */}
      <div className="flex-1 overflow-y-auto p-3.5 bg-slate-50/50 dark:bg-slate-900/40">
        {gridQuestions.length === 0 ? (
          <div className="text-center py-6 text-xs text-gray-400">
            No questions in this section
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 place-items-center">
            {gridQuestions.map((question, localIdx) => {
              const globalIdx = gridOffset + localIdx;
              const status = getQuestionStatus(
                question,
                globalIdx,
                answers,
                markedForReview,
                visited,
                currentIndex,
              );
              const isCurrent = globalIdx === currentIndex;
              const displayNum = padNumber(localIdx + 1);

              return (
                <button
                  key={question.id}
                  onClick={() => onGoToQuestion(globalIdx)}
                  title={`Question ${localIdx + 1}`}
                  className={`cursor-pointer transition-transform hover:scale-105 active:scale-95 ${
                    isCurrent ? "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 rounded-sm" : ""
                  }`}
                >
                  {status === "answered" ? (
                    <div
                      className="h-9 w-9 bg-[#28a745] text-white font-bold text-xs flex items-center justify-center shadow-sm"
                      style={{
                        clipPath: "polygon(50% 0%, 100% 25%, 100% 100%, 0% 100%, 0% 25%)",
                      }}
                    >
                      {displayNum}
                    </div>
                  ) : status === "not-answered" ? (
                    <div
                      className="h-9 w-9 bg-[#dc3545] text-white font-bold text-xs flex items-center justify-center shadow-sm"
                      style={{
                        clipPath: "polygon(0% 0%, 100% 0%, 100% 75%, 50% 100%, 0% 75%)",
                      }}
                    >
                      {displayNum}
                    </div>
                  ) : status === "answered-marked" ? (
                    <div className="h-9 w-9 bg-[#7c3aed] text-white font-bold text-xs flex items-center justify-center rounded-full relative shadow-sm">
                      {displayNum}
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#28a745] border-2 border-white dark:border-slate-900" />
                    </div>
                  ) : status === "marked" ? (
                    <div className="h-9 w-9 bg-[#7c3aed] text-white font-bold text-xs flex items-center justify-center rounded-full shadow-sm">
                      {displayNum}
                    </div>
                  ) : (
                    /* Not Visited */
                    <div className="h-9 w-9 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center rounded-sm shadow-sm hover:border-blue-400">
                      {displayNum}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Bottom Action Links & Submit Button ── */}
      <div className="p-3 bg-slate-100/80 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs px-1 text-blue-700 dark:text-blue-400 font-medium">
          <button
            onClick={onOpenQuestionPaper}
            className="hover:underline cursor-pointer"
          >
            Question Paper
          </button>
          <button
            onClick={onOpenInstructions}
            className="hover:underline cursor-pointer"
          >
            Instructions
          </button>
        </div>

        <button
          onClick={onSubmit}
          className="w-full bg-[#1c2e4a] hover:bg-[#16253c] text-white font-extrabold text-xs sm:text-sm py-2.5 rounded tracking-wider transition-colors uppercase shadow cursor-pointer"
        >
          SUBMIT
        </button>
      </div>
    </div>
  );
}
