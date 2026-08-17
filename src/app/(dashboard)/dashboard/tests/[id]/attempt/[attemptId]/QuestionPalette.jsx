"use client";

const statusStyles = {
  current:
    "bg-primary border-primary text-white ring-2 ring-primary ring-offset-2 dark:ring-offset-slate-900",
  "answered-marked": "bg-purple-500 border-purple-500 text-white",
  answered: "bg-green-500 border-green-500 text-white",
  marked:
    "bg-purple-200 dark:bg-purple-900/50 border-purple-400 text-purple-800 dark:text-purple-200",
  skipped:
    "bg-red-100 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-700 dark:text-red-400",
  "not-visited":
    "bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-400",
};

function getStatus(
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

  if (globalIndex === currentIndex) return "current";
  if (isAnswered && isMarked) return "answered-marked";
  if (isAnswered) return "answered";
  if (isMarked) return "marked";
  if (isVisited) return "skipped";
  return "not-visited";
}

function LegendItem({
  color,
  label,
  textColor = "text-gray-700 dark:text-gray-300",
}) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`h-3 w-3 rounded-sm flex-shrink-0 ${color}`} />
      <span className={textColor}>{label}</span>
    </div>
  );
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
  // Section props
  sections,
  currentSectionIndex = 0,
  sectionQuestionMap,
}) {
  const hasSections = sections && sections.length > 0 && sectionQuestionMap;

  // ── Which questions to show + their global offset ──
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

  // ── Stats for current view ──
  let viewStats = {
    answered: answeredCount,
    marked: markedCount,
    skipped: skippedCount,
    notVisited: notVisitedCount,
  };

  if (hasSections) {
    let a = 0,
      m = 0,
      s = 0,
      nv = 0;
    for (const q of gridQuestions) {
      const isAnswered = answers[q.id] !== undefined;
      const isVisited = visited.has(q.id);
      if (isAnswered) a++;
      if (markedForReview.has(q.id)) m++;
      if (isVisited && !isAnswered) s++;
      if (!isVisited) nv++;
    }
    viewStats = { answered: a, marked: m, skipped: s, notVisited: nv };
  }

  return (
    <div className="w-full lg:w-72 bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 flex flex-col overflow-hidden fixed inset-0 lg:static z-40 lg:z-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
        <div className="min-w-0">
          <h3 className="font-bold text-sm">Question Palette</h3>
          {hasSections && activeSection && (
            <p className="text-xs text-primary font-semibold truncate mt-0.5">
              {activeSection.name}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer flex-shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Legend */}
      <div className="p-3 border-b border-gray-100 dark:border-slate-800 grid grid-cols-2 gap-1.5 text-xs">
        <LegendItem
          color="bg-green-500"
          label={`Answered (${viewStats.answered})`}
        />
        <LegendItem
          color="bg-red-200 dark:bg-red-950/50 border border-red-300"
          label={`Skipped (${viewStats.skipped})`}
          textColor="text-red-700 dark:text-red-400"
        />
        <LegendItem
          color="bg-purple-500"
          label={`Marked (${viewStats.marked})`}
        />
        <LegendItem
          color="bg-gray-200 dark:bg-slate-700"
          label={`Not Visited (${viewStats.notVisited})`}
          textColor="text-gray-600 dark:text-gray-400"
        />
      </div>

      {/* Grid — LOCAL numbering (1..N per section) */}
      <div className="flex-1 overflow-y-auto p-3">
        {gridQuestions.length === 0 ? (
          <div className="text-center py-8 text-xs text-gray-400">
            No questions in this section
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {gridQuestions.map((question, localIdx) => {
              const globalIdx = gridOffset + localIdx;
              const status = getStatus(
                question,
                globalIdx,
                answers,
                markedForReview,
                visited,
                currentIndex,
              );
              return (
                <button
                  key={question.id}
                  onClick={() => onGoToQuestion(globalIdx)}
                  className={`h-10 w-full rounded-lg border-2 text-xs font-bold transition-all hover:scale-105 cursor-pointer ${statusStyles[status]}`}
                  title={`Question ${localIdx + 1}`}
                >
                  {localIdx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="p-3 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-500 space-y-1">
        <div className="flex justify-between">
          <span>{hasSections ? "Section Questions" : "Total Questions"}</span>
          <span className="font-bold">{gridQuestions.length}</span>
        </div>
        <div className="flex justify-between">
          <span>Answered</span>
          <span className="font-bold text-green-600">{viewStats.answered}</span>
        </div>
        <div className="flex justify-between">
          <span>Skipped</span>
          <span className="font-bold text-red-500">{viewStats.skipped}</span>
        </div>
        <div className="flex justify-between">
          <span>Not Visited</span>
          <span className="font-bold text-gray-400">
            {viewStats.notVisited}
          </span>
        </div>

        {hasSections && (
          <div className="pt-2 mt-2 border-t border-gray-100 dark:border-slate-800 flex justify-between">
            <span>Overall</span>
            <span className="font-bold text-primary">
              {answeredCount}/{questions.length}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
