"use client";

import { useState } from "react";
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
  const padNumber = (n) => String(n).padStart(2, "0");

  const formatMs = (ms) => {
    if (!ms) return "0s";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  };

  const yourTime = questionAttempt?.totalTimeSpent || 0;
  const visitCount = questionAttempt?.visitCount || 0;
  const medianTime = benchmark?.medianTime != null ? benchmark.medianTime : null;
  const avgTime = benchmark?.averageTime != null ? benchmark.averageTime : null;
  const correctRate =
    benchmark?.correctAnswerRate != null ? benchmark.correctAnswerRate : null;

  const diffTime =
    questionAttempt && medianTime != null ? yourTime - medianTime : 0;
  const isSlower = diffTime > 0;
  const isSignificant =
    questionAttempt && medianTime != null
      ? Math.abs(diffTime) > medianTime * 0.3
      : false;

  return (
    <div className="flex flex-col h-full space-y-4 max-w-4xl mx-auto font-sans select-none">
      {/* ── Question Header Strip (Same as Exam Engine) ── */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-slate-800 flex-wrap gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
            Question No. {padNumber(questionNumber)}
          </span>

          {/* Outcome Status Pill */}
          {!attempted ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400 px-2.5 py-0.5 rounded-md border border-slate-300 dark:border-slate-700">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              Not Attempted (0.0)
            </span>
          ) : isCorrect ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 px-2.5 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Correct (+{Number(q.positiveMarks ?? 2).toFixed(1)})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 px-2.5 py-0.5 rounded-md border border-rose-300 dark:border-rose-800">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Incorrect (-{Number(q.negativeMarks ?? 0.5).toFixed(1)})
            </span>
          )}

          {isMarked && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 rounded-md">
              <span className="h-2 w-2 rounded-full bg-purple-600" />
              Marked for Review
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>
            Question Type:{" "}
            <strong className="text-slate-800 dark:text-slate-200 font-bold">
              {q.type || "MCQ"}
            </strong>
          </span>
          <span>
            Correct Mark:{" "}
            <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
              +{Number(q.positiveMarks ?? 2).toFixed(1)}
            </strong>
          </span>
          <span>
            Negative Mark:{" "}
            <strong className="text-rose-600 dark:text-rose-400 font-bold">
              -{Number(q.negativeMarks ?? 0.5).toFixed(1)}
            </strong>
          </span>
        </div>
      </div>

      {/* ── Benchmark / Timing Info Strip ── */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">⏱ Time Spent:</span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {formatMs(yourTime)}
            </span>
            {visitCount > 0 && (
              <span className="text-[10px] text-slate-400">
                ({visitCount} {visitCount === 1 ? "visit" : "visits"})
              </span>
            )}
          </div>

          {medianTime != null && (
            <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 pl-3">
              <span className="text-slate-400">📊 Median Time:</span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {formatMs(medianTime)}
              </span>
            </div>
          )}

          {correctRate != null && (
            <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 pl-3">
              <span className="text-slate-400">🎯 Accuracy:</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {correctRate}% of students
              </span>
            </div>
          )}
        </div>

        {q.difficulty && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">Difficulty:</span>
            <span
              className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                q.difficulty === "EASY"
                  ? "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                  : q.difficulty === "MEDIUM"
                    ? "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                    : "bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400"
              }`}
            >
              {q.difficulty}
            </span>
          </div>
        )}
      </div>

      {/* ── Question Body (Same as Exam Engine) ── */}
      <div className="space-y-4 text-slate-800 dark:text-slate-200">
        {/* Directions Box */}
        <div className="border-l-4 border-blue-600 pl-3 py-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 bg-blue-50/40 dark:bg-slate-900/40 rounded-r">
          <span className="text-blue-700 dark:text-blue-400 font-bold">Directions:</span>{" "}
          Select the correct alternative from the given options.
        </div>

        {/* Question Text with LaTeX */}
        <div className="text-sm sm:text-base leading-relaxed font-normal py-1">
          <LatexRenderer
            text={q.text}
            block={true}
            className="text-sm sm:text-base leading-relaxed"
          />
        </div>

        {/* Question Images */}
        {q.images?.length > 0 && (
          <div className="my-3 space-y-3">
            {q.images.map((img, i) => (
              <QuestionImage
                key={i}
                src={img}
                index={i}
                total={q.images.length}
              />
            ))}
          </div>
        )}

        {/* ── Options / Inputs with Solution Indicators ── */}
        <div className="pt-2">
          <SolutionOptionsDisplay
            question={q}
            userAnswer={userAnswer}
            attempted={attempted}
            isCorrect={isCorrect}
          />
        </div>

        {/* ── Detailed Solution / Explanation ── */}
        {q.explanation && (
          <div className="mt-6 rounded-xl border border-blue-200 dark:border-blue-900 bg-gradient-to-br from-blue-50/80 to-indigo-50/60 dark:from-blue-950/30 dark:to-indigo-950/20 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">💡</span>
              <span className="text-xs sm:text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                Detailed Solution & Explanation
              </span>
            </div>
            <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              <LatexRenderer text={q.explanation} block={true} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Question Image Component ─────────────────────────────────
function QuestionImage({ src, index, total }) {
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex items-center gap-2 text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2">
        <span>⚠️</span>
        <span>Failed to load figure {index + 1}</span>
      </div>
    );
  }

  return (
    <>
      <div
        className="relative inline-block max-w-full rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900 cursor-zoom-in"
        onClick={() => setExpanded(true)}
      >
        {!loaded && !error && (
          <div className="h-24 w-48 flex items-center justify-center bg-gray-50 dark:bg-slate-800">
            <div className="h-5 w-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          </div>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`Figure ${index + 1}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={`max-h-64 max-w-full object-contain p-2 transition-opacity ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          loading="lazy"
        />
      </div>

      {expanded && (
        <div
          className="fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setExpanded(false)}
              className="absolute -top-8 right-0 text-white font-bold text-sm"
            >
              ✕ Close
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Figure ${index + 1}`}
              className="w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}

// ─── Solution Options Dispatcher ──────────────────────────────
function SolutionOptionsDisplay({ question, userAnswer, attempted, isCorrect }) {
  const q = question;

  switch (q.type) {
    case "MCQ":
    case "ASSERTION_REASON":
    case "CASE_STUDY":
      return (
        <SolutionMCQOptions
          options={q.options}
          correctAnswer={q.correctAnswer}
          userAnswer={userAnswer}
          attempted={attempted}
        />
      );

    case "MULTIPLE_CORRECT":
      return (
        <SolutionMultipleCorrectOptions
          options={q.options}
          correctAnswer={q.correctAnswer}
          userAnswer={userAnswer}
          attempted={attempted}
        />
      );

    case "INTEGER":
    case "NUMERICAL":
      return (
        <SolutionNumericalOptions
          correctAnswer={q.correctAnswer}
          userAnswer={userAnswer}
          attempted={attempted}
          isCorrect={isCorrect}
          isInteger={q.type === "INTEGER"}
        />
      );

    case "MATCH_THE_FOLLOWING":
      return (
        <SolutionMatchOptions
          options={q.options}
          correctAnswer={q.correctAnswer}
          userAnswer={userAnswer}
          attempted={attempted}
        />
      );

    default:
      return (
        <SolutionMCQOptions
          options={q.options}
          correctAnswer={q.correctAnswer}
          userAnswer={userAnswer}
          attempted={attempted}
        />
      );
  }
}

// ─── TCS iON Style Solution MCQ Options ───────────────────────
function SolutionMCQOptions({ options, correctAnswer, userAnswer, attempted }) {
  if (!options || !Array.isArray(options)) return null;

  const correctIdx =
    typeof correctAnswer === "object" && correctAnswer !== null
      ? parseInt(correctAnswer.answer ?? correctAnswer, 10)
      : parseInt(correctAnswer, 10);

  const userIdx =
    attempted && userAnswer !== null && userAnswer !== undefined
      ? parseInt(userAnswer, 10)
      : null;

  return (
    <div className="space-y-2.5">
      {options.map((option, idx) => {
        const optText = typeof option === "object" ? option.text : option;
        const isCorrectOpt = idx === correctIdx;
        const isUserPick = attempted && idx === userIdx;
        const isWrongPick = isUserPick && !isCorrectOpt;

        return (
          <div
            key={idx}
            className={`w-full flex items-start gap-3.5 px-4 py-3 rounded-lg border transition-all select-none ${
              isCorrectOpt
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500 shadow-sm"
                : isWrongPick
                  ? "border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 ring-1 ring-rose-500 shadow-sm"
                  : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            }`}
          >
            {/* TCS iON Radio Icon */}
            <div className="flex-shrink-0 pt-0.5">
              <div
                className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                  isCorrectOpt
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : isWrongPick
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-800"
                }`}
              >
                {isCorrectOpt && (
                  <svg className="w-3 h-3 stroke-white fill-none stroke-[3]" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {isWrongPick && (
                  <span className="text-[10px] font-black leading-none">✕</span>
                )}
              </div>
            </div>

            {/* Option Number & Text */}
            <div className="text-xs sm:text-sm font-medium flex-1 text-slate-800 dark:text-slate-100 flex items-start gap-1.5 leading-snug">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex-shrink-0">
                {idx + 1}.
              </span>
              <div className="flex-1">
                <LatexRenderer text={optText} />
              </div>
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {isUserPick && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isCorrectOpt
                      ? "bg-emerald-200 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                      : "bg-rose-200 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300"
                  }`}
                >
                  Your Pick
                </span>
              )}
              {isCorrectOpt && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold uppercase tracking-wider">
                  Correct Answer
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Solution Multiple Correct Options ─────────────────────────
function SolutionMultipleCorrectOptions({ options, correctAnswer, userAnswer, attempted }) {
  if (!options || !Array.isArray(options)) return null;

  const correctArr = Array.isArray(correctAnswer)
    ? correctAnswer.map(Number)
    : typeof correctAnswer === "object" && correctAnswer !== null
      ? (correctAnswer.answers || [correctAnswer.answer]).map(Number)
      : [Number(correctAnswer)];

  const userArr = attempted && Array.isArray(userAnswer)
    ? userAnswer.map(Number)
    : attempted && userAnswer !== null && userAnswer !== undefined
      ? [Number(userAnswer)]
      : [];

  return (
    <div className="space-y-2.5">
      {options.map((option, idx) => {
        const optText = typeof option === "object" ? option.text : option;
        const isCorrectOpt = correctArr.includes(idx);
        const isUserPick = userArr.includes(idx);
        const isWrongPick = isUserPick && !isCorrectOpt;

        return (
          <div
            key={idx}
            className={`w-full flex items-start gap-3.5 px-4 py-3 rounded-lg border transition-all select-none ${
              isCorrectOpt
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500 shadow-sm"
                : isWrongPick
                  ? "border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 ring-1 ring-rose-500 shadow-sm"
                  : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            }`}
          >
            <div className="flex-shrink-0 pt-0.5">
              <div
                className={`h-4.5 w-4.5 rounded border flex items-center justify-center ${
                  isCorrectOpt
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : isWrongPick
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-800"
                }`}
              >
                {isCorrectOpt && (
                  <svg className="w-3 h-3 stroke-white fill-none stroke-[3]" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {isWrongPick && (
                  <span className="text-[10px] font-black leading-none">✕</span>
                )}
              </div>
            </div>

            <div className="text-xs sm:text-sm font-medium flex-1 text-slate-800 dark:text-slate-100 flex items-start gap-1.5 leading-snug">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex-shrink-0">
                {idx + 1}.
              </span>
              <div className="flex-1">
                <LatexRenderer text={optText} />
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {isUserPick && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isCorrectOpt
                      ? "bg-emerald-200 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                      : "bg-rose-200 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300"
                  }`}
                >
                  Your Pick
                </span>
              )}
              {isCorrectOpt && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold uppercase tracking-wider">
                  Correct Answer
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Solution Numerical / Integer Options ─────────────────────
function SolutionNumericalOptions({
  correctAnswer,
  userAnswer,
  attempted,
  isCorrect,
  isInteger,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
      {/* Your Answer Box */}
      <div
        className={`p-4 rounded-xl border-2 ${
          !attempted
            ? "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
            : isCorrect
              ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20"
              : "border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/20"
        }`}
      >
        <div className="text-[10px] uppercase tracking-wide font-bold mb-1 text-slate-500">
          Your Answer:
        </div>
        <div
          className={`text-lg font-mono font-bold ${
            !attempted
              ? "text-slate-400"
              : isCorrect
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-rose-700 dark:text-rose-400"
          }`}
        >
          {attempted && userAnswer !== null && userAnswer !== undefined
            ? String(userAnswer)
            : "Not Attempted"}
        </div>
      </div>

      {/* Correct Answer Box */}
      <div className="p-4 rounded-xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20">
        <div className="text-[10px] uppercase tracking-wide font-bold mb-1 text-emerald-600 dark:text-emerald-400">
          Correct Value:
        </div>
        <div className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400">
          {String(correctAnswer)}
        </div>
      </div>
    </div>
  );
}

// ─── Solution Match Options ───────────────────────────────────
function SolutionMatchOptions({ options, correctAnswer, userAnswer, attempted }) {
  if (!options || !options.left || !options.right) return null;

  const labels = ["P", "Q", "R", "S", "T"];
  const rightLabels = ["1", "2", "3", "4", "5"];

  const userMatches = attempted && userAnswer ? userAnswer : {};
  const correctMatches =
    typeof correctAnswer === "object" && correctAnswer !== null
      ? correctAnswer
      : {};

  return (
    <div className="overflow-x-auto border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900">
      <table className="w-full text-xs sm:text-sm border-collapse">
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <th className="text-left p-3 font-bold border-b border-gray-200 dark:border-slate-700">
              Column A
            </th>
            <th className="text-center p-3 font-bold border-b border-gray-200 dark:border-slate-700">
              Your Match
            </th>
            <th className="text-center p-3 font-bold border-b border-gray-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400">
              Correct Match
            </th>
          </tr>
        </thead>
        <tbody>
          {options.left.map((leftItem, li) => {
            const userPickIdx = userMatches[li];
            const correctPickIdx = correctMatches[li];
            const isMatchCorrect =
              userPickIdx !== undefined && userPickIdx === correctPickIdx;

            return (
              <tr
                key={li}
                className="border-t border-gray-100 dark:border-slate-800"
              >
                <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                  <span className="font-bold text-blue-600 mr-2">
                    {labels[li]}.
                  </span>
                  <LatexRenderer text={leftItem} />
                </td>
                <td className="p-3 text-center font-bold font-mono">
                  {userPickIdx !== undefined ? (
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        isMatchCorrect
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-950/40"
                      }`}
                    >
                      {rightLabels[userPickIdx] ?? userPickIdx}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="p-3 text-center font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {correctPickIdx !== undefined ? (
                    <span className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs">
                      {rightLabels[correctPickIdx] ?? correctPickIdx}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}