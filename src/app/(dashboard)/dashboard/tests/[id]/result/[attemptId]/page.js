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
          allowSectionSwitching: true, // ✅ NEW
          sections: {
            // ✅ NEW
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
      },
    },
  });

  if (!attempt) notFound();
  if (attempt.userId !== user.id) redirect("/dashboard/tests");
  if (attempt.status !== "SUBMITTED") {
    redirect(`/dashboard/tests/${id}/attempt/${attemptId}`);
  }

  // Get questions with sectionId for breakdown
 const testQuestions = await db.testQuestion.findMany({
   where: { testId: id },
   orderBy: { order: "asc" },
   select: {
     id: true,
     order: true,
     sectionId: true,
     question: {
       select: {
         id: true,
         text: true,
         type: true,
         difficulty: true,
         positiveMarks: true,
         negativeMarks: true,
         correctAnswer: true,
       },
     },
   },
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

  // ── Compute per-section stats ────────────────────────
  const sections = attempt.test.sections || [];
  const responses = attempt.responses || {};
  const answers = responses.answers || {};

  /**
   * For each section, compute:
   *   correct, wrong, skipped, marks, totalMarks, totalQuestions
   *
   * We evaluate answers against correctAnswer using the same
   * logic as the submit API — compare JSON stringified values.
   */
  function isCorrect(question, userAnswer) {
    if (userAnswer === undefined || userAnswer === null) return false;
    const correct = question.correctAnswer;

    // MCQ / ASSERTION_REASON / CASE_STUDY: string comparison
    if (
      question.type === "MCQ" ||
      question.type === "ASSERTION_REASON" ||
      question.type === "CASE_STUDY"
    ) {
      return String(userAnswer) === String(correct);
    }

    // INTEGER / NUMERICAL: numeric comparison
    if (question.type === "INTEGER" || question.type === "NUMERICAL") {
      return parseFloat(userAnswer) === parseFloat(correct);
    }

    // MULTIPLE_CORRECT: arrays must match (order-independent)
    if (question.type === "MULTIPLE_CORRECT") {
      const userArr = Array.isArray(userAnswer)
        ? [...userAnswer].sort()
        : [userAnswer].sort();
      const correctArr = Array.isArray(correct)
        ? [...correct].sort()
        : [correct].sort();
      return JSON.stringify(userArr) === JSON.stringify(correctArr);
    }

    // MATCH_THE_FOLLOWING: object comparison
    if (question.type === "MATCH_THE_FOLLOWING") {
      return JSON.stringify(userAnswer) === JSON.stringify(correct);
    }

    return String(userAnswer) === String(correct);
  }

  const sectionStats = sections.map((section) => {
    // Questions belonging to this section
    const sectionTQs = testQuestions.filter(
      (tq) => tq.sectionId === section.id,
    );

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let earnedMarks = 0;
    let maxMarks = 0;

    for (const tq of sectionTQs) {
      const q = tq.question;
      const userAnswer = answers[q.id];
      maxMarks += q.positiveMarks;

      if (userAnswer === undefined || userAnswer === null) {
        skipped++;
      } else if (isCorrect(q, userAnswer)) {
        correct++;
        earnedMarks += q.positiveMarks;
      } else {
        wrong++;
        earnedMarks -= q.negativeMarks;
      }
    }

    const accuracy =
      correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

    return {
      section,
      totalQuestions: sectionTQs.length,
      correct,
      wrong,
      skipped,
      earnedMarks: Math.max(0, earnedMarks), // floor at 0
      maxMarks,
      accuracy,
    };
  });

  // Also compute stats for unassigned questions (sectionId = null)
  const unassignedTQs = testQuestions.filter((tq) => !tq.sectionId);
  let unassignedStats = null;

  if (unassignedTQs.length > 0 && sections.length > 0) {
    let correct = 0,
      wrong = 0,
      skipped = 0,
      earnedMarks = 0,
      maxMarks = 0;
    for (const tq of unassignedTQs) {
      const q = tq.question;
      const userAnswer = answers[q.id];
      maxMarks += q.positiveMarks;
      if (userAnswer === undefined || userAnswer === null) skipped++;
      else if (isCorrect(q, userAnswer)) {
        correct++;
        earnedMarks += q.positiveMarks;
      } else {
        wrong++;
        earnedMarks -= q.negativeMarks;
      }
    }
    unassignedStats = {
      totalQuestions: unassignedTQs.length,
      correct,
      wrong,
      skipped,
      earnedMarks: Math.max(0, earnedMarks),
      maxMarks,
      accuracy:
        correct + wrong > 0
          ? Math.round((correct / (correct + wrong)) * 100)
          : 0,
    };
  }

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
        sections={sections} // ✅ NEW
        sectionStats={sectionStats} // ✅ NEW
        unassignedStats={unassignedStats} // ✅ NEW
      />
    </div>
  );
}
