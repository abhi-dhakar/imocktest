import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

// GET all coupons
export async function GET(request) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("activeOnly") === "true";

    const coupons = await db.coupon.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { payments: true } },
      },
    });

    return NextResponse.json({ coupons });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch coupons" },
      { status: 500 },
    );
  }
}

// CREATE coupon
export async function POST(request) {
  try {
    await requireAdmin();

    const body = await request.json();
    const {
      code,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minAmount,
      usageLimit,
      perUserLimit,
      validFrom,
      validUntil,
      isActive,
      applicablePlans,
    } = body;

    // Validation
    if (!code || !discountType || !discountValue) {
      return NextResponse.json(
        { error: "Code, discountType and discountValue are required" },
        { status: 400 },
      );
    }

    if (!["PERCENTAGE", "FLAT"].includes(discountType)) {
      return NextResponse.json(
        { error: "discountType must be PERCENTAGE or FLAT" },
        { status: 400 },
      );
    }

    if (discountType === "PERCENTAGE" && discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100" },
        { status: 400 },
      );
    }

    if (discountValue <= 0) {
      return NextResponse.json(
        { error: "Discount value must be greater than 0" },
        { status: 400 },
      );
    }

    // Check duplicate code
    const existing = await db.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A coupon with this code already exists" },
        { status: 400 },
      );
    }

    const coupon = await db.coupon.create({
      data: {
        code: code.toUpperCase(),
        description: description || null,
        discountType,
        discountValue,
        maxDiscount: maxDiscount || null,
        minAmount: minAmount || null,
        usageLimit: usageLimit || null,
        perUserLimit: perUserLimit ?? 1,
        validFrom: validFrom ? new Date(validFrom) : new Date(),
        validUntil: validUntil ? new Date(validUntil) : null,
        isActive: isActive ?? true,
        applicablePlans: applicablePlans || [],
      },
    });

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Error creating coupon:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create coupon" },
      { status: 500 },
    );
  }
}
