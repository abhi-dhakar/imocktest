import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json();

    if (!body.title?.trim() || !body.examId) {
      return NextResponse.json(
        { error: "Title and exam are required" },
        { status: 400 },
      );
    }

    // Ensure unique slug
    let slug = body.slug;
    const existing = await db.test.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const test = await db.test.create({
      data: {
        title: body.title.trim(),
        slug,
        description: body.description?.trim() || null,
        instructions: body.instructions?.trim() || null,
        examId: body.examId,
        levelId: body.levelId || null,
        testType: body.testType || "FULL_MOCK",
        accessType: body.accessType || "FREE",
        duration: body.duration || 60,
        totalMarks: body.totalMarks || 100,
        totalQuestions: body.totalQuestions || 25,
        passingMarks: body.passingMarks || null,
        maxAttempts: body.maxAttempts || 0,
        language: body.language || "English",
        isRandomized: body.isRandomized || false,
        showResultsAfter: body.showResultsAfter !== false,
      },
    });

    return NextResponse.json({ test });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
