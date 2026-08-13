import { getCurrentUserWithExam } from "@/lib/session";
import { db } from "@/lib/db";
import TestsList from "@/components/tests/TestsList";
import TestsPageClient from "@/components/tests/TestsPageClient";
import Link from "next/link";

export default async function StudentTestsPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <img src="/staticIcons/exam.webp" alt="Pick Exam" className="mx-auto mb-6 w-16 h-16" />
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

  const [levels, allTests, userAttempts, subjects] = await Promise.all([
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
      where: { examId: user.targetExamId, status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { testQuestions: true, testAttempts: true } },
        testQuestions: {
          take: 1,
          include: {
            question: {
              select: {
                topic: {
                  select: {
                    id: true,
                    name: true,
                    chapter: {
                      select: {
                        id: true,
                        name: true,
                        subject: {
                          select: { id: true, name: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
    db.testAttempt.findMany({
      where: { userId: user.id, status: "SUBMITTED" },
      select: {
        testId: true,
        score: true,
        test: { select: { totalMarks: true, levelId: true } },
      },
    }),
    db.subject.findMany({
      where: { examId: user.targetExamId },
      orderBy: { name: "asc" },
      include: {
        chapters: {
          orderBy: { name: "asc" },
          include: {
            topics: { orderBy: { name: "asc" } },
          },
        },
      },
    }),
  ]);

  const unlockedLevels = calculateUnlockedLevels(levels, userAttempts);

  const attemptedIds = new Set(userAttempts.map((a) => a.testId));
  const totalTests = allTests.length;
  const attemptedCount = allTests.filter((t) => attemptedIds.has(t.id)).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <TestsPageClient
        levels={levels}
        allTests={allTests}
        subjects={subjects}
        userAttempts={userAttempts}
        unlockedLevels={unlockedLevels}
        user={user}
        totalTests={totalTests}
        attemptedCount={attemptedCount}
      />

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
              style={{ width: `${(attemptedCount / totalTests) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function QuickStat({ label, value, color }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-center">
      <div className={`text-lg font-extrabold ${color}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
        {label}
      </div>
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
        return sum + (a.score / a.test.totalMarks) * 100;
      }, 0) / currentLevelAttempts.length;

    const completedRatio =
      currentLevelAttempts.length / (currentLevel.tests?.length || 1);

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
