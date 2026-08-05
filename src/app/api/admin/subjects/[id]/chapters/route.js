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

// GET chapters of a subject
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const chapters = await db.chapter.findMany({
      where: { subjectId: id },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { topics: true },
        },
      },
    });

    return NextResponse.json({ chapters });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}

// CREATE chapter
export async function POST(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { name } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const slug = slugify(name);

    const existing = await db.chapter.findFirst({
      where: { subjectId: id, OR: [{ name: name.trim() }, { slug }] },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A chapter with this name already exists in this subject" },
        { status: 400 },
      );
    }

    const chapter = await db.chapter.create({
      data: {
        name: name.trim(),
        slug,
        subjectId: id,
      },
      include: {
        _count: { select: { topics: true } },
      },
    });

    return NextResponse.json({ chapter });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
