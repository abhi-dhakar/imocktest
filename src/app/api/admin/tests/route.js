import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getTestScopeFields } from "@/lib/constants";

// ── Validate scope entities belong to the exam hierarchy ──
async function validateScope({ examId, subjectId, chapterId, topicId }) {
  if (subjectId) {
    const subject = await db.subject.findUnique({
      where: { id: subjectId },
      select: { examId: true },
    });
    if (!subject) return "Selected subject does not exist";
    if (subject.examId !== examId)
      return "Selected subject does not belong to the selected exam";
  }

  if (chapterId) {
    const chapter = await db.chapter.findUnique({
      where: { id: chapterId },
      select: { subjectId: true },
    });
    if (!chapter) return "Selected chapter does not exist";
    if (subjectId && chapter.subjectId !== subjectId)
      return "Selected chapter does not belong to the selected subject";
  }

  if (topicId) {
    const topic = await db.topic.findUnique({
      where: { id: topicId },
      select: { chapterId: true },
    });
    if (!topic) return "Selected topic does not exist";
    if (chapterId && topic.chapterId !== chapterId)
      return "Selected topic does not belong to the selected chapter";
  }

  return null;
}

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

    // ── Validate scope based on test type ────────────
    const testType = body.testType || "FULL_MOCK";
    const requiredScope = getTestScopeFields(testType);

    if (requiredScope.includes("subject") && !body.subjectId) {
      return NextResponse.json(
        { error: `${testType} test requires a subject` },
        { status: 400 },
      );
    }
    if (requiredScope.includes("chapter") && !body.chapterId) {
      return NextResponse.json(
        { error: `${testType} test requires a chapter` },
        { status: 400 },
      );
    }
    if (requiredScope.includes("topic") && !body.topicId) {
      return NextResponse.json(
        { error: `${testType} test requires a topic` },
        { status: 400 },
      );
    }

    // ── Validate scope hierarchy consistency ─────────
    const scopeError = await validateScope({
      examId: body.examId,
      subjectId: body.subjectId,
      chapterId: body.chapterId,
      topicId: body.topicId,
    });
    if (scopeError) {
      return NextResponse.json({ error: scopeError }, { status: 400 });
    }

    // ── Ensure unique slug ───────────────────────────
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
        // ── scope fields
        subjectId: requiredScope.includes("subject") ? body.subjectId : null,
        chapterId: requiredScope.includes("chapter") ? body.chapterId : null,
        topicId: requiredScope.includes("topic") ? body.topicId : null,
        // ──
        testType,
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
