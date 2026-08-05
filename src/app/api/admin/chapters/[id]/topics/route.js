import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const topics = await db.topic.findMany({
      where: { chapterId: id },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });

    return NextResponse.json({ topics });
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
    const { name } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const slug = slugify(name);

    const existing = await db.topic.findFirst({
      where: { chapterId: id, OR: [{ name: name.trim() }, { slug }] },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A topic with this name already exists in this chapter" },
        { status: 400 },
      );
    }

    const topic = await db.topic.create({
      data: {
        name: name.trim(),
        slug,
        chapterId: id,
      },
      include: {
        _count: { select: { questions: true } },
      },
    });

    return NextResponse.json({ topic });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
