import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// GET all plans
export async function GET() {
  try {
    await requireAdmin();

    const plans = await db.plan.findMany({
      orderBy: [{ order: "asc" }, { price: "asc" }],
    });

    return NextResponse.json({ plans });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch plans" },
      { status: 500 },
    );
  }
}

// CREATE new plan
export async function POST(request) {
  try {
    await requireAdmin();

    const body = await request.json();
    const {
      name,
      slug,
      description,
      price,
      originalPrice,
      durationDays,
      isActive,
      isPopular,
      features,
      order,
    } = body;

    // Validation
    if (!name || !slug || !price || !durationDays) {
      return NextResponse.json(
        { error: "Name, slug, price and durationDays are required" },
        { status: 400 },
      );
    }

    if (typeof price !== "number" || price < 0) {
      return NextResponse.json(
        { error: "Price must be a positive number (in paise)" },
        { status: 400 },
      );
    }

    // Check duplicate slug
    const existing = await db.plan.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A plan with this slug already exists" },
        { status: 400 },
      );
    }

    const plan = await db.plan.create({
      data: {
        name,
        slug,
        description: description || null,
        price,
        originalPrice: originalPrice || null,
        durationDays,
        isActive: isActive ?? true,
        isPopular: isPopular ?? false,
        features: features || [],
        order: order || 0,
      },
    });

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Error creating plan:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create plan" },
      { status: 500 },
    );
  }
}
