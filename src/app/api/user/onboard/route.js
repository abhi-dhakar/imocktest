import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { targetExamId, skip } = body;

    if (skip) {
      await db.user.update({
        where: { id: user.id },
        data: { hasOnboarded: true },
      });
      return NextResponse.json({ success: true });
    }

    if (!targetExamId) {
      return NextResponse.json(
        { error: "Exam ID is required" },
        { status: 400 },
      );
    }

    // Verify exam exists
    const exam = await db.exam.findUnique({ where: { id: targetExamId } });
    if (!exam) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }

    // Update user
    await db.user.update({
      where: { id: user.id },
      data: {
        targetExamId,
        hasOnboarded: true,
      },
    });

    return NextResponse.json({ success: true, exam });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding" },
      { status: 500 },
    );
  }
}
