import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import ResultClient from "@/components/tests/ResultClient";

export default async function ResultPage({ params }) {
  const { id, attemptId } = await params;
  const user = await getCurrentUser();

  // Fetch attempt
  const attempt = await db.testAttempt.findUnique({
    where: { id: attemptId },
    include: {
      test: {
        select: {
          id: true,
          title: true,
          duration: true,
          totalMarks: true,
          isRandomized: true,
        },
      },
    },
  });

  if (!attempt) notFound();
  if (attempt.userId !== user.id) redirect("/dashboard/tests");
  if (attempt.status !== "SUBMITTED") {
    redirect(`/dashboard/tests/${id}/attempt/${attemptId}`);
  }

  // Get questions for breakdown (optional detailed view)
  const testQuestions = await db.testQuestion.findMany({
    where: { testId: id },
    include: { question: { select: { text: true, type: true } } },
    orderBy: { order: "asc" },
  });

  // Get previous attempts for comparison
  const previousAttempts = await db.testAttempt.findMany({
    where: {
      userId: user.id,
      testId: id,
      status: "SUBMITTED",
      id: { not: attemptId },
    },
    orderBy: { submittedAt: "desc" },
    take: 3,
  });

  // Calculate percent
  const percent = (attempt.score / attempt.test.totalMarks) * 100;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        href="/dashboard/tests"
        className="text-sm text-primary hover:underline inline-flex items-center gap-1"
      >
        ← Back to Tests
      </Link>

      <ResultClient
        attempt={attempt}
        test={attempt.test}
        testQuestions={testQuestions}
        previousAttempts={previousAttempts}
        percent={percent}
        user={user}
      />
    </div>
  );
}
