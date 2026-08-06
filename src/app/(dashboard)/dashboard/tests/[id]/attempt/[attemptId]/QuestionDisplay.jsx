"use client";

import { QUESTION_TYPES, getDifficultyClass } from "@/lib/constants";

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

      {/* Question Text */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 mb-4">
        <p className="text-base leading-relaxed font-medium whitespace-pre-wrap">
          {question.text}
        </p>

        {/* Images */}
        {question.images?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {question.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`Question image ${i + 1}`}
                className="max-h-48 rounded-lg border border-gray-200 dark:border-slate-700 object-contain"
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

// ─────────────────────────────────────────────────────────────
// Answer Input (switches by question type)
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

// ─── MCQ ──────────────────────────────────────────────────────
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
            <span className="text-sm leading-relaxed mt-0.5">
              {typeof option === "object" ? option.text : option}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Multiple Correct ─────────────────────────────────────────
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
            <span className="text-sm leading-relaxed mt-0.5">
              {typeof option === "object" ? option.text : option}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Integer ──────────────────────────────────────────────────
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

// ─── Numerical ────────────────────────────────────────────────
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

// ─── Match the Following ──────────────────────────────────────
function MatchInput({ options, selected, onSelect }) {
  if (!options || !options.left || !options.right) return null;

  const currentMatches = selected || {};

  const handleMatch = (leftIdx, rightIdx) => {
    const newMatches = { ...currentMatches };
    // Toggle: if already matched to this, unmatch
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
                  {leftItem}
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
                  {rightItem}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
