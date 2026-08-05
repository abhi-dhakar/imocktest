import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// GET single exam
export async function GET(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const exam = await db.exam.findUnique({
      where: { id },
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    return NextResponse.json({ exam });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch exam" },
      { status: 500 },
    );
  }
}

// UPDATE exam
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    // Check if exam exists
    const existing = await db.exam.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    // Check duplicate (excluding current exam)
    if (body.name || body.slug) {
      const duplicate = await db.exam.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                body.name ? { name: body.name } : {},
                body.slug ? { slug: body.slug } : {},
              ].filter((o) => Object.keys(o).length > 0),
            },
          ],
        },
      });

      if (duplicate) {
        return NextResponse.json(
          {
            error:
              duplicate.name === body.name
                ? "An exam with this name already exists"
                : "An exam with this slug already exists",
          },
          { status: 400 },
        );
      }
    }

    const updated = await db.exam.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.icon !== undefined && { icon: body.icon || null }),
        ...(body.description !== undefined && {
          description: body.description || null,
        }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
      },
    });

    return NextResponse.json({ exam: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed to update exam" },
      { status: 500 },
    );
  }
}

// DELETE exam
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const exam = await db.exam.findUnique({ where: { id } });
    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    await db.exam.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed to delete exam" },
      { status: 500 },
    );
  }
}
