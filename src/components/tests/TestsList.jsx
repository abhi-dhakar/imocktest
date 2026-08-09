"use client";

import { useState } from "react";
import Link from "next/link";
import { TEST_TYPES } from "@/lib/constants";

export default function TestsList({
  levels,
  testsWithoutLevel,
  userAttempts,
  unlockedLevels,
  user,
}) {
  const [expandedLevels, setExpandedLevels] = useState(
    new Set(levels.slice(0, 2).map((l) => l.id)),
  );
  const [filter, setFilter] = useState("all");

  const attemptedIds = new Set(userAttempts.map((a) => a.testId));

  const toggleLevel = (id) => {
    const newSet = new Set(expandedLevels);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedLevels(newSet);
  };

  const filterTests = (tests) => {
    if (filter === "attempted")
      return tests.filter((t) => attemptedIds.has(t.id));
    if (filter === "unattempted")
      return tests.filter((t) => !attemptedIds.has(t.id));
    return tests;
  };

  if (levels.length === 0 && testsWithoutLevel.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <div className="text-4xl mb-3">📝</div>
        <h3 className="font-bold text-lg mb-2">No tests available yet</h3>
        <p className="text-sm text-gray-500">
          Check back soon! Admins are adding tests for this exam.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { key: "all", label: "All Tests", icon: "📋" },
          { key: "attempted", label: "Attempted", icon: "✅" },
          { key: "unattempted", label: "Unattempted", icon: "⏳" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              filter === tab.key
                ? "bg-primary text-white shadow-lg shadow-primary/20"
                : "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 hover:border-primary/50"
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Levels */}
      {levels.map((level) => {
        const isUnlocked = unlockedLevels.has(level.id);
        const isPremiumLocked = level.isPremium && !user.isPremium;
        const isLocked = !isUnlocked || isPremiumLocked;
        const isExpanded = expandedLevels.has(level.id);
        const filteredTests = filterTests(level.tests);

        const levelAttempts = userAttempts.filter(
          (a) => a.test.levelId === level.id,
        );
        const levelProgress =
          level.tests.length > 0
            ? Math.round((levelAttempts.length / level.tests.length) * 100)
            : 0;

        return (
          <div
            key={level.id}
            className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all ${
              isLocked
                ? "border-gray-200 dark:border-slate-800 opacity-60"
                : isExpanded
                  ? "border-primary/50 shadow-lg shadow-primary/5"
                  : "border-gray-200 dark:border-slate-800"
            }`}
          >
            {/* Level Header */}
            <button
              onClick={() => !isLocked && toggleLevel(level.id)}
              disabled={isLocked}
              className={`w-full p-5 flex items-center gap-4 text-left transition-colors ${
                isLocked
                  ? "cursor-not-allowed"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer"
              }`}
            >
              <div
                className={`text-3xl flex-shrink-0 h-14 w-14 rounded-2xl flex items-center justify-center ${
                  isLocked ? "bg-gray-100 dark:bg-slate-800" : "bg-primary/10"
                }`}
              >
                {isLocked ? "🔒" : level.badge || "🏆"}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-heading text-lg font-bold">
                    Level {level.number}: {level.name}
                  </h3>
                  {level.isPremium && (
                    <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
                      ⭐ PREMIUM
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 mt-1.5">
                  <span>{level.tests.length} tests</span>
                  <span>
                    {levelAttempts.length}/{level.tests.length} completed
                  </span>
                </div>

                {/* Level Progress */}
                {!isLocked && level.tests.length > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 max-w-[200px] h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${levelProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-primary">
                      {levelProgress}%
                    </span>
                  </div>
                )}

                {isLocked && (
                  <div className="text-xs text-red-500 mt-1.5 font-medium">
                    {isPremiumLocked
                      ? "Upgrade to Premium to unlock"
                      : `Score ${level.minScoreToUnlock}%+ in previous level to unlock`}
                  </div>
                )}
              </div>

              {isLocked && isPremiumLocked ? (
                <Link
                  href="/pricing"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-3 py-1.5 rounded-lg"
                >
                  Upgrade
                </Link>
              ) : !isLocked ? (
                <svg
                  className={`h-5 w-5 text-gray-400 transition-transform flex-shrink-0 ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              ) : null}
            </button>

            {/* ════════════════════════════════════════════════ */}
            {/* Tests Cards INSIDE Level Box                    */}
            {/* ════════════════════════════════════════════════ */}
            {isExpanded && !isLocked && (
              <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20 p-4 sm:p-5">
                {filteredTests.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-500">
                    {filter === "all"
                      ? "No tests in this level yet"
                      : `No ${filter} tests in this level`}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTests.map((test) => (
                      <TestCard
                        key={test.id}
                        test={test}
                        isAttempted={attemptedIds.has(test.id)}
                        userAttempt={userAttempts.find(
                          (a) => a.testId === test.id,
                        )}
                        user={user}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Tests without level */}
      {testsWithoutLevel.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="p-5 flex items-center gap-4">
            <div className="text-3xl flex-shrink-0 h-14 w-14 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
              📝
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-heading text-lg font-bold">Practice Tests</h3>
              <div className="text-xs text-gray-500 mt-1">
                {testsWithoutLevel.length} test
                {testsWithoutLevel.length > 1 ? "s" : ""} • Not part of any
                level
              </div>
            </div>
          </div>

          {/* Cards */}
          <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20 p-4 sm:p-5">
            {filterTests(testsWithoutLevel).length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500">
                No {filter} tests found
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filterTests(testsWithoutLevel).map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    isAttempted={attemptedIds.has(test.id)}
                    userAttempt={userAttempts.find((a) => a.testId === test.id)}
                    user={user}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// Test Card
// ═════════════════════════════════════════════════════════════
function TestCard({ test, isAttempted, userAttempt, user }) {
  const testType = TEST_TYPES.find((t) => t.value === test.testType);
  const isPremiumLocked = test.accessType === "PREMIUM" && !user.isPremium;

  const scorePercent = userAttempt
    ? Math.round((userAttempt.score / test.totalMarks) * 100)
    : null;

  const scoreColor =
    scorePercent >= 80
      ? "text-green-600 dark:text-green-400"
      : scorePercent >= 60
        ? "text-yellow-600 dark:text-yellow-400"
        : "text-red-600 dark:text-red-400";

  const scoreBg =
    scorePercent >= 80
      ? "bg-green-500"
      : scorePercent >= 60
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div
      className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all hover:shadow-md group ${
        isAttempted
          ? "border-green-200 dark:border-green-900/50"
          : isPremiumLocked
            ? "border-purple-200 dark:border-purple-900/50 opacity-80"
            : "border-gray-200 dark:border-slate-700 hover:border-primary/50"
      }`}
    >
      {/* Color Bar */}
      <div
        className={`h-1 ${
          isAttempted
            ? scoreBg
            : isPremiumLocked
              ? "bg-purple-500"
              : "bg-primary"
        }`}
      />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              {test.accessType === "PREMIUM" && (
                <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded-full">
                  ⭐ PRO
                </span>
              )}
              {isAttempted && (
                <span className="text-[10px] font-bold bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-full">
                  ✓ Done
                </span>
              )}
            </div>
            <h4 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
              {test.title}
            </h4>
          </div>
          <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-lg flex-shrink-0">
            {testType?.icon || "📝"}
          </div>
        </div>

        {/* Type */}
        <div className="text-[11px] text-gray-500 mb-3">
          {testType?.label || test.testType}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          <StatPill label="Qs" value={test._count.testQuestions} />
          <StatPill label="Min" value={test.duration} />
          <StatPill label="Marks" value={test.totalMarks} />
        </div>

        {/* Score */}
        {userAttempt && (
          <div className="mb-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">
                Your Score
              </span>
              <span className={`text-xs font-extrabold ${scoreColor}`}>
                {userAttempt.score}/{test.totalMarks} ({scorePercent}%)
              </span>
            </div>
            <div className="h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${scoreBg} rounded-full transition-all`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Attempts */}
        {test._count.testAttempts > 0 && (
          <div className="flex items-center gap-1 text-[11px] text-gray-400 mb-3">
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
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
            {test._count.testAttempts} attempted
          </div>
        )}

        {/* Action */}
        {isPremiumLocked ? (
          <Link
            href="/pricing"
            className="w-full block text-center bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
          >
            🔒 Upgrade to Premium
          </Link>
        ) : (
          <Link
            href={`/dashboard/tests/${test.id}`}
            className={`w-full block text-center font-bold py-2 rounded-xl text-xs transition-all ${
              isAttempted
                ? "bg-gray-100 dark:bg-slate-800 hover:bg-primary hover:text-white text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700"
                : "bg-primary hover:bg-primary-hover text-white shadow-md shadow-primary/20"
            }`}
          >
            {isAttempted ? "Retake Test →" : "Start Test →"}
          </Link>
        )}
      </div>
    </div>
  );
}

// ─── Stat Pill ─────────────────────────────────────────
function StatPill({ label, value }) {
  return (
    <div className="bg-gray-50 dark:bg-slate-800/50 rounded-lg py-1.5 px-2 text-center">
      <div className="text-xs font-extrabold text-gray-800 dark:text-gray-200">
        {value}
      </div>
      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-semibold">
        {label}
      </div>
    </div>
  );
}
