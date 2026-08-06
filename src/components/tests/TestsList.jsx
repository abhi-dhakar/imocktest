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

  const attemptedIds = new Set(userAttempts.map((a) => a.testId));

  const toggleLevel = (id) => {
    const newSet = new Set(expandedLevels);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedLevels(newSet);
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
    <div className="space-y-4">
      {/* Levels */}
      {levels.map((level) => {
        const isUnlocked = unlockedLevels.has(level.id);
        const isPremiumLocked = level.isPremium && !user.isPremium;
        const isLocked = !isUnlocked || isPremiumLocked;
        const isExpanded = expandedLevels.has(level.id);

        const levelAttempts = userAttempts.filter(
          (a) => a.test.levelId === level.id,
        );

        return (
          <div
            key={level.id}
            className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden ${
              isLocked
                ? "border-gray-200 dark:border-slate-800 opacity-75"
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
              <div className="text-4xl flex-shrink-0">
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
                <div className="text-sm text-gray-500 mt-1">
                  {level.tests.length} tests
                  {levelAttempts.length > 0 && (
                    <span className="ml-2 text-primary font-semibold">
                      • {levelAttempts.length} completed
                    </span>
                  )}
                </div>
                {isLocked && (
                  <div className="text-xs text-red-500 mt-1 font-medium">
                    {isPremiumLocked
                      ? "Upgrade to Premium to unlock"
                      : `Complete previous level with ${level.minScoreToUnlock}%+ to unlock`}
                  </div>
                )}
              </div>

              {isLocked ? (
                isPremiumLocked ? (
                  <Link
                    href="/pricing"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-3 py-1.5 rounded-lg"
                  >
                    Upgrade
                  </Link>
                ) : (
                  <span className="text-xs text-gray-400">🔒 Locked</span>
                )
              ) : (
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
              )}
            </button>

            {/* Level Tests */}
            {isExpanded && !isLocked && (
              <div className="border-t border-gray-100 dark:border-slate-800 divide-y divide-gray-100 dark:divide-slate-800">
                {level.tests.length === 0 ? (
                  <div className="p-8 text-center text-sm text-gray-500">
                    No tests in this level yet
                  </div>
                ) : (
                  level.tests.map((test, idx) => (
                    <TestCard
                      key={test.id}
                      test={test}
                      index={idx + 1}
                      isAttempted={attemptedIds.has(test.id)}
                      userAttempt={userAttempts.find(
                        (a) => a.testId === test.id,
                      )}
                      user={user}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Tests without level */}
      {testsWithoutLevel.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800">
            <h3 className="font-bold">Other Tests</h3>
            <p className="text-xs text-gray-500 mt-1">
              Tests not part of any level
            </p>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {testsWithoutLevel.map((test, idx) => (
              <TestCard
                key={test.id}
                test={test}
                index={idx + 1}
                isAttempted={attemptedIds.has(test.id)}
                userAttempt={userAttempts.find((a) => a.testId === test.id)}
                user={user}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== Test Card ====================

function TestCard({ test, index, isAttempted, userAttempt, user }) {
  const testType = TEST_TYPES.find((t) => t.value === test.testType);
  const isPremiumLocked = test.accessType === "PREMIUM" && !user.isPremium;

  const scorePercent = userAttempt
    ? Math.round((userAttempt.score / test.totalMarks) * 100)
    : null;

  return (
    <div className="p-4 sm:p-5 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors">
      <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center flex-shrink-0">
        {index}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-bold text-sm">{test.title}</h4>
          {test.accessType === "PREMIUM" && (
            <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
              ⭐ PREMIUM
            </span>
          )}
          {isAttempted && (
            <span className="text-xs font-semibold bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
              ✓ Attempted
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">
          <span>
            {testType?.icon} {testType?.label}
          </span>
          <span>•</span>
          <span>{test._count.testQuestions} questions</span>
          <span>•</span>
          <span>{test.duration} min</span>
          <span>•</span>
          <span>{test.totalMarks} marks</span>
          {test._count.testAttempts > 0 && (
            <>
              <span>•</span>
              <span>{test._count.testAttempts} attempts</span>
            </>
          )}
        </div>

        {userAttempt && (
          <div className="mt-2 flex items-center gap-2 text-xs">
            <div className="flex-1 max-w-[200px] h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  scorePercent >= 80
                    ? "bg-green-500"
                    : scorePercent >= 60
                      ? "bg-yellow-500"
                      : "bg-red-500"
                }`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
            <span className="font-semibold">
              {userAttempt.score}/{test.totalMarks} ({scorePercent}%)
            </span>
          </div>
        )}
      </div>

      {isPremiumLocked ? (
        <Link
          href="/pricing"
          className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 py-2 rounded-lg flex-shrink-0"
        >
          🔒 Premium
        </Link>
      ) : (
        <Link
          href={`/dashboard/tests/${test.id}`}
          className="text-xs bg-primary hover:bg-primary-hover text-white font-semibold px-4 py-2 rounded-lg flex-shrink-0"
        >
          {isAttempted ? "Retake" : "Start"}
        </Link>
      )}
    </div>
  );
}
