"use client";

import { useState } from "react";
import { QUESTION_TYPES } from "@/lib/constants";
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
  const padNumber = (n) => String(n).padStart(2, "0");

  return (
    <div className="flex flex-col h-full">
      {/* ── Question Header Strip ── */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200 dark:border-slate-800 flex-wrap gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
            Question No. {padNumber(questionNumber)}
          </span>
          {isMarked && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 rounded-md">
              <span className="h-2 w-2 rounded-full bg-purple-600"></span>
              Marked for Review
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>
            Question Type:{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {question.type || "MCQ"}
            </strong>
          </span>
          <span>
            Correct Mark:{" "}
            <strong className="text-green-600 dark:text-green-400 font-bold">
              +{Number(question.positiveMarks ?? 2).toFixed(1)}
            </strong>
          </span>
          <span>
            Negative Mark:{" "}
            <strong className="text-red-600 dark:text-red-400 font-bold">
              -{Number(question.negativeMarks ?? 0.5).toFixed(1)}
            </strong>
          </span>
        </div>
      </div>

      {/* ── Question Body ── */}
      <div className="space-y-4 text-slate-800 dark:text-slate-200">
        {/* Directions indicator (if applicable or standard direction) */}
        {question.explanation && question.explanation.toLowerCase().includes("direction") ? (
          <div className="border-l-4 border-blue-600 pl-3 py-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 bg-blue-50/50 dark:bg-slate-800/40 rounded-r">
            {question.explanation}
          </div>
        ) : (
          <div className="border-l-4 border-blue-600 pl-3 py-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
            <span className="text-blue-700 dark:text-blue-400 font-bold">Directions:</span> Select the correct alternative from the given options.
          </div>
        )}

        {/* Question Text with LaTeX */}
        <div className="text-sm sm:text-base leading-relaxed font-normal py-1">
          <LatexRenderer
            text={question.text}
            block={true}
            className="text-sm sm:text-base leading-relaxed"
          />
        </div>

        {/* Question Images */}
        {question.images?.length > 0 && (
          <div className="my-3 space-y-3">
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

        {/* Options / Inputs Section */}
        <div className="pt-2">
          <AnswerInput
            question={question}
            selectedAnswer={selectedAnswer}
            onAnswer={onAnswer}
          />
        </div>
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
      <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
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

// ─── Answer Input Dispatcher ──────────────────────────────────
function AnswerInput({ question, selectedAnswer, onAnswer }) {
  switch (question.type) {
    case "MCQ":
    case "ASSERTION_REASON":
    case "CASE_STUDY":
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

    default:
      return (
        <MCQInput
          options={question.options}
          selected={selectedAnswer}
          onSelect={onAnswer}
        />
      );
  }
}

// ─── TCS iON Style MCQ Input ──────────────────────────────────
function MCQInput({ options, selected, onSelect }) {
  if (!options || !Array.isArray(options)) return null;

  return (
    <div className="space-y-2.5">
      {options.map((option, idx) => {
        const isSelected = selected === idx;
        const optText = typeof option === "object" ? option.text : option;

        return (
          <label
            key={idx}
            onClick={() => onSelect(isSelected ? null : idx)}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg border text-left transition-all cursor-pointer select-none ${
              isSelected
                ? "border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-blue-500 shadow-sm"
                : "border-gray-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-blue-400 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
            }`}
          >
            {/* TCS iON Radio circle */}
            <div className="flex-shrink-0 flex items-center justify-center">
              <div
                className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "border-blue-600 bg-white dark:bg-slate-900"
                    : "border-gray-400 dark:border-slate-500 bg-white dark:bg-slate-800"
                }`}
              >
                {isSelected && (
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                )}
              </div>
            </div>

            {/* Option Number Prefix + Text */}
            <div className="text-xs sm:text-sm font-medium flex-1 text-slate-800 dark:text-slate-100 flex items-start gap-1.5 leading-snug">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex-shrink-0">
                {idx + 1}.
              </span>
              <div className="flex-1">
                <LatexRenderer text={optText} />
              </div>
            </div>
          </label>
        );
      })}
    </div>
  );
}

// ─── Multiple Correct Input ───────────────────────────────────
function MultipleCorrectInput({ options, selected, onSelect }) {
  if (!options || !Array.isArray(options)) return null;
  const selectedArr = Array.isArray(selected) ? selected : [];

  const toggle = (idx) => {
    const newSelected = selectedArr.includes(idx)
      ? selectedArr.filter((i) => i !== idx)
      : [...selectedArr, idx];
    onSelect(newSelected.length > 0 ? newSelected : null);
  };

  return (
    <div className="space-y-2.5">
      {options.map((option, idx) => {
        const isSelected = selectedArr.includes(idx);
        const optText = typeof option === "object" ? option.text : option;

        return (
          <label
            key={idx}
            onClick={() => toggle(idx)}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg border text-left transition-all cursor-pointer select-none ${
              isSelected
                ? "border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-blue-500 shadow-sm"
                : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
          >
            <div className="flex-shrink-0 flex items-center justify-center">
              <div
                className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-colors ${
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-400 dark:border-slate-500 bg-white dark:bg-slate-800"
                }`}
              >
                {isSelected && (
                  <svg className="w-3 h-3 stroke-white fill-none stroke-[3]" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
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
          </label>
        );
      })}
    </div>
  );
}

// ─── Integer Input ────────────────────────────────────────────
function IntegerInput({ value, onChange }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg p-4 max-w-sm">
      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide block mb-2">
        Enter Integer Answer:
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "") onChange(null);
          else onChange(parseInt(val, 10));
        }}
        placeholder="Type integer..."
        className="w-full border border-gray-300 dark:border-slate-600 rounded-md px-3.5 py-2 text-base font-mono focus:outline-none focus:border-blue-500 dark:bg-slate-800 dark:text-white"
        step="1"
      />
    </div>
  );
}

// ─── Numerical Input ──────────────────────────────────────────
function NumericalInput({ value, onChange }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg p-4 max-w-sm">
      <label className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide block mb-2">
        Enter Numerical Answer:
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "") onChange(null);
          else onChange(parseFloat(val));
        }}
        placeholder="Type decimal value..."
        className="w-full border border-gray-300 dark:border-slate-600 rounded-md px-3.5 py-2 text-base font-mono focus:outline-none focus:border-blue-500 dark:bg-slate-800 dark:text-white"
        step="any"
      />
    </div>
  );
}

// ─── Match Input ──────────────────────────────────────────────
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
    <div className="overflow-x-auto border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900">
      <table className="w-full text-xs sm:text-sm border-collapse">
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <th className="text-left p-3 font-bold border-b border-gray-200 dark:border-slate-700">Column A</th>
            {options.right.map((_, ri) => (
              <th key={ri} className="p-3 font-bold text-center border-b border-gray-200 dark:border-slate-700">
                {rightLabels[ri]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {options.left.map((leftItem, li) => (
            <tr key={li} className="border-t border-gray-100 dark:border-slate-800">
              <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                <span className="font-bold text-blue-600 mr-2">{labels[li]}.</span>
                <LatexRenderer text={leftItem} />
              </td>
              {options.right.map((rightItem, ri) => (
                <td key={ri} className="p-3 text-center">
                  <button
                    onClick={() => handleMatch(li, ri)}
                    className={`h-7 w-7 rounded-full border-2 font-bold text-xs transition-all ${
                      currentMatches[li] === ri
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 dark:border-slate-600 hover:border-blue-500"
                    }`}
                  >
                    {currentMatches[li] === ri ? "✓" : ""}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
