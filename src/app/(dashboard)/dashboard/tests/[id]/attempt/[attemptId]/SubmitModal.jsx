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
  // Optional section props for per-section breakdown
  sections,
  sectionQuestionMap,
  // Optional timing display prop
  activeTimeMs,
}) {
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedForReview.size;
  const notVisitedCount = questions.length - visited.size;
  const skippedCount = visited.size - answeredCount;
  const unanswered = questions.length - answeredCount;
  const completionPercent = Math.round(
    (answeredCount / questions.length) * 100,
  );

  const hasSections = sections && sections.length > 0 && sectionQuestionMap;

  // Format time helper if activeTimeMs is provided
  const formatActiveTime = (ms) => {
    if (!ms) return null;
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}m ${s}s`;
  };

  // Per-section stats
  const sectionStats = hasSections
    ? sections.map((section) => {
        const qs = sectionQuestionMap.get(section.id) || [];
        const answered = qs.filter((q) => answers[q.id] !== undefined).length;
        return {
          section,
          total: qs.length,
          answered,
          percent: qs.length > 0 ? Math.round((answered / qs.length) * 100) : 0,
        };
      })
    : [];

  // Ring calc
  const ringCircumference = 2 * Math.PI * 42;
  const ringDashoffset = ringCircumference * (1 - completionPercent / 100);

  const isComplete = unanswered === 0;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden max-h-[92vh] flex flex-col">
        {/* ── Header ── */}
        <div
          className={`relative overflow-hidden px-6 pt-6 pb-4 ${
            isComplete
              ? "bg-gradient-to-br from-green-500 to-emerald-700"
              : "bg-gradient-to-br from-primary to-blue-800"
          } text-white`}
        >
          {/* Decorative background circles */}
          <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/5" />

          <div className="relative flex items-center gap-4">
            {/* Progress Ring */}
            <div className="relative flex-shrink-0">
              <svg
                width="100"
                height="100"
                viewBox="0 0 100 100"
                className="-rotate-90"
              >
                {/* Background ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="8"
                />
                {/* Progress ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashoffset}
                  className="transition-all duration-700"
                />
              </svg>
              {/* Center number */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold leading-none">
                  {completionPercent}%
                </span>
                <span className="text-[10px] uppercase tracking-wider opacity-80 mt-0.5">
                  Done
                </span>
              </div>
            </div>

            {/* Title */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-xl font-extrabold leading-tight truncate">
                  {isComplete ? "Ready to Submit!" : "Submit Test?"}
                </h2>
                {activeTimeMs && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 font-medium">
                    ⏱ {formatActiveTime(activeTimeMs)}
                  </span>
                )}
              </div>
              <p className="text-white/80 text-sm mt-1">
                {isComplete
                  ? "You've answered all questions"
                  : `${answeredCount} of ${questions.length} answered`}
              </p>
              <p className="text-white/60 text-xs mt-1.5">
                ⚠️ This action cannot be undone
              </p>
            </div>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto">
          {/* ── Stat Pills ── */}
          <div className="p-5 grid grid-cols-4 gap-2">
            <StatPill
              icon="✓"
              value={answeredCount}
              label="Answered"
              color="green"
            />
            <StatPill
              icon="✕"
              value={unanswered}
              label="Unattempted"
              color="red"
            />
            <StatPill
              icon="🔖"
              value={markedCount}
              label="Marked"
              color="purple"
            />
            <StatPill
              icon="○"
              value={notVisitedCount}
              label="Skipped"
              color="gray"
            />
          </div>

          {/* ── Section Breakdown (if sections exist) ── */}
          {hasSections && (
            <div className="px-5 pb-3">
              <div className="border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    Section Progress
                  </span>
                  <span className="text-xs text-gray-500">
                    {sections.length} sections
                  </span>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-slate-800">
                  {sectionStats.map(({ section, total, answered, percent }) => {
                    const isSecComplete = answered === total && total > 0;
                    return (
                      <div
                        key={section.id}
                        className="px-4 py-2.5 flex items-center gap-3"
                      >
                        {/* Status dot */}
                        <div
                          className={`h-2 w-2 rounded-full flex-shrink-0 ${
                            isSecComplete
                              ? "bg-green-500"
                              : answered > 0
                                ? "bg-amber-400"
                                : "bg-gray-300 dark:bg-slate-600"
                          }`}
                        />

                        {/* Name */}
                        <span className="text-xs font-semibold flex-1 truncate">
                          {section.name}
                        </span>

                        {/* Mini progress bar */}
                        <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isSecComplete ? "bg-green-500" : "bg-primary"
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>

                        {/* Count */}
                        <span
                          className={`text-xs font-bold w-12 text-right ${
                            isSecComplete
                              ? "text-green-600 dark:text-green-400"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {answered}/{total}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Warnings ── */}
          {unanswered > 0 && (
            <div className="mx-5 mb-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-xl p-3.5 flex items-start gap-3">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <div className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                You have <strong>{unanswered}</strong> unanswered question
                {unanswered > 1 ? "s" : ""}. Unanswered questions won&apos;t
                deduct marks but you&apos;ll miss potential points.
              </div>
            </div>
          )}

          {markedCount > 0 && (
            <div className="mx-5 mb-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900 rounded-xl p-3.5 flex items-start gap-3">
              <span className="text-xl flex-shrink-0">🔖</span>
              <div className="text-xs text-purple-800 dark:text-purple-300 leading-relaxed">
                You marked <strong>{markedCount}</strong> question
                {markedCount > 1 ? "s" : ""} for review. Consider revisiting
                them before submitting.
              </div>
            </div>
          )}

          {/* ── Error ── */}
          {error && (
            <div className="mx-5 mb-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl p-3.5 flex items-start gap-3">
              <span className="text-xl flex-shrink-0">🚫</span>
              <div className="text-xs text-red-700 dark:text-red-400 leading-relaxed font-medium">
                {error}
              </div>
            </div>
          )}
        </div>

        {/* ── Sticky Footer Buttons ── */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2.5">
          <button
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-slate-700 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
          >
            ← Continue Test
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className={`flex-1 py-3 rounded-xl text-white font-bold text-sm transition-all disabled:opacity-50 cursor-pointer shadow-lg inline-flex items-center justify-center gap-2 ${
              isComplete
                ? "bg-green-600 hover:bg-green-700 shadow-green-500/30"
                : "bg-red-600 hover:bg-red-700 shadow-red-500/30"
            }`}
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>{isComplete ? "✓ Submit" : "Submit Anyway"}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Stat Pill ────────────────────────────────────────────
function StatPill({ icon, value, label, color }) {
  const colors = {
    green: {
      bg: "bg-green-50 dark:bg-green-950/30",
      text: "text-green-700 dark:text-green-400",
      border: "border-green-200 dark:border-green-900",
    },
    red: {
      bg: "bg-red-50 dark:bg-red-950/30",
      text: "text-red-700 dark:text-red-400",
      border: "border-red-200 dark:border-red-900",
    },
    purple: {
      bg: "bg-purple-50 dark:bg-purple-950/30",
      text: "text-purple-700 dark:text-purple-400",
      border: "border-purple-200 dark:border-purple-900",
    },
    gray: {
      bg: "bg-gray-50 dark:bg-slate-800",
      text: "text-gray-600 dark:text-gray-400",
      border: "border-gray-200 dark:border-slate-700",
    },
  };
  const c = colors[color];

  return (
    <div
      className={`${c.bg} ${c.border} border rounded-xl px-2 py-2.5 text-center`}
    >
      <div className={`text-base ${c.text}`}>{icon}</div>
      <div className={`text-xl font-extrabold ${c.text} leading-none mt-1`}>
        {value}
      </div>
      <div className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wide truncate">
        {label}
      </div>
    </div>
  );
}