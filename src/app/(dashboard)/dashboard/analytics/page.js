import CloudinaryImage from "@/components/CloudinaryImage";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default async function AnalyticsPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <img
            src="/staticIcons/analytics.webp"
            alt="No exam selected"
            className="mx-auto mb-4 w-20 h-20 object-cover"
          />
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            No exam selected
          </h1>
          <p className="text-gray-500 mb-6">
            Pick your target exam to see analytics.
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

  const attempts = await db.testAttempt.findMany({
    where: { userId: user.id, status: "SUBMITTED" },
    orderBy: { submittedAt: "asc" },
    include: {
      test: {
        select: {
          id: true,
          title: true,
          totalMarks: true,
          testType: true,
          duration: true,
        },
      },
    },
  });

  if (attempts.length === 0) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Analytics
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Your performance insights
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
         <img
            src="/staticIcons/analytics.webp"
            alt="No data yet"
            className="mx-auto mb-4 w-20 h-20 object-cover"
          />
          <h2 className="font-heading text-xl font-bold mb-2">No data yet</h2>
          <p className="text-gray-500 text-sm mb-6">
            Attempt some tests to see your analytics here.
          </p>
          <Link
            href="/dashboard/tests"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl"
          >
            Browse Tests →
          </Link>
        </div>
      </div>
    );
  }

  // ─── Calculations ─────────────────────────────────────────
  const scores = attempts.map((a) =>
    Math.round((a.score / a.test.totalMarks) * 100),
  );
  const avgScore = Math.round(
    scores.reduce((s, v) => s + v, 0) / scores.length,
  );
  const bestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);
  const totalTimeMins = Math.round(
    attempts.reduce((s, a) => s + (a.totalTimeTaken || 0), 0) / 60,
  );
  const totalCorrect = attempts.reduce((s, a) => s + (a.totalCorrect || 0), 0);
  const totalWrong = attempts.reduce((s, a) => s + (a.totalWrong || 0), 0);
  const totalSkipped = attempts.reduce((s, a) => s + (a.totalSkipped || 0), 0);
  const totalQuestions = totalCorrect + totalWrong + totalSkipped;
  const accuracy =
    totalQuestions > 0
      ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100)
      : 0;

  // Score trend (last 10)
  const trendData = attempts.slice(-10).map((a, i) => ({
    label: `#${attempts.length - (attempts.slice(-10).length - 1 - i)}`,
    score: Math.round((a.score / a.test.totalMarks) * 100),
    title: a.test.title,
    date: formatDate(a.submittedAt),
  }));

  // By test type
  const byType = attempts.reduce((acc, a) => {
    const type = a.test.testType;
    if (!acc[type]) acc[type] = { count: 0, totalScore: 0 };
    acc[type].count++;
    acc[type].totalScore += Math.round((a.score / a.test.totalMarks) * 100);
    return acc;
  }, {});

  // Improvement (first 3 vs last 3)
  const firstThree = scores.slice(0, 3);
  const lastThree = scores.slice(-3);
  const firstAvg = firstThree.reduce((s, v) => s + v, 0) / firstThree.length;
  const lastAvg = lastThree.reduce((s, v) => s + v, 0) / lastThree.length;
  const improvement = Math.round(lastAvg - firstAvg);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Analytics
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Performance insights for{" "}
          <span className="font-semibold">
            <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={20}
              height={20}
              type="exam"
              className="inline-block mr-1"
            />
            {user.targetExam.name}
          </span>
        </p>
      </div>

      {/* Improvement Banner */}
      {attempts.length >= 3 && (
        <div
          className={`rounded-2xl p-5 flex items-center gap-4 ${
            improvement >= 0
              ? "bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900"
              : "bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900"
          }`}
        >
          <div className="text-3xl">
            <img
              src={improvement >= 0 ? "/staticIcons/improve.webp" : "/staticIcons/dicrement.webp"}
              alt={improvement >= 0 ? "Improvement up" : "Improvement down"}
              className="w-10 h-10"
            />
          </div>
          <div>
            <div
              className={`font-bold ${
                improvement >= 0
                  ? "text-green-800 dark:text-green-200"
                  : "text-red-800 dark:text-red-200"
              }`}
            >
              {improvement >= 0 ? "You're improving!" : "Needs attention"}
            </div>
            <div
              className={`text-sm ${
                improvement >= 0
                  ? "text-green-700 dark:text-green-300"
                  : "text-red-700 dark:text-red-300"
              }`}
            >
              {improvement >= 0 ? "+" : ""}
              {improvement}% change compared to your first attempts
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          icon="/staticIcons/average-score.webp"
          label="Avg Score"
          value={`${avgScore}%`}
          color="blue"
        />
        <AnalyticsCard
          icon="/staticIcons/best-score.webp"
          label="Best Score"
          value={`${bestScore}%`}
          color="green"
        />
        <AnalyticsCard
          icon="/staticIcons/accuracy.webp"
          label="Accuracy"
          value={`${accuracy}%`}
          color="purple"
        />
        <AnalyticsCard
          icon="/staticIcons/time-spend.webp"
          label="Time Spent"
          value={`${totalTimeMins}m`}
          color="orange"
        />
      </div>

      {/* Answer Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg mb-5">
          Answer Breakdown
        </h2>
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          <BreakdownCard
            label="Correct"
            value={totalCorrect}
            total={totalQuestions}
            color="bg-green-500"
            textColor="text-green-600 dark:text-green-400"
          />
          <BreakdownCard
            label="Wrong"
            value={totalWrong}
            total={totalQuestions}
            color="bg-red-500"
            textColor="text-red-600 dark:text-red-400"
          />
          <BreakdownCard
            label="Skipped"
            value={totalSkipped}
            total={totalQuestions}
            color="bg-gray-400"
            textColor="text-gray-600 dark:text-gray-400"
          />
        </div>

        {/* Stacked Bar */}
        {totalQuestions > 0 && (
          <div className="h-4 rounded-full overflow-hidden flex">
            <div
              className="bg-green-500 h-full transition-all"
              style={{
                width: `${(totalCorrect / totalQuestions) * 100}%`,
              }}
            />
            <div
              className="bg-red-500 h-full transition-all"
              style={{
                width: `${(totalWrong / totalQuestions) * 100}%`,
              }}
            />
            <div
              className="bg-gray-300 dark:bg-gray-600 h-full transition-all"
              style={{
                width: `${(totalSkipped / totalQuestions) * 100}%`,
              }}
            />
          </div>
        )}
        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          <LegendDot color="bg-green-500" label="Correct" />
          <LegendDot color="bg-red-500" label="Wrong" />
          <LegendDot color="bg-gray-400" label="Skipped" />
        </div>
      </div>

      {/* Score Trend */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg mb-5">
          Score Trend (Last 10 Tests)
        </h2>
        <div className="space-y-3">
          {trendData.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-8 text-xs text-gray-500 font-semibold text-right flex-shrink-0">
                {item.label}
              </div>
              <div className="flex-1 h-7 bg-gray-100 dark:bg-slate-800 rounded-lg overflow-hidden relative">
                <div
                  className={`h-full rounded-lg transition-all ${
                    item.score >= 80
                      ? "bg-green-500"
                      : item.score >= 60
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${item.score}%` }}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-700 dark:text-gray-300">
                  {item.score}%
                </span>
              </div>
              <div className="w-20 text-xs text-gray-500 truncate flex-shrink-0">
                {item.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By Test Type */}
      {Object.keys(byType).length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="font-heading font-bold text-lg mb-5">
            Performance by Test Type
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(byType).map(([type, data]) => {
              const avg = Math.round(data.totalScore / data.count);
              return (
                <div
                  key={type}
                  className="bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4"
                >
                  <div className="font-semibold text-sm mb-1">
                    {type.replace(/_/g, " ")}
                  </div>
                  <div className="text-2xl font-extrabold text-primary">
                    {avg}%
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {data.count} test{data.count > 1 ? "s" : ""}
                  </div>
                  <div className="mt-2 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        avg >= 80
                          ? "bg-green-500"
                          : avg >= 60
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      }`}
                      style={{ width: `${avg}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Components ────────────────────────────────────────────────
function AnalyticsCard({ icon, label, value, color }) {
  const colors = {
    blue: "bg-blue-50 dark:bg-blue-950/20 text-blue-600",
    green: "bg-green-50 dark:bg-green-950/20 text-green-600",
    purple: "bg-purple-50 dark:bg-purple-950/20 text-purple-600",
    orange: "bg-orange-50 dark:bg-orange-950/20 text-orange-600",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div
        className={`h-10 w-10 rounded-xl flex items-center justify-center text-xl mb-3`}
      >
        <img src={icon} alt={label} className="w-10 h-10" />
      </div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}

function BreakdownCard({ label, value, total, color, textColor }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="bg-gray-50 dark:bg-slate-800/50 rounded-xl p-4 text-center">
      <div className={`text-3xl font-extrabold ${textColor}`}>{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
      <div className="text-xs font-bold text-gray-400 mt-0.5">
        {pct}% of total
      </div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1">
      <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span>{label}</span>
    </div>
  );
}
