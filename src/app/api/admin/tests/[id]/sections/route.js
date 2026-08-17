import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// ==================== GET /api/admin/tests/[id]/sections ====================
// Returns all sections for a test with question counts and marks

export async function GET(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId } = await params;

    // Verify test exists
    const test = await db.test.findUnique({
      where: { id: testId },
      select: {
        id: true,
        testType: true,
        allowSectionSwitching: true,
        totalQuestions: true,
        totalMarks: true,
        duration: true,
      },
    });

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // Fetch sections with question counts
    const sections = await db.testSection.findMany({
      where: { testId },
      orderBy: { order: "asc" },
      include: {
        subject: {
          select: { id: true, name: true },
        },
        testQuestions: {
          select: {
            id: true,
            question: {
              select: {
                positiveMarks: true,
                negativeMarks: true,
              },
            },
          },
        },
      },
    });

    // Compute stats per section
    const sectionsWithStats = sections.map((section) => {
      const questionCount = section.testQuestions.length;
      const totalMarks = section.testQuestions.reduce(
        (sum, tq) => sum + (tq.question?.positiveMarks ?? 4),
        0,
      );

      // Remove raw testQuestions array from response, return computed stats
      const { testQuestions, ...sectionData } = section;
      return {
        ...sectionData,
        questionCount,
        totalMarks,
      };
    });

    // Count unassigned questions
    const unassignedCount = await db.testQuestion.count({
      where: {
        testId,
        sectionId: null,
      },
    });

    return NextResponse.json({
      sections: sectionsWithStats,
      meta: {
        testType: test.testType,
        allowSectionSwitching: test.allowSectionSwitching,
        totalQuestions: test.totalQuestions,
        totalMarks: test.totalMarks,
        duration: test.duration,
        unassignedCount,
      },
    });
  } catch (error) {
    console.error("GET /sections error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sections" },
      { status: 500 },
    );
  }
}

// ==================== POST /api/admin/tests/[id]/sections ====================
// Create a new section for a test

export async function POST(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId } = await params;
    const body = await request.json();

    // Verify test exists
    const test = await db.test.findUnique({
      where: { id: testId },
      select: { id: true, testType: true, examId: true },
    });

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // Validate required fields
    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json(
        { error: "Section name is required" },
        { status: 400 },
      );
    }

    // Validate subjectId belongs to this exam if provided
    if (body.subjectId) {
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
    }

    // Validate duration
    if (body.duration !== undefined && body.duration !== null) {
      const dur = Number(body.duration);
      if (isNaN(dur) || dur < 1) {
        return NextResponse.json(
          { error: "Duration must be at least 1 minute" },
          { status: 400 },
        );
      }
    }

    // Get the next order value
    const lastSection = await db.testSection.findFirst({
      where: { testId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const nextOrder = (lastSection?.order ?? 0) + 1;

    // Create the section
    const section = await db.testSection.create({
      data: {
        testId,
        name,
        subjectId: body.subjectId || null,
        order: nextOrder,
        targetQuestionCount: Number(body.targetQuestionCount) || 0,
        duration: body.duration ? Number(body.duration) : null,
      },
      include: {
        subject: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(
      { section: { ...section, questionCount: 0, totalMarks: 0 } },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /sections error:", error);
    return NextResponse.json(
      { error: "Failed to create section" },
      { status: 500 },
    );
  }
}

// ==================== PATCH /api/admin/tests/[id]/sections ====================
// Bulk reorder sections — body: { order: [{ id, order }, ...] }

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (
      !session?.user ||
      !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: testId } = await params;
    const body = await request.json();

    // Verify test exists
    const test = await db.test.findUnique({
      where: { id: testId },
      select: { id: true },
    });
    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // Handle allowSectionSwitching toggle update
    if (typeof body.allowSectionSwitching === "boolean") {
      await db.test.update({
        where: { id: testId },
        data: { allowSectionSwitching: body.allowSectionSwitching },
      });
      return NextResponse.json({ success: true });
    }

    // Handle reorder
    if (!Array.isArray(body.order) || body.order.length === 0) {
      return NextResponse.json(
        { error: "order array is required" },
        { status: 400 },
      );
    }

    // Validate all section IDs belong to this test
    const sectionIds = body.order.map((o) => o.id);
    const existingSections = await db.testSection.findMany({
      where: { testId, id: { in: sectionIds } },
      select: { id: true },
    });

    if (existingSections.length !== sectionIds.length) {
      return NextResponse.json(
        { error: "One or more section IDs are invalid" },
        { status: 400 },
      );
    }

    // Run reorder as a transaction
    await db.$transaction(
      body.order.map(({ id, order }) =>
        db.testSection.update({
          where: { id },
          data: { order: Number(order) },
        }),
      ),
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /sections error:", error);
    return NextResponse.json(
      { error: "Failed to reorder sections" },
      { status: 500 },
    );
  }
}
