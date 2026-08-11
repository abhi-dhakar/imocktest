import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import CloudinaryImage from "@/components/CloudinaryImage";

export default async function DashboardPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            Welcome to iMockTest!
          </h1>
          <p className="text-gray-500 mb-6">
            Pick your target exam to get started with personalized mock tests.
          </p>
          <Link
            href="/dashboard/change-exam"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl"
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
      where: { userId: user.id, status: "SUBMITTED" },
      include: {
        test: {
          select: {
            totalMarks: true,
            examId: true,
          },
        },
      },
    }),

    // Recent 5 attempts
    db.testAttempt.findMany({
      where: { userId: user.id, status: "SUBMITTED" },
      orderBy: { submittedAt: "desc" },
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
      where: { examId: user.targetExamId, isActive: true },
      orderBy: { number: "asc" },
      include: {
        tests: {
          where: { status: "PUBLISHED" },
          select: { id: true },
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
          Math.max(...attempts.map((a) => (a.score / a.test.totalMarks) * 100)),
        )
      : 0;

  const attemptedTestIds = new Set(attempts.map((a) => a.testId));
  const uniqueTestsAttempted = attemptedTestIds.size;
  const testsRemaining = totalTests - uniqueTestsAttempted;

  // Streak calculation (days with at least one attempt)
  const attemptDates = new Set(
    attempts.map((a) => new Date(a.submittedAt).toLocaleDateString("en-IN")),
  );
  const streak = calculateStreak(attempts.map((a) => new Date(a.submittedAt)));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 text-[120px] opacity-10 leading-none">
          🎓
        </div>
        <div className="relative z-10">
          <p className="text-blue-100 text-sm font-semibold mb-1">
            Welcome back
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            {user.name}
          </h1>
          <p className="text-blue-100 mt-2 text-sm">
            Preparing for{" "}
            {/* <span className="font-bold text-white">
              {user.targetExam.icon} {user.targetExam.name}
            </span> */}
            <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={20}
              height={20}
              type="exam"
              className="inline-block mr-1"
            />
          </p>

          {/* Mini Stats */}
          <div className="mt-5 flex flex-wrap gap-4">
            <MiniStat label="Tests Attempted" value={uniqueTestsAttempted} />
            <MiniStat label="Avg Score" value={`${avgScore}%`} />
            <MiniStat label="Best Score" value={`${bestScore}%`} />
            <MiniStat label="Day Streak" value={`${streak}`} />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
          sub={`${Math.round((uniqueTestsAttempted / totalTests) * 100) || 0}% done`}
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
          icon="/staticIcons/average-score.webp"
          label="Avg Score"
          value={`${avgScore}%`}
          sub="across all tests"
          color="purple"
        />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity - 2 cols */}
        <div className="lg:col-span-2 space-y-4">
          {/* Recent Attempts */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg">
                Recent Attempts
              </h2>
              <Link
                href="/dashboard/attempts"
                className="text-xs text-primary font-semibold hover:underline"
              >
                View All →
              </Link>
            </div>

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
                      key={attempt.id}
                      href={`/dashboard/tests/${attempt.test.id}/result/${attempt.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      {/* Score Circle */}
                      <div
                        className={`h-12 w-12 rounded-full flex items-center justify-center font-extrabold text-sm text-white flex-shrink-0 ${bg}`}
                      >
                        {pct}%
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {attempt.test.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatDate(attempt.submittedAt)} • {attempt.score}/
                          {attempt.test.totalMarks} marks
                        </p>
                      </div>

                      <div className={`text-sm font-bold ${color}`}>
                        {pct >= 80 ? "Excellent" : pct >= 60 ? "Pass" : "Fail"}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
            <h2 className="font-heading font-bold text-lg mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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

        {/* Right Column */}
        <div className="space-y-4">
          {/* Level Progress */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800">
              <h2 className="font-heading font-bold text-lg">Level Progress</h2>
            </div>
            <div className="p-5 space-y-4">
              {levels.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No levels configured yet
                </p>
              ) : (
                levels.map((level) => {
                  const levelAttempts = attempts.filter(
                    (a) => a.test.examId === user.targetExamId,
                  ).length;
                  const progress =
                    level.tests.length > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (attemptedTestIds.size / level.tests.length) * 100,
                          ),
                        )
                      : 0;

                  return (
                    <div key={level.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                        
                        <CloudinaryImage
                            src={level.badge}
                            alt={level.name}
                            width={30}
                            height={30}
                            type="level"
                            className="h-6 w-6 object-cover"
                          />
  
                          <span className="text-sm font-semibold">
                            {level.name}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-primary">
                          {level.tests.length} tests
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Performance Summary */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
            <h2 className="font-heading font-bold text-lg mb-4">Performance</h2>
            <div className="space-y-3">
              <PerfRow
                label="Best Score"
                value={`${bestScore}%`}
                icon="/staticIcons/best-score.webp"
                color="text-green-600"
              />
              <PerfRow
                label="Avg Score"
                value={`${avgScore}%`}
                icon="/staticIcons/average-score.webp"
                color="text-blue-600"
              />
              <PerfRow
                label="Tests Done"
                value={uniqueTestsAttempted}
                icon="/staticIcons/completed.webp"
                color="text-purple-600"
              />
              <PerfRow
                label="Day Streak"
                value={`${streak} days`}
                icon="/staticIcons/streak.webp"
                color="text-orange-600"
              />
            </div>
          </div>

          {/* Change Exam */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white">
           <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={20}  
              height={20}
              type="exam"
             
            />
            <h3 className="font-bold text-sm mb-1">{user.targetExam.name}</h3>
            <p className="text-xs text-slate-400 mb-3">
              Your current target exam
            </p>
            <Link
              href="/dashboard/change-exam"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Change Exam →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Helper: Streak calculation ───────────────────────────────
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

// ─── Components ────────────────────────────────────────────────
function MiniStat({ label, value }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center">
      <div className="text-lg font-extrabold">{value}</div>
      <div className="text-[10px] text-blue-100 uppercase tracking-wide">
        {label}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  const colors = {
    blue: "bg-blue-50 dark:bg-blue-950/20 text-blue-600",
    green: "bg-green-50 dark:bg-green-950/20 text-green-600",
    orange: "bg-orange-50 dark:bg-orange-950/20 text-orange-600",
    purple: "bg-purple-50 dark:bg-purple-950/20 text-purple-600",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div
        className={`h-10 w-10 rounded-xl flex items-center justify-center text-xl mb-3 ${colors[color]}`}
      >
        {icon ? (
          <img src={icon} alt={label} className="h-8 w-8 object-cover" />
        ) : (
          "📝"
        )}
      </div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-0.5">
        {label}
      </div>
      <div className="text-xs text-gray-500 mt-0.5">{sub}</div>
    </div>
  );
}

function QuickAction({ href, icon, label, color }) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-2 p-4 rounded-xl border border-transparent transition-all font-semibold text-sm ${color}`}
    >
      <span className="text-2xl">
        {icon ? (
          <img src={icon} alt={label} className="h-8 w-8 object-cover" />
        ) : (
          "📝"
        )}
      </span>
      <span>{label}</span>
    </Link>
  );
}

function PerfRow({ label, value, icon, color }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-800 last:border-0">
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <span>
          {icon ? (
            <img src={icon} alt={label} className="h-6 w-6 object-cover" />
          ) : (
            "📝"
          )}
        </span>
        <span>{label}</span>
      </div>
      <span className={`text-sm font-bold ${color}`}>{value}</span>
    </div>
  );
}
