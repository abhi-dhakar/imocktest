"use client";

export default function SolutionPalette({
  questions,
  answers,
  questionAttemptMap,
  currentIndex,
  onGoToQuestion,
  onClose,
  sections,
  currentSectionIndex,
  sectionQuestionMap,
  stats,
  filter,
  filteredIndices,
}) {
  const hasSections = sections && sections.length > 0 && sectionQuestionMap;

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
      const ua = Array.isArray(userAnswer) ? [...userAnswer].sort() : [userAnswer].sort();
      const ca = Array.isArray(correct) ? [...correct].sort() : [correct].sort();
      return JSON.stringify(ua) === JSON.stringify(ca);
    }
    if (question.type === "MATCH_THE_FOLLOWING") {
      return JSON.stringify(userAnswer) === JSON.stringify(correct);
    }
    return String(userAnswer) === String(correct);
  }

  function getStatusColor(question, isCurrent, isInFilter) {
    const ans = answers[question.id];
    const attempted = ans !== undefined && ans !== null;
    const correct = isCorrect(question, ans);
    const marked = questionAttemptMap[question.id]?.markedForReview;

    if (isCurrent) {
      return "bg-primary text-white ring-4 ring-primary/30 scale-110 z-10";
    }

    if (!isInFilter) {
      return "bg-gray-100 dark:bg-slate-800 text-gray-400 opacity-40";
    }

    if (!attempted) {
      return marked
        ? "bg-purple-500 text-white"
        : "bg-gray-300 dark:bg-slate-700 text-gray-600 dark:text-gray-300";
    }

    if (correct) {
      return marked
        ? "bg-green-600 text-white ring-2 ring-purple-500"
        : "bg-green-500 text-white";
    }

    return marked
      ? "bg-red-600 text-white ring-2 ring-purple-500"
      : "bg-red-500 text-white";
  }

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className="lg:hidden fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      <div className="fixed lg:relative right-0 top-0 bottom-0 z-50 w-72 sm:w-80 lg:w-72 bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 flex flex-col shadow-xl lg:shadow-none">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-sm">Question Overview</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {stats.correct}/{stats.total} correct
            </p>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Legend */}
        <div className="p-3 border-b border-gray-100 dark:border-slate-800 grid grid-cols-2 gap-1.5 text-[10px]">
          <LegendItem color="bg-green-500" label="Correct" count={stats.correct} />
          <LegendItem color="bg-red-500" label="Wrong" count={stats.wrong} />
          <LegendItem color="bg-gray-300 dark:bg-slate-700" label="Skipped" count={stats.skipped} textDark />
          <LegendItem color="bg-purple-500" label="Marked" count={stats.marked} />
        </div>

        {/* Question grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {hasSections ? (
            <div className="space-y-4">
              {sections.map((section, sIdx) => {
                const sectionQs = sectionQuestionMap.get(section.id) || [];
                if (sectionQs.length === 0) return null;

                // Find global indices for these questions
                let globalOffset = 0;
                for (let i = 0; i < sIdx; i++) {
                  globalOffset += (sectionQuestionMap.get(sections[i].id) || []).length;
                }

                const isCurrentSection = sIdx === currentSectionIndex;

                return (
                  <div key={section.id}>
                    <div
                      className={`flex items-center justify-between mb-2 pb-1.5 border-b ${
                        isCurrentSection
                          ? "border-primary text-primary"
                          : "border-gray-200 dark:border-slate-700 text-gray-500"
                      }`}
                    >
                      <span className="text-xs font-bold uppercase tracking-wide">
                        {section.name}
                      </span>
                      <span className="text-[10px]">
                        {sectionQs.length} Qs
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {sectionQs.map((q, i) => {
                        const globalIdx = globalOffset + i;
                        const isCurrent = globalIdx === currentIndex;
                        const isInFilter =
                          filter === "all" || filteredIndices.includes(globalIdx);

                        return (
                          <button
                            key={q.id}
                            onClick={() => onGoToQuestion(globalIdx)}
                            className={`h-9 w-9 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${getStatusColor(
                              q,
                              isCurrent,
                              isInFilter,
                            )}`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Unassigned questions */}
              {(sectionQuestionMap.get("__none__") || []).length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-gray-200 dark:border-slate-700 text-gray-500">
                    <span className="text-xs font-bold uppercase tracking-wide">
                      Other
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(sectionQuestionMap.get("__none__") || []).map((q) => {
                      const globalIdx = questions.indexOf(q);
                      const isCurrent = globalIdx === currentIndex;
                      const isInFilter =
                        filter === "all" || filteredIndices.includes(globalIdx);

                      return (
                        <button
                          key={q.id}
                          onClick={() => onGoToQuestion(globalIdx)}
                          className={`h-9 w-9 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${getStatusColor(
                            q,
                            isCurrent,
                            isInFilter,
                          )}`}
                        >
                          {globalIdx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isInFilter =
                  filter === "all" || filteredIndices.includes(idx);

                return (
                  <button
                    key={q.id}
                    onClick={() => onGoToQuestion(idx)}
                    className={`h-9 w-9 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${getStatusColor(
                      q,
                      isCurrent,
                      isInFilter,
                    )}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function LegendItem({ color, label, count, textDark }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`h-3 w-3 rounded ${color}`} />
      <span
        className={`font-semibold ${
          textDark
            ? "text-gray-600 dark:text-gray-300"
            : "text-gray-600 dark:text-gray-400"
        }`}
      >
        {label} ({count})
      </span>
    </div>
  );
}