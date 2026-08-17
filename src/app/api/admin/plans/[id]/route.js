import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// UPDATE plan
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    const body = await request.json();

    // Check plan exists
    const existing = await db.plan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    // If slug is being changed, check uniqueness
    if (body.slug && body.slug !== existing.slug) {
      const slugCheck = await db.plan.findUnique({
        where: { slug: body.slug },
      });
      if (slugCheck) {
        return NextResponse.json(
          { error: "A plan with this slug already exists" },
          { status: 400 },
        );
      }
    }

    const plan = await db.plan.update({
      where: { id },
      data: {
        name: body.name ?? existing.name,
        slug: body.slug ?? existing.slug,
        description: body.description ?? existing.description,
        price: body.price ?? existing.price,
        originalPrice: body.originalPrice ?? existing.originalPrice,
        durationDays: body.durationDays ?? existing.durationDays,
        isActive: body.isActive ?? existing.isActive,
        isPopular: body.isPopular ?? existing.isPopular,
        features: body.features ?? existing.features,
        order: body.order ?? existing.order,
      },
    });

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Error updating plan:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update plan" },
      { status: 500 },
    );
  }
}

// DELETE plan (soft delete recommended? We'll hard-delete if no payments)
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;

    const plan = await db.plan.findUnique({
      where: { id },
      include: { _count: { select: { payments: true } } },
    });

    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    if (plan._count.payments > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete plan that has payments. Consider deactivating it instead.",
        },
        { status: 400 },
      );
    }

    await db.plan.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting plan:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete plan" },
      { status: 500 },
    );
  }
}
