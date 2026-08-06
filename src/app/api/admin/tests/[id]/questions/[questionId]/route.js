import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id, questionId } = await params;

    await db.testQuestion.deleteMany({
      where: { testId: id, questionId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
