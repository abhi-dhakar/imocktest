import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { TEST_TYPES } from "@/lib/constants";
import Link from "next/link";
import CloudinaryImage from "@/components/CloudinaryImage";

export default async function AttemptsPage() {
  const user = await getCurrentUser();

  const attempts = await db.testAttempt.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: "desc" },
    include: {
      test: {
        select: {
          id: true,
          title: true,
          totalMarks: true,
          testType: true,
          duration: true,
          exam: { select: { name: true, icon: true } },
        },
      },
    },
  });

  const submitted = attempts.filter((a) => a.status === "SUBMITTED");
  const inProgress = attempts.filter((a) => a.status === "IN_PROGRESS");

  const avgScore =
    submitted.length > 0
      ? Math.round(
          submitted.reduce(
            (s, a) => s + (a.score / a.test.totalMarks) * 100,
            0,
          ) / submitted.length,
        )
      : 0;

  const formatTime = (seconds) => {
    if (!seconds) return "—";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Attempt History
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            All your test attempts
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold text-primary">
            {submitted.length}
          </div>
          <div className="text-xs text-gray-500">tests completed</div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCard label="Total Attempts" value={attempts.length} icon="/staticIcons/attempts.webp" />
        <SummaryCard label="Completed" value={submitted.length} icon="/staticIcons/completed.webp" />
        <SummaryCard label="In Progress" value={inProgress.length} icon="/staticIcons/time-remaining.webp" />
        <SummaryCard label="Avg Score" value={`${avgScore}%`} icon="/staticIcons/average-score.webp" />
      </div>

      {/* In Progress */}
      {inProgress.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-2xl p-5">
          <h2 className="font-bold text-yellow-900 dark:text-yellow-200 mb-3">
            ⏳ In Progress
          </h2>
          <div className="space-y-2">
            {inProgress.map((attempt) => (
              <div
                key={attempt.id}
                className="flex items-center gap-4 bg-white dark:bg-slate-900 rounded-xl p-4 border border-yellow-100 dark:border-yellow-900/50"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {attempt.test.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Started {formatDate(attempt.startedAt)}
                  </p>
                </div>
                <Link
                  href={`/dashboard/tests/${attempt.test.id}/attempt/${attempt.id}`}
                  className="text-xs bg-yellow-600 hover:bg-yellow-700 text-white font-semibold px-4 py-2 rounded-lg"
                >
                  Resume →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Attempts */}
      {submitted.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="font-heading text-xl font-bold mb-2">
            No attempts yet
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Take your first test to see your history here.
          </p>
          <Link
            href="/dashboard/tests"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl"
          >
            Browse Tests →
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-heading font-bold text-lg">
              Completed Attempts
            </h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {submitted.map((attempt, idx) => {
              const pct = Math.round(
                (attempt.score / attempt.test.totalMarks) * 100,
              );
              const testType = TEST_TYPES.find(
                (t) => t.value === attempt.test.testType,
              );
              const color =
                pct >= 80
                  ? "bg-green-500"
                  : pct >= 60
                    ? "bg-yellow-500"
                    : "bg-red-500";
              const textColor =
                pct >= 80
                  ? "text-green-600 dark:text-green-400"
                  : pct >= 60
                    ? "text-yellow-600 dark:text-yellow-400"
                    : "text-red-600 dark:text-red-400";

              return (
                <div
                  key={attempt.id}
                  className="flex items-center gap-4 p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* Index */}
                  <div className="text-xs text-gray-400 font-semibold w-6 text-center flex-shrink-0">
                    #{submitted.length - idx}
                  </div>

                  {/* Score Circle */}
                  <div
                    className={`h-12 w-12 rounded-full flex items-center justify-center font-extrabold text-xs text-white flex-shrink-0 ${color}`}
                  >
                    {pct}%
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {attempt.test.title}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5 flex-wrap">
                      {/* Exam */}
                      <div className="flex items-center gap-1 min-w-0">
                        <CloudinaryImage
                          src={attempt.test.exam.icon}
                          alt={attempt.test.exam.name}
                          className="h-3 w-3 rounded-full object-cover shrink-0"
                        />
                        <span className="truncate">
                          {attempt.test.exam.name}
                        </span>
                      </div>

                      <span>•</span>

                      {/* Test Type */}
                      <div className="flex items-center gap-1">
                        <img
                          src={testType?.icon}
                          alt={testType?.label}
                          className="h-3 w-3 rounded-full object-cover shrink-0"
                        />
                        <span>{testType?.label}</span>
                      </div>

                      <span>•</span>

                      {/* Date */}
                      <span className="whitespace-nowrap">
                        {formatDate(attempt.submittedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Stats (hidden on mobile) */}
                  <div className="hidden sm:flex items-center gap-4 text-xs">
                    <div className="text-center">
                      <div className={`font-extrabold ${textColor}`}>
                        {attempt.score}/{attempt.test.totalMarks}
                      </div>
                      <div className="text-gray-500">Score</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-green-600">
                        {attempt.totalCorrect ?? "—"}
                      </div>
                      <div className="text-gray-500">Correct</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-red-600">
                        {attempt.totalWrong ?? "—"}
                      </div>
                      <div className="text-gray-500">Wrong</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-gray-600">
                        {formatTime(attempt.totalTimeTaken)}
                      </div>
                      <div className="text-gray-500">Time</div>
                    </div>
                  </div>

                  {/* View Result */}
                  <Link
                    href={`/dashboard/tests/${attempt.test.id}/result/${attempt.id}`}
                    className="text-xs text-primary font-semibold hover:underline flex-shrink-0"
                  >
                    Result →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, icon }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 text-center">
      {/* Icon */}
      <div className="flex justify-center mb-2">
        {icon ? (
          <img
            src={icon}
            alt={label}
            className="h-10 w-10 object-cover"
          />
        ) : (
          <span className="text-2xl">📝</span>
        )}
      </div>

      {/* Value */}
      <div className="text-xl font-extrabold">{value}</div>

      {/* Label */}
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}
