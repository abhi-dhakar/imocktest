import { getCurrentUserWithExam } from "@/lib/session";
import { db } from "@/lib/db";
import TestsList from "@/components/tests/TestsList";
import Link from "next/link";

export default async function StudentTestsPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            Pick your target exam first
          </h1>
          <p className="text-gray-500 mb-6">
            Select an exam to see personalized mock tests and track your
            progress
          </p>
          <Link
            href="/dashboard/change-exam"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl"
          >
            Pick Your Exam
          </Link>
        </div>
      </div>
    );
  }

  const [levels, testsWithoutLevel, userAttempts] = await Promise.all([
    db.level.findMany({
      where: { examId: user.targetExamId, isActive: true },
      orderBy: { number: "asc" },
      include: {
        tests: {
          where: { status: "PUBLISHED" },
          orderBy: { createdAt: "asc" },
          include: {
            _count: { select: { testQuestions: true, testAttempts: true } },
          },
        },
      },
    }),
    db.test.findMany({
      where: {
        examId: user.targetExamId,
        status: "PUBLISHED",
        levelId: null,
      },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { testQuestions: true, testAttempts: true } },
      },
    }),
    db.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "SUBMITTED",
      },
      select: {
        testId: true,
        score: true,
        test: {
          select: { totalMarks: true, levelId: true },
        },
      },
    }),
  ]);

  const unlockedLevels = calculateUnlockedLevels(levels, userAttempts);

  // Stats
  const allTests = [...levels.flatMap((l) => l.tests), ...testsWithoutLevel];
  const attemptedTestIds = new Set(userAttempts.map((a) => a.testId));
  const totalTests = allTests.length;
  const attemptedCount = allTests.filter((t) =>
    attemptedTestIds.has(t.id),
  ).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Mock Tests
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Preparing for{" "}
            <span className="font-semibold">
              {user.targetExam.icon} {user.targetExam.name}
            </span>
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-center">
            <div className="text-lg font-extrabold text-primary">
              {totalTests}
            </div>
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
              Total Tests
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-center">
            <div className="text-lg font-extrabold text-green-600">
              {attemptedCount}
            </div>
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
              Attempted
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-center">
            <div className="text-lg font-extrabold text-orange-500">
              {totalTests - attemptedCount}
            </div>
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
              Remaining
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {totalTests > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500">Overall Progress</span>
            <span className="font-bold text-primary">
              {Math.round((attemptedCount / totalTests) * 100)}%
            </span>
          </div>
          <div className="h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full transition-all duration-500"
              style={{
                width: `${(attemptedCount / totalTests) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      <TestsList
        levels={levels}
        testsWithoutLevel={testsWithoutLevel}
        userAttempts={userAttempts}
        unlockedLevels={unlockedLevels}
        user={user}
      />
    </div>
  );
}

function calculateUnlockedLevels(levels, attempts) {
  const unlocked = new Set();
  if (levels.length === 0) return unlocked;

  unlocked.add(levels[0].id);

  for (let i = 0; i < levels.length - 1; i++) {
    const currentLevel = levels[i];
    const nextLevel = levels[i + 1];

    const currentLevelAttempts = attempts.filter(
      (a) => a.test.levelId === currentLevel.id,
    );

    if (currentLevelAttempts.length === 0) break;

    const avgScorePercent =
      currentLevelAttempts.reduce((sum, a) => {
        const percent = (a.score / a.test.totalMarks) * 100;
        return sum + percent;
      }, 0) / currentLevelAttempts.length;

    const completedRatio =
      currentLevelAttempts.length / currentLevel.tests?.length || 1;

    if (
      completedRatio >= 0.5 &&
      avgScorePercent >= currentLevel.minScoreToUnlock
    ) {
      unlocked.add(nextLevel.id);
    } else {
      break;
    }
  }

  return unlocked;
}
