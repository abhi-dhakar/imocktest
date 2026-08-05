import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// GET all exams
export async function GET() {
  try {
    await requireAdmin();

    const exams = await db.exam.findMany({
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ exams });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch exams" },
      { status: 500 },
    );
  }
}

// CREATE new exam
export async function POST(request) {
  try {
    await requireAdmin();

    const body = await request.json();
    const { name, slug, category, icon, description, isActive } = body;

    if (!name || !slug || !category) {
      return NextResponse.json(
        { error: "Name, slug and category are required" },
        { status: 400 },
      );
    }

    // Check duplicate
    const existing = await db.exam.findFirst({
      where: { OR: [{ name }, { slug }] },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.name === name
              ? "An exam with this name already exists"
              : "An exam with this slug already exists",
        },
        { status: 400 },
      );
    }

    const exam = await db.exam.create({
      data: {
        name,
        slug,
        category,
        icon: icon || null,
        description: description || null,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ exam });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed to create exam" },
      { status: 500 },
    );
  }
}
