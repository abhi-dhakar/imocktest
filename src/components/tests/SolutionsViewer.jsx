"use client";

import { useState, useMemo } from "react";
import LatexRenderer from "@/components/LatexRenderer";

export default function SolutionsViewer({
  testQuestions,
  answers,
  questionAttemptMap = {},
  sections = [],
}) {
  const [filter, setFilter] = useState("all");
  const [selectedSection, setSelectedSection] = useState("all");
  const [expandedIds, setExpandedIds] = useState(new Set());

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
      const userArr = Array.isArray(userAnswer)
        ? [...userAnswer].sort()
        : [userAnswer].sort();
      const correctArr = Array.isArray(correct)
        ? [...correct].sort()
        : [correct].sort();
      return JSON.stringify(userArr) === JSON.stringify(correctArr);
    }
    if (question.type === "MATCH_THE_FOLLOWING") {
      return JSON.stringify(userAnswer) === JSON.stringify(correct);
    }
    return String(userAnswer) === String(correct);
  }

  const filteredQuestions = useMemo(() => {
    return testQuestions.filter((tq) => {
      const q = tq.question;
      const userAnswer = answers[q.id];
      const correct = isCorrect(q, userAnswer);
      const attempted = userAnswer !== undefined && userAnswer !== null;

      // Section filter
      if (selectedSection !== "all" && tq.sectionId !== selectedSection)
        return false;

      // Status filter
      if (filter === "correct") return correct;
      if (filter === "wrong") return attempted && !correct;
      if (filter === "skipped") return !attempted;
      if (filter === "marked")
        return questionAttemptMap[q.id]?.markedForReview;
      return true;
    });
  }, [testQuestions, answers, filter, selectedSection, questionAttemptMap]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(filteredQuestions.map((tq) => tq.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const formatMs = (ms) => {
    if (!ms) return "—";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  };

  const filters = [
    { key: "all", label: "All", icon: "📋", count: testQuestions.length },
    {
      key: "correct", label: "Correct", icon: "✓",
      count: testQuestions.filter((tq) => isCorrect(tq.question, answers[tq.question.id])).length,
    },
    {
      key: "wrong", label: "Wrong", icon: "✗",
      count: testQuestions.filter((tq) => {
        const ua = answers[tq.question.id];
        return ua !== undefined && ua !== null && !isCorrect(tq.question, ua);
      }).length,
    },
    {
      key: "skipped", label: "Skipped", icon: "○",
      count: testQuestions.filter((tq) => answers[tq.question.id] === undefined).length,
    },
    {
      key: "marked", label: "Marked", icon: "🔖",
      count: Object.values(questionAttemptMap).filter((qa) => qa.markedForReview).length,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap gap-2 mb-3">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === f.key
                  ? "bg-primary text-white"
                  : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  filter === f.key
                    ? "bg-white/20"
                    : "bg-white dark:bg-slate-900"
                }`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {sections.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button
              onClick={() => setSelectedSection("all")}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                selectedSection === "all"
                  ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                  : "bg-gray-100 dark:bg-slate-800 text-gray-600"
              }`}
            >
              All Sections
            </button>
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSection(s.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                  selectedSection === s.id
                    ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
          <button
            onClick={expandAll}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 hover:bg-gray-200 cursor-pointer"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 hover:bg-gray-200 cursor-pointer"
          >
            Collapse All
          </button>
          <span className="ml-auto text-xs text-gray-500 flex items-center">
            Showing {filteredQuestions.length} of {testQuestions.length}
          </span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        {filteredQuestions.map((tq, idx) => (
          <SolutionCard
            key={tq.id}
            testQuestion={tq}
            questionNumber={idx + 1}
            userAnswer={answers[tq.question.id]}
            isCorrectFn={isCorrect}
            questionAttempt={questionAttemptMap[tq.question.id]}
            isExpanded={expandedIds.has(tq.id)}
            onToggle={() => toggleExpand(tq.id)}
            formatMs={formatMs}
          />
        ))}

        {filteredQuestions.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No questions match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

function SolutionCard({
  testQuestion,
  questionNumber,
  userAnswer,
  isCorrectFn,
  questionAttempt,
  isExpanded,
  onToggle,
  formatMs,
}) {
  const q = testQuestion.question;
  const correct = isCorrectFn(q, userAnswer);
  const attempted = userAnswer !== undefined && userAnswer !== null;

  const statusColor = !attempted
    ? "border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-900"
    : correct
      ? "border-green-300 dark:border-green-800 bg-green-50/50 dark:bg-green-950/10"
      : "border-red-300 dark:border-red-800 bg-red-50/50 dark:bg-red-950/10";

  const statusIcon = !attempted ? "○" : correct ? "✓" : "✗";
  const statusLabel = !attempted
    ? "Skipped"
    : correct
      ? "Correct"
      : "Incorrect";

  return (
    <div
      className={`border-2 rounded-2xl overflow-hidden transition-all ${statusColor}`}
    >
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-start gap-3 text-left cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
      >
        <div
          className={`h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center font-extrabold text-lg ${
            !attempted
              ? "bg-gray-200 dark:bg-slate-700 text-gray-500"
              : correct
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
          }`}
        >
          {statusIcon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className="text-xs font-bold text-gray-500">
              Q{questionNumber}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                !attempted
                  ? "bg-gray-200 dark:bg-slate-700 text-gray-600"
                  : correct
                    ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                    : "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
              }`}
            >
              {statusLabel}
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
            {q.topic?.chapter?.subject?.name && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                {q.topic.chapter.subject.name}
              </span>
            )}
            {questionAttempt?.markedForReview && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 font-medium">
                🔖 Marked
              </span>
            )}
          </div>

          <div className="text-sm text-gray-900 dark:text-gray-100 line-clamp-2">
            <LatexRenderer text={q.text} />
          </div>

          {questionAttempt && (
            <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-500 dark:text-gray-400">
              <span>⏱ {formatMs(questionAttempt.totalTimeSpent)}</span>
              <span>👁 {questionAttempt.visitCount} visits</span>
              {questionAttempt.answerChanges > 0 && (
                <span>🔄 {questionAttempt.answerChanges} changes</span>
              )}
            </div>
          )}
        </div>

        <div className="text-xs text-gray-400 flex-shrink-0">
          {isExpanded ? "▲" : "▼"}
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200 dark:border-slate-700 space-y-4">
          {/* Full question */}
          <div className="pt-4">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
              Question
            </div>
            <LatexRenderer text={q.text} className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed" block />

            {q.images && q.images.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {q.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Question ${questionNumber} image`}
                    className="max-h-48 rounded-lg border border-gray-200 dark:border-slate-700"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Options with highlights */}
          {q.options && (
            <AnswerOptions
              question={q}
              userAnswer={userAnswer}
              attempted={attempted}
            />
          )}

          {/* Answer summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700">
              <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold mb-1">
                Your Answer
              </div>
              <div
                className={`text-sm font-bold ${
                  !attempted
                    ? "text-gray-400"
                    : correct
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                }`}
              >
                {!attempted ? "Not attempted" : <LatexRenderer text={formatAnswer(userAnswer, q)} />}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-green-300 dark:border-green-800">
              <div className="text-[10px] uppercase tracking-wide text-green-600 font-bold mb-1">
                Correct Answer
              </div>
              <div className="text-sm font-bold text-green-700 dark:text-green-400">
                <LatexRenderer text={formatAnswer(q.correctAnswer, q)} />
              </div>
            </div>
          </div>

          {/* Explanation */}
          {q.explanation && (
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">💡</span>
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                  Explanation
                </span>
              </div>
              <LatexRenderer text={q.explanation} className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed" block />
            </div>
          )}

          {/* Marks info */}
          <div className="flex gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 font-semibold">
              +{q.positiveMarks} marks for correct
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 font-semibold">
              -{q.negativeMarks} marks for wrong
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function AnswerOptions({ question, userAnswer, attempted }) {
  const q = question;
  if (!q.options) return null;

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
    <div>
      <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
        Options
      </div>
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
              key={idx}
              className={`p-3 rounded-lg border-2 flex items-start gap-3 transition-all ${
                isCorrectOpt
                  ? "border-green-500 bg-green-50/70 dark:bg-green-950/20"
                  : isWrongUser
                    ? "border-red-500 bg-red-50/70 dark:bg-red-950/20"
                    : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              }`}
            >
              <div
                className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs ${
                  isCorrectOpt
                    ? "bg-green-600 text-white"
                    : isWrongUser
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
                }`}
              >
                {optionLetterStr}
              </div>
              <div className="flex-1 text-sm text-gray-900 dark:text-gray-100 leading-relaxed pt-0.5">
                <LatexRenderer text={typeof opt === "string" ? opt : opt.text || JSON.stringify(opt)} />
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {isUserSelected && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isCorrectOpt
                      ? "bg-green-200 dark:bg-green-900/50 text-green-800 dark:text-green-300"
                      : "bg-red-200 dark:bg-red-900/50 text-red-800 dark:text-red-300"
                  }`}>
                    Your Pick
                  </span>
                )}
                {isCorrectOpt && (
                  <span className="h-5 w-5 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                )}
                {isWrongUser && (
                  <span className="h-5 w-5 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">
                    ✗
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatAnswer(answer, question) {
  if (answer === undefined || answer === null) return "—";

  if (["MCQ", "ASSERTION_REASON", "CASE_STUDY"].includes(question.type)) {
    return `Option ${String.fromCharCode(65 + parseInt(answer))}`;
  }
  if (question.type === "MULTIPLE_CORRECT") {
    const arr = Array.isArray(answer) ? answer : [answer];
    return arr.map((a) => String.fromCharCode(65 + parseInt(a))).join(", ");
  }
  if (question.type === "MATCH_THE_FOLLOWING") {
    return JSON.stringify(answer);
  }
  return String(answer);
}