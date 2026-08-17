import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// GET single coupon
export async function GET(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;

    const coupon = await db.coupon.findUnique({
      where: { id },
      include: {
        _count: { select: { payments: true } },
      },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    return NextResponse.json({ coupon });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch coupon" },
      { status: 500 },
    );
  }
}

// UPDATE coupon
export async function PATCH(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    const body = await request.json();

    const existing = await db.coupon.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    // If code is changing, check uniqueness
    if (body.code && body.code.toUpperCase() !== existing.code) {
      const codeCheck = await db.coupon.findUnique({
        where: { code: body.code.toUpperCase() },
      });
      if (codeCheck) {
        return NextResponse.json(
          { error: "A coupon with this code already exists" },
          { status: 400 },
        );
      }
    }

    // Validate discount
    if (body.discountType === "PERCENTAGE" && body.discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100" },
        { status: 400 },
      );
    }

    const coupon = await db.coupon.update({
      where: { id },
      data: {
        code: body.code ? body.code.toUpperCase() : existing.code,
        description:
          body.description !== undefined
            ? body.description
            : existing.description,
        discountType: body.discountType ?? existing.discountType,
        discountValue: body.discountValue ?? existing.discountValue,
        maxDiscount:
          body.maxDiscount !== undefined
            ? body.maxDiscount
            : existing.maxDiscount,
        minAmount:
          body.minAmount !== undefined ? body.minAmount : existing.minAmount,
        usageLimit:
          body.usageLimit !== undefined ? body.usageLimit : existing.usageLimit,
        perUserLimit: body.perUserLimit ?? existing.perUserLimit,
        validFrom: body.validFrom
          ? new Date(body.validFrom)
          : existing.validFrom,
        validUntil:
          body.validUntil !== undefined
            ? body.validUntil
              ? new Date(body.validUntil)
              : null
            : existing.validUntil,
        isActive: body.isActive ?? existing.isActive,
        applicablePlans: body.applicablePlans ?? existing.applicablePlans,
      },
    });

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Error updating coupon:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update coupon" },
      { status: 500 },
    );
  }
}

// DELETE coupon
export async function DELETE(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;

    const coupon = await db.coupon.findUnique({
      where: { id },
      include: { _count: { select: { payments: true } } },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    if (coupon._count.payments > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete coupon that has been used. Deactivate it instead.",
        },
        { status: 400 },
      );
    }

    await db.coupon.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete coupon" },
      { status: 500 },
    );
  }
}
