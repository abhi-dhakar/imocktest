import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function POST(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { questionIds } = await request.json();

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return NextResponse.json(
        { error: "Question IDs required" },
        { status: 400 },
      );
    }

    // Get current max order
    const lastQ = await db.testQuestion.findFirst({
      where: { testId: id },
      orderBy: { order: "desc" },
    });
    let nextOrder = (lastQ?.order || 0) + 1;

    const testQuestions = await Promise.all(
      questionIds.map((qid) =>
        db.testQuestion.create({
          data: {
            testId: id,
            questionId: qid,
            order: nextOrder++,
          },
        }),
      ),
    );

    return NextResponse.json({ testQuestions });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
