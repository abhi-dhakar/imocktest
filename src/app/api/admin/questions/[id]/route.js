import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    const existing = await db.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const question = await db.question.update({
      where: { id },
      data: {
        ...(body.text !== undefined && { text: body.text.trim() }),
        ...(body.images !== undefined && { images: body.images }), // ← ADD THIS
        ...(body.options !== undefined && { options: body.options }),
        ...(body.correctAnswer !== undefined && {
          correctAnswer: body.correctAnswer,
        }),
        ...(body.explanation !== undefined && {
          explanation: body.explanation?.trim() || null,
        }),
        ...(body.difficulty !== undefined && { difficulty: body.difficulty }),
        ...(body.positiveMarks !== undefined && {
          positiveMarks: body.positiveMarks,
        }),
        ...(body.negativeMarks !== undefined && {
          negativeMarks: body.negativeMarks,
        }),
        ...(body.timeEstimate !== undefined && {
          timeEstimate: body.timeEstimate,
        }),
        ...(body.tags !== undefined && { tags: body.tags }),
        ...(body.topicId !== undefined && { topicId: body.topicId }),
      },
    });

    return NextResponse.json({ question });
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

    await db.question.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
