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

// UPDATE subject
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { name } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    const existing = await db.subject.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const slug = slugify(name);

    // Check duplicate
    const duplicate = await db.subject.findFirst({
      where: {
        examId: existing.examId,
        id: { not: id },
        OR: [{ name: name.trim() }, { slug }],
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: "A subject with this name already exists in this exam" },
        { status: 400 },
      );
    }

    const subject = await db.subject.update({
      where: { id },
      data: { name: name.trim(), slug },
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

// DELETE subject
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    await db.subject.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
