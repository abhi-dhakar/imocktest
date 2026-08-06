import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const levels = await db.level.findMany({
      where: { examId: id, isActive: true },
      orderBy: { number: "asc" },
    });

    return NextResponse.json({ levels });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    const existing = await db.level.findFirst({
      where: { examId: id, number: body.number },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Level ${body.number} already exists for this exam` },
        { status: 400 },
      );
    }

    const level = await db.level.create({
      data: {
        examId: id,
        number: body.number,
        name: body.name,
        badge: body.badge || null,
        isPremium: body.isPremium || false,
        minScoreToUnlock: body.minScoreToUnlock || 60,
      },
    });

    return NextResponse.json({ level });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
