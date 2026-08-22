import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const VALID_TYPES = [
  "TAB_SWITCH",
  "VISIBILITY_HIDDEN",
  "FULLSCREEN_EXIT",
  "WINDOW_BLUR",
];

export async function POST(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId } = await params;
    const { type, metadata } = await request.json();

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Invalid violation type" },
        { status: 400 }
      );
    }

    const attempt = await db.testAttempt.findFirst({
      where: {
        id: attemptId,
        userId: user.id,
        status: "IN_PROGRESS",
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Active attempt not found" },
        { status: 404 }
      );
    }

    await db.testViolation.create({
      data: {
        attemptId,
        type,
        count: 1,
        metadata: metadata || null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Violation log error:", error);
    return NextResponse.json(
      { error: "Failed to log violation" },
      { status: 500 }
    );
  }
}