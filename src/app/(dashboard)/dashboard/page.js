import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import CloudinaryImage from "@/components/CloudinaryImage";

export default async function DashboardPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto px-1 sm:px-0">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-12 text-center">
          <div className="text-5xl mb-4">🎯</div>

          <h1 className="font-heading text-xl sm:text-2xl font-extrabold mb-2">
            Welcome to iMockTest!
          </h1>

          <p className="text-sm sm:text-base text-gray-500 mb-6 max-w-md mx-auto">
            Pick your target exam to get started with personalized mock tests.
          </p>

          <Link
            href="/dashboard/change-exam"
            className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-3 rounded-xl transition-colors"
          >
            Pick Your Exam →
          </Link>
        </div>
      </div>
    );
  }

  // Fetch all data in parallel
  const [attempts, recentAttempts, levels, totalTests] = await Promise.all([
    // All submitted attempts
    db.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "SUBMITTED",
      },
      include: {
        test: {
          select: {
            totalMarks: true,
            examId: true,
          },
        },
        violations: {
          select: {
            count: true,
          },
        },
      },
    }),

    // Recent 5 attempts
    db.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "SUBMITTED",
      },
      orderBy: {
        submittedAt: "desc",
      },
      take: 5,
      include: {
        test: {
          select: {
            id: true,
            title: true,
            totalMarks: true,
            testType: true,
          },
        },
      },
    }),

    // Levels for target exam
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
          select: {
            id: true,
          },
        },
      },
    }),

    // Total published tests for exam
    db.test.count({
      where: {
        examId: user.targetExamId,
        status: "PUBLISHED",
      },
    }),
  ]);

  // Calculate stats
  const totalAttempts = attempts.length;

  const avgScore =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((sum, a) => {
            const pct = (a.score / a.test.totalMarks) * 100;
            return sum + pct;
          }, 0) / totalAttempts,
        )
      : 0;

  const bestScore =
    totalAttempts > 0
      ? Math.round(
          Math.max(
            ...attempts.map(
              (a) => (a.score / a.test.totalMarks) * 100,
            ),
          ),
        )
      : 0;

  const attemptedTestIds = new Set(
    attempts.map((a) => a.testId),
  );

  const uniqueTestsAttempted = attemptedTestIds.size;

  const testsRemaining = Math.max(
    0,
    totalTests - uniqueTestsAttempted,
  );

  const streak = calculateStreak(
    attempts.map((a) => new Date(a.submittedAt)),
  );

  // ── NEW: Advanced Relational Metrics ──
  const totalCorrect = attempts.reduce((s, a) => s + (a.totalCorrect || 0), 0);
  const totalWrong = attempts.reduce((s, a) => s + (a.totalWrong || 0), 0);
  const cumulativeAccuracy =
    totalCorrect + totalWrong > 0
      ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100)
      : 0;

  const totalFocusedTimeMins = Math.round(
    attempts.reduce((sum, a) => {
      // Use activeTime milliseconds if tracked; fallback to totalTimeTaken in seconds
      if (a.activeTime != null) {
        return sum + (a.activeTime / 1000);
      }
      return sum + (a.totalTimeTaken || 0);
    }, 0) / 60
  );

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 pb-4 md:pb-2 select-none">
      {/* =====================================================
          WELCOME HEADER
      ====================================================== */}
      <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-5 sm:p-8 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute -top-6 -right-6 text-[90px] sm:text-[120px] opacity-10 leading-none pointer-events-none">
          🎓
        </div>

        <div className="relative z-10">
          <p className="text-blue-100 text-xs sm:text-sm font-semibold mb-1">
            Welcome back
          </p>

          <h1 className="font-heading text-xl sm:text-3xl font-extrabold truncate">
            {user.name}
          </h1>

          {/* Target Exam */}
          <div className="flex items-center gap-1.5 mt-2 text-xs sm:text-sm text-blue-100">
            <span>Preparing for</span>

            <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={20}
              height={20}
              type="exam"
              className="h-5 w-5 object-contain"
            />

            <span className="font-bold text-white truncate">
              {user.targetExam.name}
            </span>
          </div>

          {/* Mini Stats */}
          <div className="mt-5 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap sm:gap-4">
            <MiniStat
              label="Tests"
              value={uniqueTestsAttempted}
            />

            <MiniStat
              label="Average"
              value={`${avgScore}%`}
            />

            <MiniStat
              label="Best"
              value={`${bestScore}%`}
            />

            <MiniStat
              label="Streak"
              value={`${streak} 🔥`}
            />
          </div>
        </div>
      </div>

      {/* =====================================================
          STATS GRID
      ====================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon="/staticIcons/test.webp"
          label="Total Tests"
          value={totalTests}
          sub="available for you"
          color="blue"
        />

        <StatCard
          icon="/staticIcons/completed.webp"
          label="Completed"
          value={uniqueTestsAttempted}
          sub={`${Math.round(
            (uniqueTestsAttempted / totalTests) * 100,
          ) || 0}% done`}
          color="green"
        />

        <StatCard
          icon="/staticIcons/time-remaining.webp"
          label="Remaining"
          value={testsRemaining}
          sub="tests to go"
          color="orange"
        />

        <StatCard
          icon="/staticIcons/accuracy.webp"
          label="Accuracy"
          value={`${cumulativeAccuracy}%`}
          sub="across correct / wrong"
          color="purple"
        />
      </div>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* =================================================
            LEFT / MAIN COLUMN
        ================================================== */}
        <div className="lg:col-span-2 space-y-4">
          {/* =================================================
              RECENT ATTEMPTS
          ================================================== */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-heading font-bold text-base sm:text-lg">
                Recent Attempts
              </h2>

              <Link
                href="/dashboard/attempts"
                className="text-xs text-primary font-semibold hover:underline"
              >
                View All →
              </Link>
            </div>

            {/* Empty State */}
            {recentAttempts.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-3xl mb-2">📭</div>

                <p className="text-sm text-gray-500">
                  No attempts yet. Start your first test!
                </p>

                <Link
                  href="/dashboard/tests"
                  className="mt-3 inline-block text-sm text-primary font-semibold hover:underline"
                >
                  Browse Tests →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {recentAttempts.map((attempt) => {
                  const pct = Math.round(
                    (attempt.score / attempt.test.totalMarks) * 100,
                  );

                  const color =
                    pct >= 80
                      ? "text-green-600"
                      : pct >= 60
                        ? "text-yellow-600"
                        : "text-red-600";

                  const bg =
                    pct >= 80
                      ? "bg-green-500"
                      : pct >= 60
                        ? "bg-yellow-500"
                        : "bg-red-500";

                  return (
                    <Link
                      key={`recent-att-${attempt.id}`}
                      href={`/dashboard/tests/${attempt.test.id}/result/${attempt.id}`}
                      className="flex items-center gap-3 p-3.5 sm:p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 active:bg-gray-100 dark:active:bg-slate-800 transition-colors"
                    >
                      {/* Score */}
                      <div
                        className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center font-extrabold text-xs sm:text-sm text-white flex-shrink-0 ${bg}`}
                      >
                        {pct}%
                      </div>

                      {/* Test Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {attempt.test.title}
                        </p>

                        <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 truncate font-mono">
                          {formatDate(attempt.submittedAt)} •{" "}
                          {attempt.score}/{attempt.test.totalMarks} marks
                        </p>
                      </div>

                      {/* Result - Desktop */}
                      <div
                        className={`hidden sm:block text-sm font-bold ${color}`}
                      >
                        {pct >= 80
                          ? "Excellent"
                          : pct >= 60
                            ? "Pass"
                            : "Fail"}
                      </div>

                      {/* Arrow */}
                      <span className="text-gray-500 text-sm">
                        →
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* =================================================
              QUICK ACTIONS
          ================================================== */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <h2 className="font-heading font-bold text-base sm:text-lg mb-4">
              Quick Actions
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              <QuickAction
                href="/dashboard/tests"
                icon="/staticIcons/test.webp"
                label="Take Test"
                color="bg-primary/10 text-primary hover:bg-primary hover:text-white"
              />

              <QuickAction
                href="/dashboard/analytics"
                icon="/staticIcons/analytics.webp"
                label="Analytics"
                color="bg-purple-50 dark:bg-purple-950/20 text-purple-600 hover:bg-purple-600 hover:text-white"
              />

              <QuickAction
                href="/dashboard/leaderboard"
                icon="/staticIcons/leaderboard.webp"
                label="Leaderboard"
                color="bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 hover:bg-yellow-600 hover:text-white"
              />

              <QuickAction
                href="/dashboard/attempts"
                icon="/staticIcons/history.webp"
                label="History"
                color="bg-green-50 dark:bg-green-950/20 text-green-600 hover:bg-green-600 hover:text-white"
              />
            </div>
          </div>
        </div>

        {/* =================================================
            RIGHT COLUMN
        ================================================== */}
        <div className="space-y-4">
          {/* =================================================
              LEVEL PROGRESS
          ================================================== */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800">
              <h2 className="font-heading font-bold text-base sm:text-lg">
                Level Progress
              </h2>
            </div>

            <div className="p-4 sm:p-5 space-y-3 sm:space-y-4">
              {levels.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No levels configured yet
                </p>
              ) : (
                levels.map((level) => {
                  const progress =
                    level.tests.length > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (attemptedTestIds.size /
                              level.tests.length) *
                              100,
                          ),
                        )
                      : 0;

                  return (
                    <div key={`level-prog-${level.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CloudinaryImage
                            src={level.badge}
                            alt={level.name}
                            width={30}
                            height={30}
                            type="level"
                            className="h-6 w-6 object-cover flex-shrink-0"
                          />

                          <span className="text-sm font-semibold truncate">
                            {level.name}
                          </span>
                        </div>

                        <span className="text-xs font-bold text-primary flex-shrink-0 ml-2">
                          {level.tests.length} tests
                        </span>
                      </div>

                      <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>

                      <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">
                          Progress
                        </span>

                        <span className="text-[10px] font-bold text-gray-500">
                          {progress}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* =================================================
              PERFORMANCE
          ================================================== */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <h2 className="font-heading font-bold text-base sm:text-lg mb-3 sm:mb-4">
              Performance
            </h2>

            <div className="space-y-1">
              <PerfRow
                key="perf-best-score"
                label="Best Score"
                value={`${bestScore}%`}
                icon="/staticIcons/best-score.webp"
                color="text-green-600"
              />

              <PerfRow
                key="perf-avg-score"
                label="Avg Score"
                value={`${avgScore}%`}
                icon="/staticIcons/average-score.webp"
                color="text-blue-600"
              />

              <PerfRow
                key="perf-tests-done"
                label="Tests Done"
                value={uniqueTestsAttempted}
                icon="/staticIcons/completed.webp"
                color="text-purple-600"
              />

              <PerfRow
                key="perf-total-time"
                label="Study Focus"
                value={`${totalFocusedTimeMins} mins`}
                icon="/staticIcons/time-spend.webp"
                color="text-orange-600"
              />
            </div>
          </div>

          {/* =================================================
              CHANGE EXAM
          ================================================== */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-4 sm:p-5 text-white">
            <div className="flex items-center gap-3">
              {/* Exam Icon */}
              <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <CloudinaryImage
                  src={user.targetExam.icon}
                  alt={user.targetExam.name}
                  width={24}
                  height={24}
                  type="exam"
                  className="h-6 w-6 object-contain"
                />
              </div>

              {/* Exam Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm truncate">
                  {user.targetExam.name}
                </h3>

                <p className="text-xs text-slate-400">
                  Current target exam
                </p>
              </div>

              {/* Change */}
              <Link
                href="/dashboard/change-exam"
                className="text-xs font-semibold text-primary hover:text-blue-400 whitespace-nowrap"
              >
                Change
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   STREAK CALCULATION
============================================================ */

function calculateStreak(dates) {
  if (!dates || dates.length === 0) return 0;

  const sorted = [...dates].sort((a, b) => b - a);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let current = today;

  const uniqueDays = [
    ...new Set(
      sorted.map((d) => {
        const day = new Date(d);
        day.setHours(0, 0, 0, 0);
        return day.getTime();
      }),
    ),
  ].sort((a, b) => b - a);

  for (const dayTime of uniqueDays) {
    const day = new Date(dayTime);

    if (day.getTime() === current.getTime()) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else if (day.getTime() < current.getTime()) {
      break;
    }
  }

  return streak;
}

/* ============================================================
   MINI STAT
============================================================ */

function MiniStat({ label, value }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-2 py-2.5 sm:px-4 sm:py-2.5 text-center min-w-0">
      <div className="text-base sm:text-lg font-extrabold truncate">
        {value}
      </div>

      <div className="text-[8px] sm:text-[10px] text-blue-100 uppercase tracking-wide truncate">
        {label}
      </div>
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({ icon, label, value, sub, color }) {
  const colors = {
    blue: "bg-blue-50 dark:bg-blue-950/20 text-blue-600",
    green: "bg-green-50 dark:bg-green-950/20 text-green-600",
    orange: "bg-orange-50 dark:bg-orange-950/20 text-orange-600",
    purple: "bg-purple-50 dark:bg-purple-950/20 text-purple-600",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-5">
      <div
        className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center mb-2 sm:mb-3 ${colors[color]}`}
      >
        {icon ? (
          <img
            src={icon}
            alt={label}
            className="h-7 w-7 sm:h-8 sm:w-8 object-cover"
          />
        ) : (
          "📝"
        )}
      </div>

      <div className="text-xl sm:text-2xl font-extrabold">
        {value}
      </div>

      <div className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mt-0.5 truncate">
        {label}
      </div>

      <div className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">
        {sub}
      </div>
    </div>
  );
}

/* ============================================================
   QUICK ACTION
============================================================ */

function QuickAction({ href, icon, label, color }) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-2xl border border-transparent transition-all active:scale-95 hover:shadow-sm font-semibold text-xs sm:text-sm ${color}`}
    >
      {icon ? (
        <img
          src={icon}
          alt={label}
          className="h-8 w-8 object-cover"
        />
      ) : (
        "📝"
      )}

      <span className="text-center leading-tight">
        {label}
      </span>
    </Link>
  );
}

/* ============================================================
   PERFORMANCE ROW
============================================================ */

function PerfRow({ label, value, icon, color }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-slate-800 last:border-0">
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 min-w-0">
        <span className="flex-shrink-0">
          {icon ? (
            <img
              src={icon}
              alt={label}
              className="h-6 w-6 object-cover"
            />
          ) : (
            "📝"
          )}
        </span>

        <span className="truncate">
          {label}
        </span>
      </div>

      <span
        className={`text-sm font-bold ${color} flex-shrink-0 ml-3`}
      >
        {value}
      </span>
    </div>
  );
}