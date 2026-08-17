import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// PATCH /api/admin/tests/[id]/questions/[questionId]/section
// Body: { sectionId: string | null }
//
// IMPORTANT: [questionId] here is actually the TestQuestion.id
// (that's what the badge component passes), not Question.id

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId, questionId: testQuestionId } = await params;
    const body = await request.json();

    // Find the TestQuestion row by its own id (not the underlying Question id)
    const testQuestion = await db.testQuestion.findFirst({
      where: { id: testQuestionId, testId },
      select: { id: true },
    });

    if (!testQuestion) {
      return NextResponse.json(
        { error: "Question not found in this test" },
        { status: 404 },
      );
    }

    // Validate sectionId belongs to this test (if provided)
    if (body.sectionId) {
      const section = await db.testSection.findFirst({
        where: { id: body.sectionId, testId },
        select: { id: true },
      });
      if (!section) {
        return NextResponse.json(
          { error: "Section does not belong to this test" },
          { status: 400 },
        );
      }
    }

    // Update the sectionId
    const updated = await db.testQuestion.update({
      where: { id: testQuestion.id },
      data: { sectionId: body.sectionId || null },
      include: {
        section: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      sectionId: updated.sectionId,
      section: updated.section,
    });
  } catch (error) {
    console.error("PATCH /questions/[questionId]/section error:", error);
    return NextResponse.json(
      { error: "Failed to assign section" },
      { status: 500 },
    );
  }
}
