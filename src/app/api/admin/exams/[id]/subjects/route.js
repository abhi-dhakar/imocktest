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

// GET subjects of an exam
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const subjects = await db.subject.findMany({
      where: { examId: id },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { chapters: true },
        },
      },
    });

    return NextResponse.json({ subjects });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}

// CREATE subject
export async function POST(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { name } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const slug = slugify(name);

    // Check duplicate
    const existing = await db.subject.findFirst({
      where: { examId: id, OR: [{ name }, { slug }] },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A subject with this name already exists in this exam" },
        { status: 400 },
      );
    }

    const subject = await db.subject.create({
      data: {
        name: name.trim(),
        slug,
        examId: id,
      },
      include: {
        _count: { select: { chapters: true } },
      },
    });

    return NextResponse.json({ subject });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
