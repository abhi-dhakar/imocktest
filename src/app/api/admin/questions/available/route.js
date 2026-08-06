import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const examId = searchParams.get("examId");
    const search = searchParams.get("search");

    const questions = await db.question.findMany({
      where: {
        isActive: true,
        ...(examId && {
          topic: { chapter: { subject: { examId } } },
        }),
        ...(search && {
          text: { contains: search, mode: "insensitive" },
        }),
      },
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        topic: {
          include: {
            chapter: { include: { subject: true } },
          },
        },
      },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Available questions error:", error);
    return NextResponse.json(
      { error: error.message || "Failed", questions: [] },
      { status: 500 },
    );
  }
}
