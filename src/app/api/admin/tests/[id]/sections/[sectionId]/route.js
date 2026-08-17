import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// ==================== GET /api/admin/tests/[id]/sections/[sectionId] ====================
// Get a single section with full details

export async function GET(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId, sectionId } = await params;

    const section = await db.testSection.findFirst({
      where: { id: sectionId, testId },
      include: {
        subject: { select: { id: true, name: true } },
        testQuestions: {
          orderBy: { order: "asc" },
          include: {
            question: {
              select: {
                id: true,
                text: true,
                type: true,
                difficulty: true,
                positiveMarks: true,
                negativeMarks: true,
                topic: {
                  select: {
                    id: true,
                    name: true,
                    chapter: {
                      select: {
                        id: true,
                        name: true,
                        subject: { select: { id: true, name: true } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    const totalMarks = section.testQuestions.reduce(
      (sum, tq) => sum + (tq.question?.positiveMarks ?? 4),
      0,
    );

    return NextResponse.json({
      section: {
        ...section,
        questionCount: section.testQuestions.length,
        totalMarks,
      },
    });
  } catch (error) {
    console.error("GET /sections/[sectionId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch section" },
      { status: 500 },
    );
  }
}

// ==================== PATCH /api/admin/tests/[id]/sections/[sectionId] ====================
// Update a section's name, subjectId, duration, targetQuestionCount

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId, sectionId } = await params;
    const body = await request.json();

    // Verify section belongs to test
    const existing = await db.testSection.findFirst({
      where: { id: sectionId, testId },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    // Get exam for subject validation
    const test = await db.test.findUnique({
      where: { id: testId },
      select: { examId: true },
    });

    // Build update data — only update fields that were sent
    const updateData = {};

    if (body.name !== undefined) {
      const name = body.name?.trim();
      if (!name) {
        return NextResponse.json(
          { error: "Section name cannot be empty" },
          { status: 400 },
        );
      }
      updateData.name = name;
    }

    if (body.subjectId !== undefined) {
      if (body.subjectId === null) {
        updateData.subjectId = null;
      } else {
        // Validate subject belongs to exam
        const subject = await db.subject.findFirst({
          where: { id: body.subjectId, examId: test.examId },
          select: { id: true },
        });
        if (!subject) {
          return NextResponse.json(
            { error: "Subject does not belong to this exam" },
            { status: 400 },
          );
        }
        updateData.subjectId = body.subjectId;
      }
    }

    if (body.duration !== undefined) {
      if (body.duration === null) {
        updateData.duration = null;
      } else {
        const dur = Number(body.duration);
        if (isNaN(dur) || dur < 1) {
          return NextResponse.json(
            { error: "Duration must be at least 1 minute" },
            { status: 400 },
          );
        }
        updateData.duration = dur;
      }
    }

    if (body.targetQuestionCount !== undefined) {
      const count = Number(body.targetQuestionCount);
      if (isNaN(count) || count < 0) {
        return NextResponse.json(
          { error: "Target question count cannot be negative" },
          { status: 400 },
        );
      }
      updateData.targetQuestionCount = count;
    }

    const updated = await db.testSection.update({
      where: { id: sectionId },
      data: updateData,
      include: {
        subject: { select: { id: true, name: true } },
        testQuestions: {
          select: {
            question: { select: { positiveMarks: true } },
          },
        },
      },
    });

    const totalMarks = updated.testQuestions.reduce(
      (sum, tq) => sum + (tq.question?.positiveMarks ?? 4),
      0,
    );

    const { testQuestions, ...sectionData } = updated;

    return NextResponse.json({
      section: {
        ...sectionData,
        questionCount: testQuestions.length,
        totalMarks,
      },
    });
  } catch (error) {
    console.error("PATCH /sections/[sectionId] error:", error);
    return NextResponse.json(
      { error: "Failed to update section" },
      { status: 500 },
    );
  }
}

// ==================== DELETE /api/admin/tests/[id]/sections/[sectionId] ====================
// Delete a section — questions assigned to it become unassigned (sectionId → null)

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId, sectionId } = await params;

    // Verify section belongs to test
    const section = await db.testSection.findFirst({
      where: { id: sectionId, testId },
      select: { id: true, order: true, name: true },
    });

    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    // Transaction: unassign questions + delete section + reorder remaining
    await db.$transaction(async (tx) => {
      // 1. Unassign all questions from this section (schema onDelete:SetNull handles
      //    this automatically, but we do it explicitly for clarity)
      await tx.testQuestion.updateMany({
        where: { testId, sectionId },
        data: { sectionId: null },
      });

      // 2. Delete the section
      await tx.testSection.delete({
        where: { id: sectionId },
      });

      // 3. Re-sequence remaining sections to close the gap
      const remaining = await tx.testSection.findMany({
        where: { testId },
        orderBy: { order: "asc" },
        select: { id: true },
      });

      await Promise.all(
        remaining.map((s, index) =>
          tx.testSection.update({
            where: { id: s.id },
            data: { order: index + 1 },
          }),
        ),
      );
    });

    return NextResponse.json({
      success: true,
      message: `Section "${section.name}" deleted. Questions have been unassigned.`,
    });
  } catch (error) {
    console.error("DELETE /sections/[sectionId] error:", error);
    return NextResponse.json(
      { error: "Failed to delete section" },
      { status: 500 },
    );
  }
}
