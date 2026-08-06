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
    const { answers, markedForReview, visited } = body;

    // Verify ownership
    const attempt = await db.testAttempt.findUnique({
      where: { id: attemptId },
      select: { userId: true, status: true, testId: true },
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

    // Update responses
    const currentResponses = await db.testAttempt.findUnique({
      where: { id: attemptId },
      select: { responses: true },
    });

    const updatedResponses = {
      ...(currentResponses?.responses || {}),
      answers: answers || {},
      markedForReview: markedForReview || [],
      visited: visited || [],
    };

    await db.testAttempt.update({
      where: { id: attemptId },
      data: { responses: updatedResponses },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save attempt error:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
