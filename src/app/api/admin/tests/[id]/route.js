import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getTestScopeFields } from "@/lib/constants";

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

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    const existing = await db.test.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // ── Determine effective test type + exam for validation
    const effectiveTestType = body.testType ?? existing.testType;
    const effectiveExamId = body.examId ?? existing.examId;

    // ── Scope validation if testType or scope fields are being updated
    const isUpdatingScope =
      body.testType !== undefined ||
      body.subjectId !== undefined ||
      body.chapterId !== undefined ||
      body.topicId !== undefined ||
      body.examId !== undefined;

    if (isUpdatingScope) {
      const requiredScope = getTestScopeFields(effectiveTestType);

      const effectiveSubjectId =
        body.subjectId !== undefined ? body.subjectId : existing.subjectId;
      const effectiveChapterId =
        body.chapterId !== undefined ? body.chapterId : existing.chapterId;
      const effectiveTopicId =
        body.topicId !== undefined ? body.topicId : existing.topicId;

      if (requiredScope.includes("subject") && !effectiveSubjectId) {
        return NextResponse.json(
          { error: `${effectiveTestType} test requires a subject` },
          { status: 400 },
        );
      }
      if (requiredScope.includes("chapter") && !effectiveChapterId) {
        return NextResponse.json(
          { error: `${effectiveTestType} test requires a chapter` },
          { status: 400 },
        );
      }
      if (requiredScope.includes("topic") && !effectiveTopicId) {
        return NextResponse.json(
          { error: `${effectiveTestType} test requires a topic` },
          { status: 400 },
        );
      }

      const scopeError = await validateScope({
        examId: effectiveExamId,
        subjectId: requiredScope.includes("subject")
          ? effectiveSubjectId
          : null,
        chapterId: requiredScope.includes("chapter")
          ? effectiveChapterId
          : null,
        topicId: requiredScope.includes("topic") ? effectiveTopicId : null,
      });

      if (scopeError) {
        return NextResponse.json({ error: scopeError }, { status: 400 });
      }
    }

    // ── Build update data ────────────────────────────
    const updateData = {};
    const fields = [
      "title",
      "description",
      "instructions",
      "examId",
      "levelId",
      "subjectId",
      "chapterId",
      "topicId",
      "testType",
      "accessType",
      "duration",
      "totalMarks",
      "totalQuestions",
      "passingMarks",
      "maxAttempts",
      "language",
      "status",
      "isRandomized",
      "showResultsAfter",
    ];

    fields.forEach((f) => {
      if (body[f] !== undefined) updateData[f] = body[f];
    });

    // ── If testType is changing, clear scope fields that are no longer needed
    if (body.testType !== undefined) {
      const newScope = getTestScopeFields(body.testType);
      if (!newScope.includes("subject")) updateData.subjectId = null;
      if (!newScope.includes("chapter")) updateData.chapterId = null;
      if (!newScope.includes("topic")) updateData.topicId = null;
    }

    // ── Set publishedAt when publishing ──────────────
    if (body.status === "PUBLISHED" && existing.status !== "PUBLISHED") {
      updateData.publishedAt = new Date();
    }

    const test = await db.test.update({
      where: { id },
      data: updateData,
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

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    await db.test.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
