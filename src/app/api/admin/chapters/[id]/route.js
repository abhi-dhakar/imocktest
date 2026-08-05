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

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { name } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const existing = await db.chapter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const slug = slugify(name);

    const duplicate = await db.chapter.findFirst({
      where: {
        subjectId: existing.subjectId,
        id: { not: id },
        OR: [{ name: name.trim() }, { slug }],
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: "A chapter with this name already exists in this subject" },
        { status: 400 },
      );
    }

    const chapter = await db.chapter.update({
      where: { id },
      data: { name: name.trim(), slug },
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

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    await db.chapter.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
