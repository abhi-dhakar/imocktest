import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getBenchmarks } from "@/lib/benchmark";
import { getRestoredTimingState } from "@/lib/question-timing";
import ExamClient from "./ExamClient";

export default async function AttemptPage({ params }) {
  const { id, attemptId } = await params;
  const user = await getCurrentUser();

  // Fetch attempt
  const attempt = await db.testAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) notFound();

  // Security: must be owner
  if (attempt.userId !== user.id) {
    redirect("/dashboard/tests");
  }

  // Already submitted
  if (attempt.status !== "IN_PROGRESS") {
    redirect(`/dashboard/tests/${id}/result/${attemptId}`);
  }

  // Fetch test — ✅ NOW INCLUDES SECTIONS + allowSectionSwitching
  const test = await db.test.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      duration: true,
      totalMarks: true,
      totalQuestions: true,
      isRandomized: true,
      showResultsAfter: true,
      testType: true,
      allowSectionSwitching: true,
      sections: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          name: true,
          order: true,
          duration: true,
          targetQuestionCount: true,
          subject: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!test) notFound();

  // Fetch questions in order — ✅ NOW INCLUDES sectionId ON THE TestQuestion
  const responses = attempt.responses || {};
  const questionOrder = responses.questionOrder || [];

  const testQuestions = await db.testQuestion.findMany({
    where: { testId: id },
    select: {
      id: true,
      order: true,
      sectionId: true,
      question: {
        select: {
          id: true,
          text: true,
          images: true,
          type: true,
          options: true,
          difficulty: true,
          positiveMarks: true,
          negativeMarks: true,
          timeEstimate: true,
          // NOT including correctAnswer or explanation
        },
      },
    },
    orderBy: { order: "asc" },
  });

  // ✅ MERGE sectionId onto each question so ExamClient can group them
  let questions = testQuestions.map((tq) => ({
    ...tq.question,
    sectionId: tq.sectionId,
  }));

  // Sort questions by randomized order if exists
  if (questionOrder.length > 0) {
    const orderMap = {};
    questionOrder.forEach((qId, idx) => {
      orderMap[qId] = idx;
    });
    questions = questions.sort(
      (a, b) => (orderMap[a.id] ?? 999) - (orderMap[b.id] ?? 999),
    );
  }

  // Calculate time remaining
  const startedAt = new Date(attempt.startedAt).getTime();
  const durationMs = test.duration * 60 * 1000;
  const elapsed = Date.now() - startedAt;
  const timeRemainingSeconds = Math.max(
    0,
    Math.floor((durationMs - elapsed) / 1000),
  );

  // Auto-submit if time is up
  if (timeRemainingSeconds === 0) {
    redirect(`/dashboard/tests/${id}/result/${attemptId}`);
  }

  // ── NEW: Fetch peer benchmarks and restored timing state ──
  const allQuestionIds = questions.map((q) => q.id);
  const [benchmarks, restoredTiming] = await Promise.all([
    getBenchmarks(allQuestionIds),
    getRestoredTimingState(attemptId),
  ]);

  return (
    <ExamClient
      test={test}
      attempt={attempt}
      user={{
        name: user.name,
        image: user.image,
        rollNo: user.rollNo || user.id.slice(-9).toUpperCase(),
      }}
      questions={questions}
      timeRemainingSeconds={timeRemainingSeconds}
      savedResponses={responses}
      benchmarks={benchmarks}
      restoredTiming={restoredTiming}
    />
  );
}