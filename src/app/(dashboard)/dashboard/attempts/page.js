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
          exam: {
            select: {
              name: true,
              icon: true,
            },
          },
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
            (sum, attempt) =>
              sum + (attempt.score / attempt.test.totalMarks) * 100,
            0,
          ) / submitted.length,
        )
      : 0;

  const formatTime = (seconds) => {
    if (!seconds) return "—";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6 pb-4">

      {/* =====================================================
          HEADER
      ====================================================== */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-xl sm:text-3xl font-extrabold tracking-tight">
            Attempt History
          </h1>

          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Track your test performance
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xl sm:text-2xl font-extrabold text-primary">
            {submitted.length}
          </div>

          <div className="text-[10px] sm:text-xs text-gray-500">
            completed
          </div>
        </div>
      </div>

      {/* =====================================================
          SUMMARY
      ====================================================== */}

      {/* Mobile — horizontal app-style cards */}
     <div className="md:hidden grid grid-cols-4 gap-2">
  <SummaryCard
    label="Attempts"
    value={attempts.length}
    icon="/staticIcons/attempts.webp"
  />

  <SummaryCard
    label="Completed"
    value={submitted.length}
    icon="/staticIcons/completed.webp"
  />

  <SummaryCard
    label="In Progress"
    value={inProgress.length}
    icon="/staticIcons/time-remaining.webp"
  />

  <SummaryCard
    label="Avg Score"
    value={`${avgScore}%`}
    icon="/staticIcons/average-score.webp"
  />
</div>

      {/* Desktop */}
      <div className="hidden md:grid grid-cols-4 gap-4">
        <SummaryCard
          label="Total Attempts"
          value={attempts.length}
          icon="/staticIcons/attempts.webp"
        />

        <SummaryCard
          label="Completed"
          value={submitted.length}
          icon="/staticIcons/completed.webp"
        />

        <SummaryCard
          label="In Progress"
          value={inProgress.length}
          icon="/staticIcons/time-remaining.webp"
        />

        <SummaryCard
          label="Avg Score"
          value={`${avgScore}%`}
          icon="/staticIcons/average-score.webp"
        />
      </div>

      {/* =====================================================
          IN PROGRESS
      ====================================================== */}
      {inProgress.length > 0 && (
        <section className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900/50 rounded-2xl overflow-hidden">

          {/* Header */}
          <div className="px-4 py-3.5 sm:p-5 border-b border-yellow-200/70 dark:border-yellow-900/40">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-sm sm:text-lg text-yellow-900 dark:text-yellow-200">
                  Continue Testing
                </h2>

                <p className="text-[11px] sm:text-xs text-yellow-700/70 dark:text-yellow-300/60 mt-0.5">
                  You have unfinished tests
                </p>
              </div>

              <span className="h-8 min-w-8 px-2 rounded-full bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 flex items-center justify-center text-xs font-bold">
                {inProgress.length}
              </span>
            </div>
          </div>

          {/* Attempts */}
          <div className="p-3 sm:p-4 space-y-2">
            {inProgress.map((attempt) => (
              <div
                key={attempt.id}
                className="
                  flex items-center gap-3
                  bg-white dark:bg-slate-900
                  rounded-xl
                  p-3 sm:p-4
                  border border-yellow-100 dark:border-yellow-900/40
                "
              >
                {/* Icon */}
                <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center shrink-0">
                  <CloudinaryImage
                    src={attempt.test.exam.icon}
                    alt={attempt.test.exam.name}
                    width={24}
                    height={24}
                    className="h-6 w-6 object-contain"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-xs sm:text-sm truncate">
                    {attempt.test.title}
                  </p>

                  <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">
                    Started {formatDate(attempt.startedAt)}
                  </p>
                </div>

                {/* Resume */}
                <Link
                  href={`/dashboard/tests/${attempt.test.id}/attempt/${attempt.id}`}
                  className="
                    shrink-0
                    text-[10px] sm:text-xs
                    bg-yellow-600 hover:bg-yellow-700
                    text-white
                    font-bold
                    px-3 sm:px-4
                    py-2 sm:py-2.5
                    rounded-lg
                    transition-colors
                  "
                >
                  Resume
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================
          COMPLETED
      ====================================================== */}
      {submitted.length === 0 ? (
        <EmptyAttempts />
      ) : (
        <section>

          {/* Section Header */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div>
              <h2 className="font-heading font-bold text-base sm:text-lg">
                Completed Attempts
              </h2>

              <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
                Your previous test performances
              </p>
            </div>

            <span className="text-xs font-semibold text-gray-400">
              {submitted.length} tests
            </span>
          </div>

          {/* =================================================
              MOBILE CARDS
          ================================================= */}
          <div className="md:hidden space-y-3">
            {submitted.map((attempt, idx) => (
              <MobileAttemptCard
                key={attempt.id}
                attempt={attempt}
                index={idx}
                total={submitted.length}
                formatTime={formatTime}
              />
            ))}
          </div>

          {/* =================================================
              DESKTOP LIST
          ================================================= */}
          <div className="hidden md:block bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">

            <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
              <h2 className="font-heading font-bold text-lg">
                Test History
              </h2>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {submitted.map((attempt, idx) => (
                <DesktopAttemptRow
                  key={attempt.id}
                  attempt={attempt}
                  index={idx}
                  total={submitted.length}
                  formatTime={formatTime}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ============================================================
   MOBILE ATTEMPT CARD
============================================================ */

function MobileAttemptCard({
  attempt,
  index,
  total,
  formatTime,
}) {
  const pct = Math.min(
    100,
    Math.round((attempt.score / attempt.test.totalMarks) * 100),
  );

  const testType = TEST_TYPES.find(
    (t) => t.value === attempt.test.testType,
  );

  const styles = getScoreStyles(pct);

  return (
    <div
      className="
        bg-white dark:bg-slate-900
        border border-gray-200 dark:border-slate-800
        rounded-2xl
        overflow-hidden
        transition-all
      "
    >
      <div className="p-4">

        {/* Top */}
        <div className="flex items-start gap-3">

          {/* Score */}
          <div
            className={`
              h-12 w-12
              rounded-full
              flex items-center justify-center
              shrink-0
              ${styles.bg}
              ${styles.text}
              font-extrabold
              text-xs
              ring-4 ring-white dark:ring-slate-900
              shadow-sm
            `}
          >
            {pct}%
          </div>

          {/* Main Info */}
          <div className="flex-1 min-w-0">

            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-sm leading-5 line-clamp-2">
                {attempt.test.title}
              </h3>

              <span className="text-[9px] text-gray-400 shrink-0 font-semibold">
                #{total - index}
              </span>
            </div>

            {/* Exam */}
            <div className="flex items-center gap-1.5 mt-1.5 min-w-0">
              <CloudinaryImage
                src={attempt.test.exam.icon}
                alt={attempt.test.exam.name}
                width={14}
                height={14}
                className="h-3.5 w-3.5 object-contain shrink-0"
              />

              <span className="text-[10px] text-gray-500 truncate">
                {attempt.test.exam.name}
              </span>

              <span className="text-gray-300 dark:text-gray-600">
                •
              </span>

              <span className="text-[10px] text-gray-500 truncate">
                {testType?.label || attempt.test.testType}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-gray-400">
              Score
            </span>

            <span className={`text-[10px] font-bold ${styles.text}`}>
              {attempt.score}/{attempt.test.totalMarks}
            </span>
          </div>

          <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${styles.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mt-4">

          <AttemptStat
            label="Correct"
            value={attempt.totalCorrect ?? "—"}
            color="text-green-600"
          />

          <AttemptStat
            label="Wrong"
            value={attempt.totalWrong ?? "—"}
            color="text-red-500"
          />

          <AttemptStat
            label="Time"
            value={formatTime(attempt.totalTimeTaken)}
            color="text-gray-700 dark:text-gray-300"
          />

        </div>

        {/* Bottom */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-slate-800">

          <div className="text-[10px] text-gray-400">
            {formatDate(attempt.submittedAt)}
          </div>

          <Link
            href={`/dashboard/tests/${attempt.test.id}/result/${attempt.id}`}
            className="
              flex items-center gap-1
              text-xs
              text-primary
              font-bold
              px-3 py-1.5
              rounded-lg
              bg-primary/10
              hover:bg-primary
              hover:text-white
              transition-colors
            "
          >
            View Result
            <span>→</span>
          </Link>

        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DESKTOP ATTEMPT ROW
============================================================ */

function DesktopAttemptRow({
  attempt,
  index,
  total,
  formatTime,
}) {
  const pct = Math.min(
    100,
    Math.round((attempt.score / attempt.test.totalMarks) * 100),
  );

  const testType = TEST_TYPES.find(
    (t) => t.value === attempt.test.testType,
  );

  const styles = getScoreStyles(pct);

  return (
    <div className="flex items-center gap-4 p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">

      {/* Index */}
      <div className="text-xs text-gray-400 font-semibold w-6 text-center shrink-0">
        #{total - index}
      </div>

      {/* Score */}
      <div
        className={`
          h-12 w-12
          rounded-full
          flex items-center justify-center
          font-extrabold
          text-xs
          shrink-0
          text-white
          ${styles.bar}
        `}
      >
        {pct}%
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">

        <p className="font-semibold text-sm truncate">
          {attempt.test.title}
        </p>

        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1 flex-wrap">

          <div className="flex items-center gap-1">
            <CloudinaryImage
              src={attempt.test.exam.icon}
              alt={attempt.test.exam.name}
              width={14}
              height={14}
              className="h-3.5 w-3.5 object-contain"
            />

            <span>{attempt.test.exam.name}</span>
          </div>

          <span>•</span>

          <span>
            {testType?.label || attempt.test.testType}
          </span>

          <span>•</span>

          <span>
            {formatDate(attempt.submittedAt)}
          </span>
        </div>

        {/* Progress */}
        <div className="mt-2 max-w-[220px]">
          <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${styles.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-5 text-xs shrink-0">

        <div className="text-center min-w-[55px]">
          <div className={`font-extrabold ${styles.text}`}>
            {attempt.score}/{attempt.test.totalMarks}
          </div>
          <div className="text-gray-500 mt-0.5">
            Score
          </div>
        </div>

        <div className="text-center min-w-[45px]">
          <div className="font-bold text-green-600">
            {attempt.totalCorrect ?? "—"}
          </div>
          <div className="text-gray-500 mt-0.5">
            Correct
          </div>
        </div>

        <div className="text-center min-w-[45px]">
          <div className="font-bold text-red-600">
            {attempt.totalWrong ?? "—"}
          </div>
          <div className="text-gray-500 mt-0.5">
            Wrong
          </div>
        </div>

        <div className="text-center min-w-[55px]">
          <div className="font-bold text-gray-600 dark:text-gray-300">
            {formatTime(attempt.totalTimeTaken)}
          </div>
          <div className="text-gray-500 mt-0.5">
            Time
          </div>
        </div>

      </div>

      {/* Result */}
      <Link
        href={`/dashboard/tests/${attempt.test.id}/result/${attempt.id}`}
        className="
          text-xs
          text-primary
          font-semibold
          hover:underline
          shrink-0
        "
      >
        Result →
      </Link>
    </div>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
  label,
  value,
  icon,
}) {
  return (
    <div
      className="
        w-full
        min-w-0
        bg-white dark:bg-slate-900
        border border-gray-200 dark:border-slate-800
        rounded-2xl
        p-2.5 sm:p-4
        text-center
      "
    >
      <div className="flex justify-center mb-1.5 sm:mb-2">
        {icon ? (
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
          />
        ) : (
          <span className="text-xl">
            📝
          </span>
        )}
      </div>

      <div className="text-lg sm:text-xl font-extrabold">
        {value}
      </div>

      <div className="text-[9px] sm:text-xs text-gray-500 mt-0.5 truncate">
        {label}
      </div>
    </div>
  );
}

/* ============================================================
   MOBILE STAT
============================================================ */

function AttemptStat({
  label,
  value,
  color,
}) {
  return (
    <div className="bg-gray-50 dark:bg-slate-800/60 rounded-xl py-2 px-2 text-center">
      <div className={`text-xs font-extrabold ${color}`}>
        {value}
      </div>

      <div className="text-[9px] text-gray-400 uppercase tracking-wide font-semibold mt-0.5">
        {label}
      </div>
    </div>
  );
}

/* ============================================================
   SCORE STYLES
============================================================ */

function getScoreStyles(pct) {
  if (pct >= 80) {
    return {
      text: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-950/30",
      bar: "bg-green-500",
    };
  }

  if (pct >= 60) {
    return {
      text: "text-yellow-600 dark:text-yellow-400",
      bg: "bg-yellow-100 dark:bg-yellow-950/30",
      bar: "bg-yellow-500",
    };
  }

  return {
    text: "text-red-600 dark:text-red-400",
    bg: "bg-red-100 dark:bg-red-950/30",
    bar: "bg-red-500",
  };
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyAttempts() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center">

      <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
        <img
          src="/staticIcons/attempts.webp"
          alt=""
          className="h-9 w-9 object-contain"
        />
      </div>

      <h2 className="font-heading text-lg sm:text-xl font-bold mb-2">
        No attempts yet
      </h2>

      <p className="text-gray-500 text-xs sm:text-sm mb-6 max-w-sm mx-auto">
        Take your first mock test and your performance history will appear here.
      </p>

      <Link
        href="/dashboard/tests"
        className="
          inline-flex
          items-center
          gap-2
          bg-primary
          hover:bg-primary-hover
          text-white
          font-semibold
          text-sm
          px-5 py-2.5
          rounded-xl
          transition-colors
        "
      >
        Browse Tests
        <span>→</span>
      </Link>
    </div>
  );
}