"use client";

import { useState } from "react";
import { QUESTION_TYPES, getDifficultyClass } from "@/lib/constants";
import LatexRenderer from "@/components/LatexRenderer";

export default function QuestionDisplay({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  isMarked,
  onAnswer,
  onToggleMark,
  onClear,
}) {
  return (
    <div className="max-w-3xl mx-auto">
      {/* Question Header */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <span className="font-bold text-sm bg-primary text-white px-3 py-1 rounded-full">
          Q{questionNumber}
        </span>
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full ${getDifficultyClass(question.difficulty)}`}
        >
          {question.difficulty}
        </span>
        <span className="text-xs text-gray-500">
          {QUESTION_TYPES.find((t) => t.value === question.type)?.icon}{" "}
          {QUESTION_TYPES.find((t) => t.value === question.type)?.label}
        </span>
        <span className="ml-auto text-xs text-gray-500">
          +{question.positiveMarks} / -{question.negativeMarks} marks
        </span>
        {isMarked && (
          <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
            🔖 Marked for Review
          </span>
        )}
      </div>

      {/* Question Text + Images */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 mb-4">
        {/* ✅ Question Text with LaTeX */}
        <div className="text-base leading-relaxed font-medium">
          <LatexRenderer
            text={question.text}
            block={true}
            className="text-base leading-relaxed font-medium"
          />
        </div>

        {/* Images */}
        {question.images?.length > 0 && (
          <div className="mt-5 space-y-3">
            {question.images.map((img, i) => (
              <QuestionImage
                key={i}
                src={img}
                index={i}
                total={question.images.length}
              />
            ))}
          </div>
        )}
      </div>

      {/* Answer Section */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <AnswerInput
          question={question}
          selectedAnswer={selectedAnswer}
          onAnswer={onAnswer}
        />
      </div>
    </div>
  );
}

// ─── Question Image ────────────────────────────────────────
function QuestionImage({ src, index, total }) {
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3">
        <span>⚠️</span>
        <span>Failed to load image {index + 1}</span>
      </div>
    );
  }

  return (
    <>
      <div
        className={`relative rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden bg-gray-50 dark:bg-slate-800 cursor-zoom-in ${
          !loaded ? "min-h-24" : ""
        }`}
        onClick={() => setExpanded(true)}
      >
        {/* Loading skeleton */}
        {!loaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`Figure ${index + 1}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={`w-full max-h-72 object-contain p-2 transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          loading="lazy"
        />

        {loaded && (
          <div className="flex items-center justify-between px-3 py-1.5 border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-900">
            {total > 1 ? (
              <span className="text-[10px] text-gray-400 font-semibold">
                Figure {index + 1} of {total}
              </span>
            ) : (
              <span className="text-[10px] text-gray-400">Figure</span>
            )}
            <span className="text-[10px] text-gray-400 flex items-center gap-1">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                />
              </svg>
              Click to zoom
            </span>
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      {expanded && (
        <div
          className="fixed inset-0 bg-black/90 z-[99999] flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div className="relative max-w-5xl w-full">
            <button
              onClick={() => setExpanded(false)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white font-semibold text-sm cursor-pointer"
            >
              ✕ Close
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Figure ${index + 1}`}
              className="w-full max-h-[85vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
            {total > 1 && (
              <p className="text-center text-white/50 text-xs mt-3">
                Figure {index + 1} of {total}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Answer Input
// ─────────────────────────────────────────────────────────────
function AnswerInput({ question, selectedAnswer, onAnswer }) {
  switch (question.type) {
    case "MCQ":
    case "ASSERTION_REASON":
      return (
        <MCQInput
          options={question.options}
          selected={selectedAnswer}
          onSelect={onAnswer}
        />
      );

    case "MULTIPLE_CORRECT":
      return (
        <MultipleCorrectInput
          options={question.options}
          selected={selectedAnswer || []}
          onSelect={onAnswer}
        />
      );

    case "INTEGER":
      return <IntegerInput value={selectedAnswer ?? ""} onChange={onAnswer} />;

    case "NUMERICAL":
      return (
        <NumericalInput value={selectedAnswer ?? ""} onChange={onAnswer} />
      );

    case "MATCH_THE_FOLLOWING":
      return (
        <MatchInput
          options={question.options}
          selected={selectedAnswer}
          onSelect={onAnswer}
        />
      );

    case "CASE_STUDY":
      return (
        <MCQInput
          options={question.options}
          selected={selectedAnswer}
          onSelect={onAnswer}
        />
      );

    default:
      return (
        <p className="text-sm text-gray-500">
          Unsupported question type: {question.type}
        </p>
      );
  }
}

// ─── MCQ ──────────────────────────────────────────────────
function MCQInput({ options, selected, onSelect }) {
  if (!options || !Array.isArray(options)) return null;
  const labels = ["A", "B", "C", "D", "E", "F"];

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Select one answer
      </p>
      {options.map((option, idx) => {
        const isSelected = selected === idx;
        return (
          <button
            key={idx}
            onClick={() => onSelect(isSelected ? null : idx)}
            className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
              isSelected
                ? "border-primary bg-primary/5 dark:bg-primary/10"
                : "border-gray-200 dark:border-slate-700 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <span
              className={`flex-shrink-0 h-7 w-7 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-colors ${
                isSelected
                  ? "border-primary bg-primary text-white"
                  : "border-gray-300 dark:border-slate-600 text-gray-500"
              }`}
            >
              {labels[idx]}
            </span>
            {/* ✅ Option text with LaTeX */}
            <span className="text-sm leading-relaxed mt-0.5 flex-1">
              <LatexRenderer
                text={typeof option === "object" ? option.text : option}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Multiple Correct ─────────────────────────────────────
function MultipleCorrectInput({ options, selected, onSelect }) {
  if (!options || !Array.isArray(options)) return null;
  const labels = ["A", "B", "C", "D", "E", "F"];
  const selectedArr = Array.isArray(selected) ? selected : [];

  const toggle = (idx) => {
    const newSelected = selectedArr.includes(idx)
      ? selectedArr.filter((i) => i !== idx)
      : [...selectedArr, idx];
    onSelect(newSelected.length > 0 ? newSelected : null);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Select all correct answers
      </p>
      {options.map((option, idx) => {
        const isSelected = selectedArr.includes(idx);
        return (
          <button
            key={idx}
            onClick={() => toggle(idx)}
            className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
              isSelected
                ? "border-primary bg-primary/5 dark:bg-primary/10"
                : "border-gray-200 dark:border-slate-700 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <span
              className={`flex-shrink-0 h-7 w-7 rounded-lg border-2 flex items-center justify-center text-sm font-bold transition-colors ${
                isSelected
                  ? "border-primary bg-primary text-white"
                  : "border-gray-300 dark:border-slate-600 text-gray-500"
              }`}
            >
              {isSelected ? "✓" : labels[idx]}
            </span>
            {/* ✅ Option text with LaTeX */}
            <span className="text-sm leading-relaxed mt-0.5 flex-1">
              <LatexRenderer
                text={typeof option === "object" ? option.text : option}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Integer ──────────────────────────────────────────────
function IntegerInput({ value, onChange }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Enter integer answer
      </p>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "") onChange(null);
          else onChange(parseInt(val, 10));
        }}
        placeholder="Type your answer..."
        className="w-full max-w-xs border-2 border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg font-mono focus:outline-none focus:border-primary dark:bg-slate-800 transition-colors"
        step="1"
      />
      <p className="text-xs text-gray-400 mt-2">
        Enter a whole number (e.g. 42)
      </p>
    </div>
  );
}

// ─── Numerical ────────────────────────────────────────────
function NumericalInput({ value, onChange }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Enter numerical answer
      </p>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "") onChange(null);
          else onChange(parseFloat(val));
        }}
        placeholder="Type your answer..."
        className="w-full max-w-xs border-2 border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-lg font-mono focus:outline-none focus:border-primary dark:bg-slate-800 transition-colors"
        step="any"
      />
      <p className="text-xs text-gray-400 mt-2">
        Enter a decimal number (e.g. 3.14)
      </p>
    </div>
  );
}

// ─── Match the Following ──────────────────────────────────
function MatchInput({ options, selected, onSelect }) {
  if (!options || !options.left || !options.right) return null;

  const currentMatches = selected || {};

  const handleMatch = (leftIdx, rightIdx) => {
    const newMatches = { ...currentMatches };
    if (newMatches[leftIdx] === rightIdx) {
      delete newMatches[leftIdx];
    } else {
      newMatches[leftIdx] = rightIdx;
    }
    onSelect(Object.keys(newMatches).length > 0 ? newMatches : null);
  };

  const labels = ["P", "Q", "R", "S", "T"];
  const rightLabels = ["1", "2", "3", "4", "5"];

  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
        Match the following
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="text-left p-3 bg-gray-50 dark:bg-slate-800 rounded-tl-xl font-semibold">
                Column A
              </th>
              {options.right.map((_, ri) => (
                <th
                  key={ri}
                  className="p-3 bg-gray-50 dark:bg-slate-800 font-semibold text-center last:rounded-tr-xl"
                >
                  {rightLabels[ri]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {options.left.map((leftItem, li) => (
              <tr
                key={li}
                className="border-t border-gray-100 dark:border-slate-800"
              >
                <td className="p-3 font-medium">
                  <span className="font-bold text-primary mr-2">
                    {labels[li]}.
                  </span>
                  {/* ✅ Left column with LaTeX */}
                  <LatexRenderer text={leftItem} />
                </td>
                {options.right.map((rightItem, ri) => (
                  <td key={ri} className="p-3 text-center">
                    <button
                      onClick={() => handleMatch(li, ri)}
                      className={`h-8 w-8 rounded-full border-2 font-bold text-sm transition-all ${
                        currentMatches[li] === ri
                          ? "border-primary bg-primary text-white"
                          : "border-gray-300 dark:border-slate-600 hover:border-primary"
                      }`}
                    >
                      {currentMatches[li] === ri ? "✓" : ""}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-100 dark:border-slate-800">
              <td className="p-3 text-xs text-gray-400">Column B →</td>
              {options.right.map((rightItem, ri) => (
                <td key={ri} className="p-3 text-xs text-center text-gray-500">
                  {/* ✅ Right column with LaTeX */}
                  <LatexRenderer text={rightItem} />
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
