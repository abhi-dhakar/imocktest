"use client";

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
}) {
  const getStatus = (question, index) => {
    const id = question.id;
    const isAnswered = answers[id] !== undefined;
    const isMarked = markedForReview.has(id);
    const isVisited = visited.has(id);
    const isCurrent = index === currentIndex;

    if (isCurrent) return "current";
    if (isAnswered && isMarked) return "answered-marked";
    if (isAnswered) return "answered";
    if (isMarked) return "marked";
    if (isVisited) return "skipped";
    return "not-visited";
  };

  const statusStyles = {
    current:
      "bg-primary border-primary text-white ring-2 ring-primary ring-offset-2",
    "answered-marked": "bg-purple-500 border-purple-500 text-white",
    answered: "bg-green-500 border-green-500 text-white",
    marked:
      "bg-purple-200 dark:bg-purple-900/50 border-purple-400 text-purple-800 dark:text-purple-200",
    skipped:
      "bg-red-100 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-700 dark:text-red-400",
    "not-visited":
      "bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-400",
  };

  return (
    <div className="w-full lg:w-72 bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 flex flex-col overflow-hidden fixed inset-0 lg:static z-40 lg:z-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
        <h3 className="font-bold text-sm">Question Palette</h3>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
        >
          ✕
        </button>
      </div>

      {/* Legend */}
      <div className="p-3 border-b border-gray-100 dark:border-slate-800 grid grid-cols-2 gap-1.5 text-xs">
        <LegendItem
          color="bg-green-500"
          label={`Answered (${answeredCount})`}
        />
        <LegendItem
          color="bg-red-200 dark:bg-red-950/50 border border-red-300"
          label={`Skipped (${skippedCount})`}
          textColor="text-red-700 dark:text-red-400"
        />
        <LegendItem color="bg-purple-500" label={`Marked (${markedCount})`} />
        <LegendItem
          color="bg-gray-200 dark:bg-slate-700"
          label={`Not Visited (${notVisitedCount})`}
          textColor="text-gray-600 dark:text-gray-400"
        />
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-5 gap-2">
          {questions.map((question, idx) => {
            const status = getStatus(question, idx);
            return (
              <button
                key={question.id}
                onClick={() => onGoToQuestion(idx)}
                className={`h-10 w-full rounded-lg border-2 text-xs font-bold transition-all hover:scale-105 ${statusStyles[status]}`}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="p-3 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-500 space-y-1">
        <div className="flex justify-between">
          <span>Total Questions</span>
          <span className="font-bold">{questions.length}</span>
        </div>
        <div className="flex justify-between">
          <span>Answered</span>
          <span className="font-bold text-green-600">{answeredCount}</span>
        </div>
        <div className="flex justify-between">
          <span>Skipped</span>
          <span className="font-bold text-red-500">{skippedCount}</span>
        </div>
        <div className="flex justify-between">
          <span>Not Visited</span>
          <span className="font-bold text-gray-400">{notVisitedCount}</span>
        </div>
      </div>
    </div>
  );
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
