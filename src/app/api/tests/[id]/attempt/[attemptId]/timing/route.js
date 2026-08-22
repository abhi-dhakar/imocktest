// src/app/api/tests/[id]/attempt/[attemptId]/timing/route.js
// POST: Save question timing data (called during autosave and navigation)
// GET: Restore timing state (called on page refresh/reconnect)

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import {
  validateTimingData,
  upsertQuestionAttempts,
  getRestoredTimingState,
} from "@/lib/question-timing";

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId } = await params;
    const body = await request.json();
    const { timingData } = body;

    // Verify the attempt belongs to this user and is in progress
    const attempt = await db.testAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
        status: "IN_PROGRESS",
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Attempt not found or not in progress" },
        { status: 404 }
      );
    }

    // Validate and upsert
    const validated = validateTimingData(timingData, attemptId);
    if (validated.length > 0) {
      await upsertQuestionAttempts(attemptId, validated);
    }

    return NextResponse.json({ success: true, saved: validated.length });
  } catch (error) {
    console.error("Timing save error:", error);
    return NextResponse.json(
      { error: "Failed to save timing data" },
      { status: 500 }
    );
  }
}

export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId } = await params;

    const attempt = await db.testAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Attempt not found" },
        { status: 404 }
      );
    }

    const timingState = await getRestoredTimingState(attemptId);

    return NextResponse.json({ timingState });
  } catch (error) {
    console.error("Timing restore error:", error);
    return NextResponse.json(
      { error: "Failed to restore timing state" },
      { status: 500 }
    );
  }
}