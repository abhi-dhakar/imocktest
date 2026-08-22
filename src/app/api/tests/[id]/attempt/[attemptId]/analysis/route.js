import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { generateTimeAnalysis } from "@/lib/benchmark";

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
        status: { in: ["SUBMITTED", "TIMED_OUT"] },
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Completed attempt not found" },
        { status: 404 }
      );
    }

    const analysis = await generateTimeAnalysis(attemptId);

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to generate analysis" },
      { status: 500 }
    );
  }
}