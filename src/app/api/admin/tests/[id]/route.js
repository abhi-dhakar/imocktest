import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    const existing = await db.test.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updateData = {};
    const fields = [
      "title",
      "description",
      "instructions",
      "examId",
      "levelId",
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

    // Set publishedAt when publishing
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
