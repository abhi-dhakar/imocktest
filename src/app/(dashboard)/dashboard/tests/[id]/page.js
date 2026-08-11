import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";
import { TEST_TYPES } from "@/lib/constants";
import TestInstructionsClient from "@/components/tests/TestInstructionsClient";
import CloudinaryImage from "@/components/CloudinaryImage";

export default async function TestInstructionsPage({ params }) {
  const { id } = await params;
  const user = await getCurrentUserWithExam();

  const test = await db.test.findUnique({
    where: { id },
    include: {
      exam: true,
      level: true,
      _count: { select: { testQuestions: true, testAttempts: true } },
    },
  });

  if (!test) notFound();

  if (test.status !== "PUBLISHED") {
    redirect("/dashboard/tests");
  }

  // Check premium access
  if (test.accessType === "PREMIUM" && !user.isPremium) {
    redirect("/pricing");
  }

  // Check if there's an in-progress attempt
  const inProgressAttempt = await db.testAttempt.findFirst({
    where: {
      userId: user.id,
      testId: test.id,
      status: "IN_PROGRESS",
    },
  });

  // Get user's previous attempts
  const previousAttempts = await db.testAttempt.findMany({
    where: {
      userId: user.id,
      testId: test.id,
      status: "SUBMITTED",
    },
    orderBy: { submittedAt: "desc" },
    take: 5,
  });

  // Check max attempts
  const canAttempt =
    test.maxAttempts === 0 || previousAttempts.length < test.maxAttempts;

  const testType = TEST_TYPES.find((t) => t.value === test.testType);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Link */}
      <Link
        href="/dashboard/tests"
        className="text-sm text-primary hover:underline inline-flex items-center gap-1"
      >
        ← Back to Tests
      </Link>

      {/* Header Card */}
      <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <CloudinaryImage
                  src={test.exam.icon}
                  type="exam"
                  width={14}
                  height={14}
                  alt={test.exam.name}
                  fallbackClassName="text-xs"
                />
                {test.exam.name}
              </span>

              {test.level && (
                <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <CloudinaryImage
                    src={test.level.badge}
                    type="exam"
                    width={14}
                    height={14}
                    alt={test.level.name}
                    fallbackClassName="text-xs"
                  />
                  Level {test.level.number}
                </span>
              )}

              <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <img
                  src={testType?.icon}
                  alt={testType?.label}
                  className="h-4 w-4"
                />
                {testType?.label}
              </span>
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
              {test.title}
            </h1>

            {test.description && (
              <p className="text-blue-100 mt-2">{test.description}</p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xs text-blue-100">Duration</div>
            <div className="text-xl font-extrabold mt-1">
              {test.duration} min
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xs text-blue-100">Questions</div>
            <div className="text-xl font-extrabold mt-1">
              {test._count.testQuestions}
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xs text-blue-100">Total Marks</div>
            <div className="text-xl font-extrabold mt-1">{test.totalMarks}</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 text-center">
            <div className="text-xs text-blue-100">Language</div>
            <div className="text-xl font-extrabold mt-1">{test.language}</div>
          </div>
        </div>
      </div>

      {/* In-progress warning */}
      {inProgressAttempt && (
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-2xl p-4 flex items-center gap-4">
          <div className="text-3xl">⚠️</div>
          <div className="flex-1">
            <div className="font-bold text-yellow-900 dark:text-yellow-200">
              You have an ongoing attempt
            </div>
            <div className="text-sm text-yellow-800 dark:text-yellow-300 mt-1">
              Started{" "}
              {new Date(inProgressAttempt.startedAt).toLocaleString("en-IN")}
            </div>
          </div>
          <Link
            href={`/dashboard/tests/${test.id}/attempt/${inProgressAttempt.id}`}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold px-4 py-2 rounded-lg text-sm"
          >
            Resume →
          </Link>
        </div>
      )}

      {/* Instructions */}
      {test.instructions && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="font-bold text-lg mb-3">📋 Instructions</h2>
          <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
            {test.instructions}
          </div>
        </div>
      )}

      {/* Important Info */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-bold text-lg mb-4">⚡ Important Information</h2>
        <ul className="space-y-3 text-sm">
          <li className="flex items-start gap-3">
            <span className="text-primary mt-0.5">⏱</span>
            <div>
              <div className="font-semibold">Timer starts immediately</div>
              <div className="text-gray-500">
                Once you start, the timer will run continuously for{" "}
                {test.duration} minutes
              </div>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary mt-0.5">🎯</span>
            <div>
              <div className="font-semibold">
                Each question has different marks
              </div>
              <div className="text-gray-500">
                Wrong answers have negative marking
              </div>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary mt-0.5">📝</span>
            <div>
              <div className="font-semibold">Mark for review</div>
              <div className="text-gray-500">
                You can mark questions to review later
              </div>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary mt-0.5">💾</span>
            <div>
              <div className="font-semibold">Auto-save enabled</div>
              <div className="text-gray-500">
                Your answers are saved automatically every few seconds
              </div>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary mt-0.5">🖥</span>
            <div>
              <div className="font-semibold">Do not switch tabs</div>
              <div className="text-gray-500">
                Tab switches are logged and may affect your score
              </div>
            </div>
          </li>
          {test.maxAttempts > 0 && (
            <li className="flex items-start gap-3">
              <span className="text-primary mt-0.5">🔒</span>
              <div>
                <div className="font-semibold">Limited attempts</div>
                <div className="text-gray-500">
                  You can attempt this test {test.maxAttempts} time
                  {test.maxAttempts > 1 ? "s" : ""}. You have{" "}
                  {test.maxAttempts - previousAttempts.length} remaining.
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>

      {/* Previous Attempts */}
      {previousAttempts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="font-bold text-lg mb-4">📊 Your Previous Attempts</h2>
          <div className="space-y-2">
            {previousAttempts.map((attempt, idx) => {
              const percent = Math.round(
                (attempt.score / test.totalMarks) * 100,
              );
              return (
                <Link
                  key={attempt.id}
                  href={`/dashboard/tests/${test.id}/result/${attempt.id}`}
                  className="flex items-center gap-4 p-3 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-primary transition-colors"
                >
                  <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center font-bold text-sm">
                    #{previousAttempts.length - idx}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">
                      Score: {attempt.score}/{test.totalMarks} ({percent}%)
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(attempt.submittedAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <span className="text-xs text-primary font-semibold">
                    View Result →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Start Button */}
      <TestInstructionsClient
        test={test}
        canAttempt={canAttempt}
        hasInProgress={!!inProgressAttempt}
      />
    </div>
  );
}
