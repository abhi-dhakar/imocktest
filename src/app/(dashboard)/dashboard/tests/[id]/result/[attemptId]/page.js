import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import ResultClient from "@/components/tests/ResultClient";
import {
  calculateRankAndPercentile,
  getScoreDistribution,
  getTopperStats,
} from "@/lib/rank-calculator";

export default async function ResultPage({ params }) {
  const { id, attemptId } = await params;
  const user = await getCurrentUser();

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
      },
    },
  });

  if (!attempt) notFound();
  if (attempt.userId !== user.id) redirect("/dashboard/tests");
  if (attempt.status !== "SUBMITTED") {
    redirect(`/dashboard/tests/${id}/attempt/${attemptId}`);
  }

  // Get questions with FULL details including explanations & options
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
          images: true,
          type: true,
          options: true,
          correctAnswer: true,
          explanation: true,
          difficulty: true,
          positiveMarks: true,
          negativeMarks: true,
          topic: {
            select: {
              name: true,
              chapter: {
                select: {
                  name: true,
                  subject: { select: { name: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  // Previous attempts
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

  // Question-level timing for solutions viewer
  const questionAttempts = await db.questionAttempt.findMany({
    where: { attemptId },
    select: {
      questionId: true,
      totalTimeSpent: true,
      visitCount: true,
      answerChanges: true,
      selectedOption: true,
      isCorrect: true,
      markedForReview: true,
      status: true,
    },
  });

  const questionAttemptMap = {};
  for (const qa of questionAttempts) {
    questionAttemptMap[qa.questionId] = qa;
  }

  // ── Rank / Percentile / Distribution ──
  const [rankData, distribution, topperStats] = await Promise.all([
    calculateRankAndPercentile(attemptId, id),
    getScoreDistribution(id, attempt.test.totalMarks),
    getTopperStats(id, attempt.test.totalMarks),
  ]);

  // ── Section stats ──
  const sections = attempt.test.sections || [];
  const responses = attempt.responses || {};
  const answers = responses.answers || {};

  function isCorrect(question, userAnswer) {
    if (userAnswer === undefined || userAnswer === null) return false;
    const correct = question.correctAnswer;

    if (
      question.type === "MCQ" ||
      question.type === "ASSERTION_REASON" ||
      question.type === "CASE_STUDY"
    ) {
      return String(userAnswer) === String(correct);
    }
    if (question.type === "INTEGER" || question.type === "NUMERICAL") {
      return parseFloat(userAnswer) === parseFloat(correct);
    }
    if (question.type === "MULTIPLE_CORRECT") {
      const userArr = Array.isArray(userAnswer)
        ? [...userAnswer].sort()
        : [userAnswer].sort();
      const correctArr = Array.isArray(correct)
        ? [...correct].sort()
        : [correct].sort();
      return JSON.stringify(userArr) === JSON.stringify(correctArr);
    }
    if (question.type === "MATCH_THE_FOLLOWING") {
      return JSON.stringify(userAnswer) === JSON.stringify(correct);
    }
    return String(userAnswer) === String(correct);
  }

  const sectionStats = sections.map((section) => {
    const sectionTQs = testQuestions.filter(
      (tq) => tq.sectionId === section.id,
    );
    let correct = 0, wrong = 0, skipped = 0, earnedMarks = 0, maxMarks = 0;

    for (const tq of sectionTQs) {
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

    const accuracy =
      correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

    return {
      section,
      totalQuestions: sectionTQs.length,
      correct, wrong, skipped,
      earnedMarks: Math.max(0, earnedMarks),
      maxMarks,
      accuracy,
    };
  });

  const unassignedTQs = testQuestions.filter((tq) => !tq.sectionId);
  let unassignedStats = null;
  if (unassignedTQs.length > 0 && sections.length > 0) {
    let correct = 0, wrong = 0, skipped = 0, earnedMarks = 0, maxMarks = 0;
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
      correct, wrong, skipped,
      earnedMarks: Math.max(0, earnedMarks),
      maxMarks,
      accuracy:
        correct + wrong > 0
          ? Math.round((correct / (correct + wrong)) * 100)
          : 0,
    };
  }

  const percent = (attempt.score / attempt.test.totalMarks) * 100;

  // Persist rank/percentile back to DB if not yet stored
  if (rankData.rank && (!attempt.rank || !attempt.percentile)) {
    await db.testAttempt.update({
      where: { id: attemptId },
      data: {
        rank: rankData.rank,
        percentile: rankData.percentile,
      },
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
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
        questionAttemptMap={questionAttemptMap}
        previousAttempts={previousAttempts}
        percent={percent}
        user={user}
        sections={sections}
        sectionStats={sectionStats}
        unassignedStats={unassignedStats}
        rankData={rankData}
        distribution={distribution}
        topperStats={topperStats}
      />
    </div>
  );
}