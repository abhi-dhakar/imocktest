import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, attemptId } = await params;
    const body = await request.json();
    const { answers, markedForReview, visited, tabSwitchCount } = body;

    // Verify ownership & status
    const attempt = await db.testAttempt.findUnique({
      where: { id: attemptId },
      select: {
        userId: true,
        status: true,
        startedAt: true,
        testId: true,
        responses: true,
      },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Already submitted" }, { status: 400 });
    }

    // Fetch test + questions with correct answers
    const test = await db.test.findUnique({
      where: { id },
      include: {
        testQuestions: {
          include: {
            question: {
              select: {
                id: true,
                type: true,
                correctAnswer: true,
                positiveMarks: true,
                negativeMarks: true,
              },
            },
          },
        },
      },
    });

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // ─── Calculate Score ──────────────────────────────────────
    let score = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalSkipped = 0;

    const finalAnswers = answers || {};
    const questions = test.testQuestions.map((tq) => tq.question);

    for (const question of questions) {
      const userAnswer = finalAnswers[question.id];

      if (userAnswer === undefined || userAnswer === null) {
        totalSkipped++;
        continue;
      }

      const isCorrect = checkAnswer(
        question.type,
        userAnswer,
        question.correctAnswer,
      );

      if (isCorrect) {
        score += question.positiveMarks;
        totalCorrect++;
      } else {
        score -= question.negativeMarks;
        totalWrong++;
      }
    }

    score = Math.max(0, score); // No negative total score

    // Time taken
    const timeTaken = Math.floor(
      (Date.now() - new Date(attempt.startedAt).getTime()) / 1000,
    );

    // Final responses
    const questionOrder =
      attempt.responses?.questionOrder || questions.map((q) => q.id);

    const finalResponses = {
      questionOrder,
      answers: finalAnswers,
      markedForReview: markedForReview || [],
      visited: visited || [],
      tabSwitchCount: tabSwitchCount || 0,
    };

    // Update attempt
    const updatedAttempt = await db.testAttempt.update({
      where: { id: attemptId },
      data: {
        status: "SUBMITTED",
        submittedAt: new Date(),
        score,
        totalCorrect,
        totalWrong,
        totalSkipped,
        totalTimeTaken: timeTaken,
        responses: finalResponses,
      },
    });

    return NextResponse.json({
      success: true,
      attempt: updatedAttempt,
      score,
      totalCorrect,
      totalWrong,
      totalSkipped,
    });
  } catch (error) {
    console.error("Submit attempt error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit" },
      { status: 500 },
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Answer Checker
// ─────────────────────────────────────────────────────────────
function checkAnswer(type, userAnswer, correctAnswer) {
  if (userAnswer === null || userAnswer === undefined) return false;

  switch (type) {
    case "MCQ":
    case "ASSERTION_REASON":
    case "CASE_STUDY": {
      // correctAnswer: { answer: 0 } (index)
      const correct =
        typeof correctAnswer === "object" && !Array.isArray(correctAnswer)
          ? correctAnswer.answer
          : correctAnswer;
      return Number(userAnswer) === Number(correct);
    }

    case "MULTIPLE_CORRECT": {
      // correctAnswer: { answers: [0, 2] }
      const correctArr = Array.isArray(correctAnswer)
        ? correctAnswer
        : correctAnswer?.answers || [];
      const userArr = Array.isArray(userAnswer) ? userAnswer : [];
      if (correctArr.length !== userArr.length) return false;
      const sortedCorrect = [...correctArr].map(Number).sort();
      const sortedUser = [...userArr].map(Number).sort();
      return sortedCorrect.every((v, i) => v === sortedUser[i]);
    }

    case "INTEGER": {
      const correct =
        typeof correctAnswer === "object"
          ? correctAnswer.answer
          : correctAnswer;
      return parseInt(userAnswer) === parseInt(correct);
    }

    case "NUMERICAL": {
      const correct =
        typeof correctAnswer === "object"
          ? correctAnswer.answer
          : correctAnswer;
      const tolerance = correctAnswer?.tolerance || 0.01;
      return (
        Math.abs(parseFloat(userAnswer) - parseFloat(correct)) <= tolerance
      );
    }

    case "MATCH_THE_FOLLOWING": {
      // correctAnswer: { matches: { 0: 1, 1: 0, 2: 2 } }
      const correctMatches = correctAnswer?.matches || correctAnswer || {};
      const userMatches = userAnswer || {};
      const keys = Object.keys(correctMatches);
      return keys.every(
        (k) => String(userMatches[k]) === String(correctMatches[k]),
      );
    }

    default:
      return false;
  }
}
