import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, hasActivePremium } from "@/lib/session";
import { getBenchmarks } from "@/lib/benchmark";
import { getRestoredTimingState } from "@/lib/question-timing";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.isBanned) {
      return NextResponse.json(
        { error: "Your account has been banned" },
        { status: 403 },
      );
    }

    const { id } = await params;

    // Get test with questions
    const test = await db.test.findUnique({
      where: { id },
      include: {
        testQuestions: {
          orderBy: { order: "asc" },
          select: { questionId: true, order: true },
        },
      },
    });

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    if (test.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "Test is not available" },
        { status: 403 },
      );
    }

    if (test.testQuestions.length === 0) {
      return NextResponse.json(
        { error: "This test has no questions yet" },
        { status: 400 },
      );
    }

    // ── Premium access check ───────────────────────────────────────────────
    // Admins bypass premium checks
    const isAdminUser = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

    if (
      test.accessType === "PREMIUM" &&
      !isAdminUser &&
      !hasActivePremium(user)
    ) {
      return NextResponse.json(
        {
          error: "This is a premium test. Please upgrade to access it.",
          code: "PREMIUM_REQUIRED",
        },
        { status: 403 },
      );
    }

    const allQuestionIds = test.testQuestions.map((tq) => tq.questionId);

    // Check for existing in-progress attempt (Resume attempt flow)
    const existingAttempt = await db.testAttempt.findFirst({
      where: {
        userId: user.id,
        testId: test.id,
        status: "IN_PROGRESS",
      },
    });

    if (existingAttempt) {
      // Preload peer benchmarks and restore previous timing/visit state
      const [benchmarks, restoredTiming] = await Promise.all([
        getBenchmarks(allQuestionIds),
        getRestoredTimingState(existingAttempt.id),
      ]);

      return NextResponse.json({
        attempt: existingAttempt,
        benchmarks,
        restoredTiming,
      });
    }

    // Check max attempts
    if (test.maxAttempts > 0) {
      const attemptCount = await db.testAttempt.count({
        where: {
          userId: user.id,
          testId: test.id,
          status: "SUBMITTED",
        },
      });

      if (attemptCount >= test.maxAttempts) {
        return NextResponse.json(
          { error: "Maximum attempts reached" },
          { status: 403 },
        );
      }
    }

    // Get question order (randomize if enabled)
    let questionOrder = test.testQuestions.map((tq) => tq.questionId);
    if (test.isRandomized) {
      questionOrder = questionOrder.sort(() => Math.random() - 0.5);
    }

    // Create new attempt
    const attempt = await db.testAttempt.create({
      data: {
        userId: user.id,
        testId: test.id,
        status: "IN_PROGRESS",
        responses: {
          questionOrder,
          answers: {},
          markedForReview: [],
          visited: [],
        },
      },
    });

    // Fetch peer benchmarks for fresh attempt
    const benchmarks = await getBenchmarks(allQuestionIds);

    return NextResponse.json({
      attempt,
      benchmarks,
      restoredTiming: {},
    });
  } catch (error) {
    console.error("Start test error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to start test" },
      { status: 500 },
    );
  }
}