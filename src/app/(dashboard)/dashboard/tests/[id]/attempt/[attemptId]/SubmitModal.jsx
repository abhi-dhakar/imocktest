"use client";

export default function SubmitModal({
  questions,
  answers,
  markedForReview,
  visited,
  isSubmitting,
  error,
  onConfirm,
  onCancel,
}) {
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.size;
  const notVisitedCount = questions.length - visited.size;
  const skippedCount = visited.size - answeredCount;
  const unanswered = questions.length - answeredCount;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-red-600 p-5 text-white text-center">
          <div className="text-4xl mb-2">📋</div>
          <h2 className="font-heading text-xl font-extrabold">Submit Test?</h2>
          <p className="text-red-100 text-sm mt-1">
            This action cannot be undone
          </p>
        </div>

        {/* Stats */}
        <div className="p-5 grid grid-cols-2 gap-3">
          <StatBox
            label="Answered"
            value={answeredCount}
            color="green"
            icon="✅"
          />
          <StatBox
            label="Unanswered"
            value={unanswered}
            color="red"
            icon="❌"
          />
          <StatBox
            label="Marked for Review"
            value={markedCount}
            color="purple"
            icon="🔖"
          />
          <StatBox
            label="Not Visited"
            value={notVisitedCount}
            color="gray"
            icon="👁️"
          />
        </div>

        {/* Warning */}
        {unanswered > 0 && (
          <div className="mx-5 mb-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-xl p-3 text-sm text-yellow-800 dark:text-yellow-300">
            ⚠️ You have <strong>{unanswered}</strong> unanswered question
            {unanswered > 1 ? "s" : ""}. Unanswered questions won't affect your
            score negatively.
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mx-5 mb-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="p-5 pt-0 flex gap-3">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-slate-700 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            Continue Test
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Now"}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, color, icon }) {
  const colors = {
    green:
      "bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400",
    red: "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400",
    purple:
      "bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400",
    gray: "bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-400",
  };

  return (
    <div className={`${colors[color]} rounded-xl p-3 text-center`}>
      <div className="text-xl">{icon}</div>
      <div className="text-2xl font-extrabold mt-1">{value}</div>
      <div className="text-xs font-semibold mt-0.5">{label}</div>
    </div>
  );
}
