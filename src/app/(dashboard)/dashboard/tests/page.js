//src/app/(dashboard)/dashboard/tests/page.js
import { getCurrentUserWithExam } from "@/lib/session";
import { db } from "@/lib/db";
import TestsList from "@/components/tests/TestsList";
import Link from "next/link";

export default async function StudentTestsPage() {
  const user = await getCurrentUserWithExam();

  // If no target exam selected, show CTA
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

  // Fetch levels + tests for user's target exam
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

  // Calculate which levels user has unlocked
  const unlockedLevels = calculateUnlockedLevels(levels, userAttempts);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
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

  // Level 1 always unlocked
  unlocked.add(levels[0].id);

  // Check subsequent levels
  for (let i = 0; i < levels.length - 1; i++) {
    const currentLevel = levels[i];
    const nextLevel = levels[i + 1];

    // Get attempts for tests in current level
    const currentLevelAttempts = attempts.filter(
      (a) => a.test.levelId === currentLevel.id,
    );

    if (currentLevelAttempts.length === 0) break;

    // Calculate average score
    const avgScorePercent =
      currentLevelAttempts.reduce((sum, a) => {
        const percent = (a.score / a.test.totalMarks) * 100;
        return sum + percent;
      }, 0) / currentLevelAttempts.length;

    // Must complete at least 50% of tests AND score above min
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
