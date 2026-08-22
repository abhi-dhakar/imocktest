import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  validateTimingData,
  upsertQuestionAttempts,
} from "@/lib/question-timing";
import { recalculateStatistics } from "@/lib/benchmark";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, attemptId } = await params;
    const body = await request.json();
    const {
      answers,
      markedForReview,
      visited,
      tabSwitchCount,
      timingData,
      activeTime,
    } = body;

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

    // Save any outstanding question timing and visit data first
    if (timingData && Array.isArray(timingData)) {
      const validated = validateTimingData(timingData, attemptId);
      if (validated.length > 0) {
        await upsertQuestionAttempts(attemptId, validated);
      }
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
    const qaUpdates = [];

    for (const question of questions) {
      const userAnswer = finalAnswers[question.id];
      const isAttempted = userAnswer !== undefined && userAnswer !== null;

      let isCorrect = null;
      if (isAttempted) {
        isCorrect = checkAnswer(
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
      } else {
        totalSkipped++;
      }

      // Synchronize correctness evaluations with relational tracking table
      const order = test.testQuestions.find(
        (tq) => tq.questionId === question.id,
      )?.order || 0;

      const isMarked = markedForReview?.includes(question.id);
      let qaStatus = "UNATTEMPTED";
      if (isAttempted) {
        qaStatus = isMarked ? "MARKED_ANSWERED" : "ATTEMPTED";
      } else {
        qaStatus = isMarked ? "MARKED" : "UNATTEMPTED";
      }

      qaUpdates.push(
        db.questionAttempt.upsert({
          where: {
            attemptId_questionId: {
              attemptId,
              questionId: question.id,
            },
          },
          update: {
            isCorrect,
            status: qaStatus,
          },
          create: {
            attemptId,
            questionId: question.id,
            questionOrder: order,
            isCorrect,
            status: qaStatus,
          },
        }),
      );
    }

    // Execute updates to QuestionAttempt records in bulk
    if (qaUpdates.length > 0) {
      const CHUNK_SIZE = 50;
      for (let i = 0; i < qaUpdates.length; i += CHUNK_SIZE) {
        await db.$transaction(qaUpdates.slice(i, i + CHUNK_SIZE));
      }
    }

    score = Math.max(0, score); // No negative total score

    // Time taken
    const timeTaken = Math.floor(
      (Date.now() - new Date(attempt.startedAt).getTime()) / 1000,
    );

    // Final responses JSON (backward compatibility)
    const questionOrder =
      attempt.responses?.questionOrder || questions.map((q) => q.id);

    const finalResponses = {
      questionOrder,
      answers: finalAnswers,
      markedForReview: markedForReview || [],
      visited: visited || [],
      tabSwitchCount: tabSwitchCount || 0,
    };

    // Update test attempt with relational analytics data included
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
        activeTime: activeTime ? Math.round(activeTime) : null,
        attemptedCount: totalCorrect + totalWrong,
        unansweredCount: totalSkipped,
      },
    });

    // Trigger async stats update to recalculate peer benchmarks (median, avg, etc.)
    const questionIds = questions.map((q) => q.id);
    if (questionIds.length > 0) {
      recalculateStatistics(questionIds).catch((err) => {
        console.error("Background statistics calculation failed:", err);
      });
    }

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
// Answer Checker (Unchanged)
// ─────────────────────────────────────────────────────────────
function checkAnswer(type, userAnswer, correctAnswer) {
  if (userAnswer === null || userAnswer === undefined) return false;

  switch (type) {
    case "MCQ":
    case "ASSERTION_REASON":
    case "CASE_STUDY": {
      const correct =
        typeof correctAnswer === "object" && !Array.isArray(correctAnswer)
          ? correctAnswer.answer
          : correctAnswer;
      return Number(userAnswer) === Number(correct);
    }

    case "MULTIPLE_CORRECT": {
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