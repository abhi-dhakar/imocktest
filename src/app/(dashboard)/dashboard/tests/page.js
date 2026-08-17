import { getCurrentUserWithExam } from "@/lib/session";
import { db } from "@/lib/db";
import TestsPageClient from "@/components/tests/TestsPageClient";
import Link from "next/link";

export default async function StudentTestsPage() {
  const user = await getCurrentUserWithExam();

  /* ============================================================
     NO TARGET EXAM
  ============================================================ */

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto px-1 sm:px-0">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-12 text-center">
          <div className="h-16 w-16 mx-auto mb-5 rounded-2xl bg-primary/10 flex items-center justify-center">
            <img
              src="/staticIcons/exam.webp"
              alt="Pick Exam"
              className="h-12 w-12 object-contain"
            />
          </div>

          <h1 className="font-heading text-xl sm:text-2xl font-extrabold mb-2">
            Pick your target exam first
          </h1>

          <p className="text-sm sm:text-base text-gray-500 mb-6 max-w-md mx-auto">
            Select an exam to see personalized mock tests and track your
            progress.
          </p>

          <Link
            href="/dashboard/change-exam"
            className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover active:scale-95 text-white font-semibold px-6 py-3 rounded-xl transition-all"
          >
            Pick Your Exam
          </Link>
        </div>
      </div>
    );
  }

  /* ============================================================
     FETCH DATA
  ============================================================ */

  const [levels, allTests, userAttempts, subjects] = await Promise.all([
    /* ----------------------------------------------------------
       LEVELS
    ---------------------------------------------------------- */
    db.level.findMany({
      where: {
        examId: user.targetExamId,
        isActive: true,
      },
      orderBy: {
        number: "asc",
      },
      include: {
        tests: {
          where: {
            status: "PUBLISHED",
          },
          orderBy: {
            createdAt: "asc",
          },
          include: {
            _count: {
              select: {
                testQuestions: true,
                testAttempts: true,
              },
            },
          },
        },
      },
    }),

    /* ----------------------------------------------------------
       ALL PUBLISHED TESTS
    ---------------------------------------------------------- */
    db.test.findMany({
      where: {
        examId: user.targetExamId,
        status: "PUBLISHED",
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: {
            testQuestions: true,
            testAttempts: true,
          },
        },

        subject: {
          select: {
            id: true,
            name: true,
          },
        },

        chapter: {
          select: {
            id: true,
            name: true,
          },
        },

        topic: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),

    /* ----------------------------------------------------------
       USER ATTEMPTS
    ---------------------------------------------------------- */
    db.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "SUBMITTED",
      },
      select: {
        testId: true,
        score: true,

        test: {
          select: {
            totalMarks: true,
            levelId: true,
          },
        },
      },
    }),

    /* ----------------------------------------------------------
       SUBJECTS
    ---------------------------------------------------------- */
    db.subject.findMany({
      where: {
        examId: user.targetExamId,
      },
      orderBy: {
        name: "asc",
      },
      include: {
        chapters: {
          orderBy: {
            name: "asc",
          },
          include: {
            topics: {
              orderBy: {
                name: "asc",
              },
            },
          },
        },
      },
    }),
  ]);

  /* ============================================================
     UNLOCK LEVELS
  ============================================================ */

  const unlockedLevels = calculateUnlockedLevels(
    levels,
    userAttempts,
  );

  /* ============================================================
     TEST COUNTS
  ============================================================ */

  const attemptedIds = new Set(
    userAttempts.map((attempt) => attempt.testId),
  );

  const totalTests = allTests.length;

  const attemptedCount = allTests.filter((test) =>
    attemptedIds.has(test.id),
  ).length;

  /* ============================================================
     PAGE
  ============================================================ */

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 pb-4 md:pb-2">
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
    </div>
  );
}

/* ================================================================
   LEVEL UNLOCK LOGIC
================================================================ */

function calculateUnlockedLevels(levels, attempts) {
  const unlocked = new Set();

  if (levels.length === 0) {
    return unlocked;
  }

  // First level is always unlocked
  unlocked.add(levels[0].id);

  for (let i = 0; i < levels.length - 1; i++) {
    const currentLevel = levels[i];
    const nextLevel = levels[i + 1];

    const currentLevelAttempts = attempts.filter(
      (attempt) => attempt.test.levelId === currentLevel.id,
    );

    // No attempts in current level
    if (currentLevelAttempts.length === 0) {
      break;
    }

    /* ----------------------------------------------------------
       Average score of current level
    ---------------------------------------------------------- */

    const avgScorePercent =
      currentLevelAttempts.reduce((sum, attempt) => {
        return (
          sum +
          (attempt.score / attempt.test.totalMarks) * 100
        );
      }, 0) / currentLevelAttempts.length;

    /* ----------------------------------------------------------
       Completion ratio
    ---------------------------------------------------------- */

    const completedRatio =
      currentLevelAttempts.length /
      (currentLevel.tests?.length || 1);

    /* ----------------------------------------------------------
       Unlock next level
    ---------------------------------------------------------- */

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