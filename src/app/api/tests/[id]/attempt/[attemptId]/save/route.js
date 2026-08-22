import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  validateTimingData,
  upsertQuestionAttempts,
} from "@/lib/question-timing";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, attemptId } = await params;
    const body = await request.json();
    const { answers, markedForReview, visited, timingData, activeTime } = body;

    // Verify ownership and fetch current responses in a single query
    const attempt = await db.testAttempt.findUnique({
      where: { id: attemptId },
      select: {
        userId: true,
        status: true,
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
      return NextResponse.json(
        { error: "Attempt already submitted" },
        { status: 400 },
      );
    }

    // Update responses JSON (backward compatibility)
    const updatedResponses = {
      ...(attempt.responses || {}),
      answers: answers ?? attempt.responses?.answers ?? {},
      markedForReview: markedForReview ?? attempt.responses?.markedForReview ?? [],
      visited: visited ?? attempt.responses?.visited ?? [],
    };

    const updateData = {
      responses: updatedResponses,
    };

    if (typeof activeTime === "number" && activeTime >= 0) {
      updateData.activeTime = Math.round(activeTime);
    }

    await db.testAttempt.update({
      where: { id: attemptId },
      data: updateData,
    });

    // Upsert structured question timing & visit statistics if provided
    if (timingData && Array.isArray(timingData)) {
      const validated = validateTimingData(timingData, attemptId);
      if (validated.length > 0) {
        await upsertQuestionAttempts(attemptId, validated);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save attempt error:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}