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
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Pick Your Exam →
          </Link>
        </div>
      </div>
    );
  }

  // Fetch attempts with relational violations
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
      violations: {
        select: {
          type: true,
          count: true,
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
          <p className="text-sm text-gray-500 mt-1">Your performance insights</p>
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
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Browse Tests →
          </Link>
        </div>
      </div>
    );
  }

  // ─── Fetch Relational Cross-Attempt Question Analytics ───
  const questionAttempts = await db.questionAttempt.findMany({
    where: {
      attempt: {
        userId: user.id,
        status: "SUBMITTED",
      },
    },
    include: {
      question: {
        select: {
          topic: {
            select: {
              chapter: {
                select: {
                  subject: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  // ─── Calculations ───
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
    totalCorrect + totalWrong > 0
      ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100)
      : 0;

  // Aggregate security violations
  const totalViolations = attempts.reduce((sum, a) => {
    const attemptViolationsCount = a.violations?.reduce((s, v) => s + v.count, 0) || 0;
    // Fallback to legacy responses JSON property if relational rows are missing
    const legacyCount = a.responses?.tabSwitchCount || 0;
    return sum + Math.max(attemptViolationsCount, legacyCount);
  }, 0);

  // Behavioral analytics from QuestionAttempts
  const overthinkingCount = questionAttempts.filter(
    (qa) => qa.visitCount >= 3 && qa.answerChanges >= 1 && qa.isCorrect === false
  ).length;

  const massiveTimeLossCount = questionAttempts.filter(
    (qa) => qa.isCorrect === false && qa.totalTimeSpent >= 120000 // > 2 minutes on a wrong question
  ).length;

  // Subject-wise performance compiler
  const subjectPerformanceMap = {};
  for (const qa of questionAttempts) {
    const subjectName = qa.question?.topic?.chapter?.subject?.name || "General Core";
    if (!subjectPerformanceMap[subjectName]) {
      subjectPerformanceMap[subjectName] = { correct: 0, total: 0, totalTime: 0 };
    }
    subjectPerformanceMap[subjectName].total++;
    if (qa.isCorrect) subjectPerformanceMap[subjectName].correct++;
    subjectPerformanceMap[subjectName].totalTime += qa.totalTimeSpent || 0;
  }

  const subjectPerformanceList = Object.entries(subjectPerformanceMap).map(
    ([subject, data]) => ({
      subject,
      total: data.total,
      correct: data.correct,
      accuracy: Math.round((data.correct / data.total) * 100),
      avgTimeSeconds: Math.round(data.totalTime / data.total / 1000),
    })
  ).sort((a, b) => b.accuracy - a.accuracy);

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
    <div className="max-w-6xl mx-auto space-y-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Analytics Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Performance insights for{" "}
            <span className="font-semibold text-gray-900 dark:text-gray-100 inline-flex items-center gap-1">
              <CloudinaryImage
                src={user.targetExam.icon}
                alt={user.targetExam.name}
                width={20}
                height={20}
                type="exam"
                className="inline-block"
              />
              {user.targetExam.name}
            </span>
          </p>
        </div>

        {/* Honor Roll / Integrity badge */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl px-4 py-2 flex items-center gap-2.5 self-start sm:self-auto shadow-sm">
          <span className="text-xl">{totalViolations === 0 ? "🛡️" : "⚠️"}</span>
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider font-extrabold block">
              Integrity Rating
            </span>
            <span className={`text-xs font-bold ${totalViolations === 0 ? "text-green-600 dark:text-green-400" : "text-amber-500"}`}>
              {totalViolations === 0 ? "Perfect Compliance (A+)" : `${totalViolations} tab-switches logged`}
            </span>
          </div>
        </div>
      </div>

      {/* Improvement Banner */}
      {attempts.length >= 3 && (
        <div
          className={`rounded-2xl p-5 flex items-center gap-4 border transition-all ${
            improvement >= 0
              ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30"
              : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30"
          }`}
        >
          <img
            src={improvement >= 0 ? "/staticIcons/improve.webp" : "/staticIcons/dicrement.webp"}
            alt={improvement >= 0 ? "Improvement up" : "Improvement down"}
            className="w-10 h-10 object-contain shrink-0"
          />
          <div>
            <div
              className={`font-extrabold ${
                improvement >= 0
                  ? "text-green-800 dark:text-green-200"
                  : "text-red-800 dark:text-red-200"
              }`}
            >
              {improvement >= 0 ? "Syllabus comprehension growing!" : "Focus intervention advised"}
            </div>
            <div
              className={`text-sm ${
                improvement >= 0
                  ? "text-green-700 dark:text-green-300 font-medium"
                  : "text-red-700 dark:text-red-300 font-medium"
              }`}
            >
              {improvement >= 0 ? "+" : ""}
              {improvement}% change across attempts compared to your baseline sessions.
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
          subtext={`Min ${lowestScore}%`}
        />
        <AnalyticsCard
          icon="/staticIcons/best-score.webp"
          label="Best Score"
          value={`${bestScore}%`}
          subtext="Target is 100%"
        />
        <AnalyticsCard
          icon="/staticIcons/accuracy.webp"
          label="Accuracy"
          value={`${accuracy}%`}
          subtext="Calculated from attempted"
        />
        <AnalyticsCard
          icon="/staticIcons/time-spend.webp"
          label="Time Spent"
          value={`${totalTimeMins}m`}
          subtext={`Across ${attempts.length} attempts`}
        />
      </div>

      {/* Middle Analytical Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Subject Strength & Weakness Matrix */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-gray-900 dark:text-gray-100 mb-1">
              Subject Proficiency Matrix
            </h2>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">
              Comparative analysis of accuracy and timing metrics compiled across all subjects.
            </p>
            <div className="space-y-3.5">
              {subjectPerformanceList.map((s, idx) => {
                const matrixColor =
                  s.accuracy >= 75
                    ? "bg-green-500"
                    : s.accuracy >= 55
                      ? "bg-yellow-500"
                      : "bg-red-500";

                return (
                  <div
                    key={`prof-matrix-row-${s.subject}-${idx}`}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/40"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-gray-800 dark:text-gray-200 truncate pr-2">
                          {s.subject}
                        </span>
                        <span className="text-gray-900 dark:text-gray-100 font-extrabold">
                          {s.accuracy}% accuracy
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${matrixColor} transition-all`}
                          style={{ width: `${s.accuracy}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                        Avg / Q
                      </span>
                      <span className="text-xs font-extrabold text-gray-700 dark:text-gray-300 font-mono">
                        {s.avgTimeSeconds}s
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cognitive & Strategy Metrics */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-gray-900 dark:text-gray-100 mb-1">
              Cognitive Session Markers
            </h2>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">
              Time allocation & strategy warnings collected from logs.
            </p>

            <div className="space-y-4">
              {/* Overthinking Block */}
              <div className="p-3.5 rounded-xl border border-dashed border-amber-300 dark:border-amber-900 bg-amber-50/20 dark:bg-amber-950/10 flex items-start gap-3">
                <span className="text-2xl mt-0.5">🔄</span>
                <div>
                  <h4 className="text-sm font-extrabold text-amber-700 dark:text-amber-400 leading-tight">
                    Possible Overthinking
                  </h4>
                  <span className="text-2xl font-mono font-extrabold text-amber-800 dark:text-amber-300 block my-1">
                    {overthinkingCount} Qs
                  </span>
                  <p className="text-[10px] text-gray-500 leading-normal">
                    Revisited multiple times with multiple answer changes, but got wrong.
                  </p>
                </div>
              </div>

              {/* Time Loss Block */}
              <div className="p-3.5 rounded-xl border border-dashed border-red-300 dark:border-red-900/50 bg-red-50/20 dark:bg-red-950/10 flex items-start gap-3">
                <span className="text-2xl mt-0.5">⏳</span>
                <div>
                  <h4 className="text-sm font-extrabold text-red-700 dark:text-red-400 leading-tight">
                    Severe Time-Loss Qs
                  </h4>
                  <span className="text-2xl font-mono font-extrabold text-red-800 dark:text-red-300 block my-1">
                    {massiveTimeLossCount} Qs
                  </span>
                  <p className="text-[10px] text-gray-500 leading-normal">
                    Spent more than 2 minutes on questions you ultimately got wrong.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 italic mt-4">
            *Reviewing detailed explanations helps break overthinking loops.
          </p>
        </div>
      </div>

      {/* Answer Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 className="font-heading font-extrabold text-lg text-gray-900 dark:text-gray-100 mb-5">
          Cumulative Answer Breakdown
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

        {/* Stacked Cumulative Bar */}
        {totalQuestions > 0 && (
          <div className="h-3.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div
              className="bg-green-500 h-full transition-all"
              style={{ width: `${(totalCorrect / totalQuestions) * 100}%` }}
            />
            <div
              className="bg-red-500 h-full transition-all"
              style={{ width: `${(totalWrong / totalQuestions) * 100}%` }}
            />
            <div
              className="bg-gray-300 dark:bg-slate-700 h-full transition-all"
              style={{ width: `${(totalSkipped / totalQuestions) * 100}%` }}
            />
          </div>
        )}
        <div className="flex items-center gap-4 mt-2.5 text-xs text-gray-500">
          <LegendDot color="bg-green-500" label="Correct" />
          <LegendDot color="bg-red-500" label="Wrong" />
          <LegendDot color="bg-gray-400" label="Skipped" />
        </div>
      </div>

      {/* Score Trend (Smooth Interactive Line Chart) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h2 className="font-heading font-extrabold text-lg text-gray-900 dark:text-gray-100 mb-1">
          Performance Trajectory
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
          Displays scores compiled across your last 10 attempts.
        </p>

        <div className="space-y-4">
          {trendData.map((item, idx) => (
            <div key={`trajectory-row-${item.label}-${idx}`} className="flex items-center gap-3">
              <div className="w-8 text-xs text-gray-400 dark:text-gray-500 font-semibold text-right flex-shrink-0 font-mono">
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
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-700 dark:text-gray-300 font-mono">
                  {item.score}%
                </span>
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-black/50 dark:text-white/40 truncate max-w-[200px] font-medium hidden sm:inline">
                  {item.title}
                </span>
              </div>
              <div className="w-20 text-[10px] text-gray-400 dark:text-gray-500 font-semibold truncate flex-shrink-0 text-right">
                {item.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance by Test Type */}
      {Object.keys(byType).length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="font-heading font-extrabold text-lg text-gray-900 dark:text-gray-100 mb-5">
            Comprehension by Test Type
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(byType).map(([type, data], idx) => {
              const avg = Math.round(data.totalScore / data.count);
              return (
                <div
                  key={`test-type-${type}-${idx}`}
                  className="bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-800/50 rounded-xl p-4"
                >
                  <div className="font-semibold text-xs text-gray-400 uppercase tracking-wide mb-1">
                    {type.replace(/_/g, " ")}
                  </div>
                  <div className="text-2xl font-extrabold text-primary font-mono">
                    {avg}%
                  </div>
                  <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                    {data.count} test{data.count > 1 ? "s" : ""} completed
                  </div>
                  <div className="mt-2.5 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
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

// ─── Sub-components ───

function AnalyticsCard({ icon, label, value, subtext }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="h-10 w-10 rounded-xl flex items-center justify-center text-xl mb-3">
        <img src={icon} alt={label} className="w-10 h-10 object-contain" />
      </div>
      <div className="text-2xl font-extrabold font-mono text-gray-900 dark:text-gray-100">{value}</div>
      <div className="text-xs text-gray-500 mt-1.5 font-bold uppercase tracking-wide">{label}</div>
      {subtext && <div className="text-[9px] text-gray-400 mt-0.5">{subtext}</div>}
    </div>
  );
}

function BreakdownCard({ label, value, total, color, textColor }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="bg-gray-50 dark:bg-slate-800/40 border border-gray-200 dark:border-slate-800/50 rounded-xl p-4 text-center">
      <div className={`text-3xl font-extrabold font-mono ${textColor}`}>{value}</div>
      <div className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wide mt-1.5">{label}</div>
      <div className="text-[10px] text-gray-400 mt-0.5">{pct}% of cumulative</div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="font-semibold text-xs text-gray-500 dark:text-gray-400">{label}</span>
    </div>
  );
}