"use client";

import LatexRenderer from "@/components/LatexRenderer";

export default function SolutionQuestionDisplay({
  question,
  questionNumber,
  totalQuestions,
  globalNumber,
  globalTotal,
  userAnswer,
  isCorrect,
  attempted,
  questionAttempt,
  benchmark,
  isMarked,
}) {
  const q = question;

  const formatMs = (ms) => {
    if (!ms) return "0s";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  };

  const statusInfo = !attempted
    ? { label: "Skipped", color: "gray", icon: "○" }
    : isCorrect
      ? { label: "Correct", color: "green", icon: "✓" }
      : { label: "Incorrect", color: "red", icon: "✗" };

  // Safe fallback metrics
  const yourTime = questionAttempt?.totalTimeSpent || 0;
  const visitCount = questionAttempt?.visitCount || 0;
  const medianTime = benchmark?.medianTime != null ? benchmark.medianTime : null;
  const avgTime = benchmark?.averageTime != null ? benchmark.averageTime : null;
  const correctRate = benchmark?.correctAnswerRate != null ? benchmark.correctAnswerRate : null;

  // Safe comparison calculations
  const diffTime =
    questionAttempt && medianTime != null ? yourTime - medianTime : 0;
  const isSlower = diffTime > 0;
  const isSignificant =
    questionAttempt && medianTime != null
      ? Math.abs(diffTime) > medianTime * 0.3
      : false;

  return (
    <div className="max-w-4xl mx-auto space-y-4 select-none">
      {/* ── UNIFIED HEADER OVERVIEW BOX ── */}
      <div
        className={`rounded-2xl border-2 transition-all p-5 flex flex-col gap-4 ${
          !attempted
            ? "bg-gray-50 dark:bg-slate-900/60 border-gray-200 dark:border-slate-800"
            : isCorrect
              ? "bg-green-50/60 dark:bg-green-950/10 border-green-200 dark:border-green-900/30"
              : "bg-red-50/60 dark:bg-red-950/10 border-red-200 dark:border-red-900/30"
        }`}
      >
        {/* Top Row: Question Identity, Difficulty, Subjects & Marks */}
        <div className="flex items-start gap-4 min-w-0">
          {/* Status Icon Indicator */}
          <div
            className={`h-12 w-12 rounded-xl flex-shrink-0 flex items-center justify-center font-extrabold text-xl shadow-sm ${
              !attempted
                ? "bg-gray-200 dark:bg-slate-700 text-gray-500"
                : isCorrect
                  ? "bg-green-500 text-white"
                  : "bg-red-500 text-white"
            }`}
          >
            {statusInfo.icon}
          </div>

          {/* Question Metadata */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-lg font-extrabold text-gray-900 dark:text-gray-100">
                Question {questionNumber}
                {globalNumber !== questionNumber && (
                  <span className="text-xs text-gray-400 font-normal normal-case ml-1.5">
                    (Q{globalNumber} overall)
                  </span>
                )}
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  !attempted
                    ? "bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300"
                    : isCorrect
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                }`}
              >
                {statusInfo.label}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  q.difficulty === "EASY"
                    ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                    : q.difficulty === "MEDIUM"
                      ? "bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400"
                      : "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                }`}
              >
                {q.difficulty}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {q.topic?.chapter?.subject?.name && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                  {q.topic.chapter.subject.name}
                </span>
              )}
              {q.topic?.chapter?.name && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 font-medium">
                  {q.topic.chapter.name}
                </span>
              )}
              {isMarked && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 font-semibold">
                  🔖 Marked
                </span>
              )}
              <span className="text-xs px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-bold text-gray-600 dark:text-gray-300">
                {isCorrect ? `+${q.positiveMarks}` : `-${q.negativeMarks}`} Marks
              </span>
            </div>
          </div>
        </div>

        {/* ── 4 STATS IN A SINGLE HORIZONTAL LINE ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-dashed border-gray-200 dark:border-slate-800">
          
          {/* Cell 1: Your Effort & Visits */}
          <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-0.5">
              Your Time
            </span>
            <span
              className={`text-sm font-extrabold font-mono block ${
                isSignificant && isSlower
                  ? "text-red-500"
                  : "text-gray-800 dark:text-gray-200"
              }`}
            >
              ⏱ {questionAttempt ? formatMs(yourTime) : "0s"}
            </span>
            <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
              👁 {visitCount} {visitCount === 1 ? "visit" : "visits"}
            </span>
          </div>

          {/* Cell 2: Typical Pace (Median) */}
          <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-0.5">
              Typical Time
            </span>
            <span className="text-sm font-extrabold text-gray-800 dark:text-gray-200 font-mono block">
              📊 {medianTime != null ? formatMs(medianTime) : "—"}
            </span>
            <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
              Median pace
            </span>
          </div>

          {/* Cell 3: Average Time (Mean) */}
          <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-0.5">
              Average Time
            </span>
            <span className="text-sm font-extrabold text-gray-800 dark:text-gray-200 font-mono block">
              📈 {avgTime != null ? formatMs(avgTime) : "—"}
            </span>
            <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
              Class average
            </span>
          </div>

          {/* Cell 4: Class Accuracy */}
          <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold block mb-0.5">
              Class Accuracy
            </span>
            <span className="text-sm font-extrabold text-gray-800 dark:text-gray-200 font-mono block">
              🎯 {correctRate != null ? `${correctRate}%` : "—"}
            </span>
            <span className="text-[10px] text-gray-500 font-medium block mt-0.5">
              Solved correct
            </span>
          </div>
        </div>

        {/* Bottom Bar Comparison Insight */}
        {questionAttempt && medianTime != null && (
          <div className="pt-2.5 border-t border-dashed border-gray-200 dark:border-slate-800 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 leading-none">
              💡
              {isSignificant ? (
                <span>
                  You were <strong>{formatMs(Math.abs(diffTime))}</strong>{" "}
                  {isSlower ? "slower" : "faster"} than typical.
                </span>
              ) : (
                <span>Your timing is optimal and aligned with class benchmarks.</span>
              )}
            </span>
            {correctRate != null && (
              <span className="text-primary font-bold">
                🎯 {correctRate}% students solved this correctly
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Question Text ── */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
          Question
        </div>
        <LatexRenderer
          text={q.text}
          className="text-base text-gray-900 dark:text-gray-100 leading-relaxed"
          block
        />

        {q.images && q.images.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-4">
            {q.images.map((img, i) => (
              <img
                key={`q-img-${i}`}
                src={img}
                alt={`Question ${questionNumber} image`}
                className="max-h-64 rounded-lg border border-gray-200 dark:border-slate-700"
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Options ── */}
      {q.options && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
            Options
          </div>
          <AnswerOptions
            question={q}
            userAnswer={userAnswer}
            attempted={attempted}
          />
        </div>
      )}

      {/* ── Answer Summary ── */}
      <div className="grid md:grid-cols-2 gap-3">
        <AnswerBox
          label="Your Answer"
          answer={userAnswer}
          question={q}
          attempted={attempted}
          isCorrect={isCorrect}
          isUser
        />
        <AnswerBox
          label="Correct Answer"
          answer={q.correctAnswer}
          question={q}
          attempted={true}
          isCorrect={true}
        />
      </div>

      {/* ── Explanation ── */}
      {q.explanation && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-2 border-blue-200 dark:border-blue-900 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">💡</span>
            <span className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
              Explanation
            </span>
          </div>
          <LatexRenderer
            text={q.explanation}
            className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed"
            block
          />
        </div>
      )}
    </div>
  );
}

// ── Answer Options & Box Subcomponents ──

function AnswerOptions({ question, userAnswer, attempted }) {
  const q = question;
  const optionsArray = Array.isArray(q.options)
    ? q.options
    : Object.values(q.options);

  const getCorrectList = () => {
    const ca = q.correctAnswer;
    if (ca === null || ca === undefined) return [];
    if (typeof ca === "object" && !Array.isArray(ca)) {
      if (ca.answer !== undefined) return [String(ca.answer)];
      if (Array.isArray(ca.answers)) return ca.answers.map(String);
      return [String(ca)];
    }
    if (Array.isArray(ca)) return ca.map(String);
    return [String(ca)];
  };

  const getUserList = () => {
    if (!attempted || userAnswer === null || userAnswer === undefined) return [];
    if (Array.isArray(userAnswer)) return userAnswer.map(String);
    return [String(userAnswer)];
  };

  const correctList = getCorrectList();
  const userList = getUserList();

  return (
    <div className="space-y-2">
      {optionsArray.map((opt, idx) => {
        const optionIndexStr = String(idx);
        const optionLetterStr = String.fromCharCode(65 + idx);

        const isCorrectOpt =
          correctList.includes(optionIndexStr) ||
          correctList.includes(optionLetterStr);
        const isUserSelected =
          userList.includes(optionIndexStr) ||
          userList.includes(optionLetterStr);
        const isWrongUser = isUserSelected && !isCorrectOpt;

        return (
          <div
            key={`opt-row-${idx}`}
            className={`p-4 rounded-xl border-2 flex items-start gap-3 transition-all ${
              isCorrectOpt
                ? "border-green-400 bg-green-50/70 dark:bg-green-950/20 shadow-sm"
                : isWrongUser
                  ? "border-red-400 bg-red-50/70 dark:bg-red-950/20 shadow-sm"
                  : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            }`}
          >
            <div
              className={`h-8 w-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm ${
                isCorrectOpt
                  ? "bg-green-500 text-white"
                  : isWrongUser
                    ? "bg-red-500 text-white"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300"
              }`}
            >
              {optionLetterStr}
            </div>
            <div className="flex-1 text-sm text-gray-900 dark:text-gray-100 leading-relaxed pt-1">
              <LatexRenderer
                text={
                  typeof opt === "string"
                    ? opt
                    : opt.text || JSON.stringify(opt)
                }
              />
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0 pt-0.5">
              {isUserSelected && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isCorrectOpt
                      ? "bg-green-200 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                      : "bg-red-200 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                  }`}
                >
                  Your Pick
                </span>
              )}
              {isCorrectOpt && (
                <span className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-extrabold">
                  ✓
                </span>
              )}
              {isWrongUser && (
                <span className="h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-extrabold">
                  ✗
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AnswerBox({ label, answer, question, attempted, isCorrect, isUser }) {
  const formatAnswer = (a) => {
    if (a === undefined || a === null) return "—";
    const val =
      typeof a === "object" && !Array.isArray(a) && a !== null
        ? a.answer ?? a
        : a;

    if (["MCQ", "ASSERTION_REASON", "CASE_STUDY"].includes(question.type)) {
      const num = parseInt(val);
      return !isNaN(num)
        ? `Option ${String.fromCharCode(65 + num)}`
        : `Option ${val}`;
    }
    if (question.type === "MULTIPLE_CORRECT") {
      const arr = Array.isArray(val) ? val : val?.answers ?? [val];
      return arr
        .map((x) => {
          const num = parseInt(x);
          return !isNaN(num)
            ? `Option ${String.fromCharCode(65 + num)}`
            : `Option ${x}`;
        })
        .join(", ");
    }
    if (question.type === "MATCH_THE_FOLLOWING") {
      return JSON.stringify(val);
    }
    return String(val);
  };

  return (
    <div
      className={`p-4 rounded-xl border-2 ${
        isUser
          ? !attempted
            ? "border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-900"
            : isCorrect
              ? "border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/20"
              : "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20"
          : "border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/20"
      }`}
    >
      <div className="text-[10px] uppercase tracking-wide font-bold mb-2 text-gray-500">
        {label}
      </div>
      <div
        className={`text-base font-bold ${
          isUser
            ? !attempted
              ? "text-gray-400"
              : isCorrect
                ? "text-green-700 dark:text-green-400"
                : "text-red-700 dark:text-red-400"
            : "text-green-700 dark:text-green-400"
        }`}
      >
        {!attempted && isUser ? (
          "Not attempted"
        ) : (
          <LatexRenderer text={formatAnswer(answer)} />
        )}
      </div>
    </div>
  );
}