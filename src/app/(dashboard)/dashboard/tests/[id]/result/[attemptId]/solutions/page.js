import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import SolutionsClient from "@/components/tests/SolutionsClient";

export default async function SolutionsPage({ params }) {
  const { id, attemptId } = await params;
  const user = await getCurrentUser();

  // Fetch attempt
  const attempt = await db.testAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) notFound();
  if (attempt.userId !== user.id) redirect("/dashboard/tests");
  if (attempt.status !== "SUBMITTED") {
    redirect(`/dashboard/tests/${id}/attempt/${attemptId}`);
  }

  // Fetch test with sections
  const test = await db.test.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      totalMarks: true,
      totalQuestions: true,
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

  // Fetch questions in order — WITH correctAnswer + explanation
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
          correctAnswer: true,   // ✅ Now included
          explanation: true,     // ✅ Now included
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
    orderBy: { order: "asc" },
  });

  // Merge sectionId onto each question
  let questions = testQuestions.map((tq) => ({
    ...tq.question,
    sectionId: tq.sectionId,
  }));

  // Restore original question order (in case test was randomized)
  if (questionOrder.length > 0) {
    const orderMap = {};
    questionOrder.forEach((qId, idx) => {
      orderMap[qId] = idx;
    });
    questions = questions.sort(
      (a, b) => (orderMap[a.id] ?? 999) - (orderMap[b.id] ?? 999),
    );
  }

  // Fetch question-level timing data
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

  // Fetch peer benchmarks
  const questionIds = questions.map((q) => q.id);
  const benchmarks = await db.questionStatistics.findMany({
    where: { questionId: { in: questionIds } },
    select: {
      questionId: true,
      medianTime: true,
      averageTime: true,
      attemptCount: true,
      correctAnswerRate: true,
    },
  });

  const benchmarkMap = {};
  for (const b of benchmarks) {
    benchmarkMap[b.questionId] = {
      medianTime: b.medianTime != null ? Math.round(b.medianTime) : null,
      averageTime: b.averageTime != null ? Math.round(b.averageTime) : null,
      attemptCount: b.attemptCount,
      correctAnswerRate: b.correctAnswerRate
        ? Math.round(b.correctAnswerRate * 100)
        : null,
    };
  }


  return (
    <SolutionsClient
      test={test}
      attempt={attempt}
      user={{
        name: user.name,
        image: user.image,
        rollNo: user.rollNo || "Not Assigned",
      }}
      questions={questions}
      savedResponses={responses}
      questionAttemptMap={questionAttemptMap}
      benchmarks={benchmarkMap}
    />
  );
}