import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { DEFAULT_LEVELS } from "@/lib/constants";

export async function POST(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const created = [];
    for (const level of DEFAULT_LEVELS) {
      const existing = await db.level.findFirst({
        where: { examId: id, number: level.number },
      });
      if (!existing) {
        const newLevel = await db.level.create({
          data: {
            examId: id,
            ...level,
            minScoreToUnlock: 60,
          },
        });
        created.push(newLevel);
      }
    }

    return NextResponse.json({ created });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
