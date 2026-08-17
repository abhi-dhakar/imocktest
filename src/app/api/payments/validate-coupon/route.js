import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await requireUser();
    const userId = user.id;

    const body = await request.json();
    const { code, planId, planSlug, amount } = body;

    if (!code) {
      return NextResponse.json(
        { error: "Coupon code is required" },
        { status: 400 },
      );
    }

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // ── Find coupon ────────────────────────────────────────────────────────
    const coupon = await db.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid coupon code" },
        { status: 400 },
      );
    }

    // ── Active check ───────────────────────────────────────────────────────
    if (!coupon.isActive) {
      return NextResponse.json(
        { error: "This coupon is no longer active" },
        { status: 400 },
      );
    }

    // ── Date validity ──────────────────────────────────────────────────────
    const now = new Date();

    if (new Date(coupon.validFrom) > now) {
      return NextResponse.json(
        { error: "This coupon is not valid yet" },
        { status: 400 },
      );
    }

    if (coupon.validUntil && new Date(coupon.validUntil) < now) {
      return NextResponse.json(
        { error: "This coupon has expired" },
        { status: 400 },
      );
    }

    // ── Total usage limit ──────────────────────────────────────────────────
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json(
        { error: "This coupon has reached its usage limit" },
        { status: 400 },
      );
    }

    // ── Per-user limit ─────────────────────────────────────────────────────
    if (coupon.perUserLimit > 0) {
      const userUsageCount = await db.payment.count({
        where: {
          userId,
          couponId: coupon.id,
          status: "PAID",
        },
      });

      if (userUsageCount >= coupon.perUserLimit) {
        return NextResponse.json(
          {
            error:
              coupon.perUserLimit === 1
                ? "You have already used this coupon"
                : `You can only use this coupon ${coupon.perUserLimit} times`,
          },
          { status: 400 },
        );
      }
    }

    // ── Plan restriction ───────────────────────────────────────────────────
    if (coupon.applicablePlans && coupon.applicablePlans.length > 0) {
      const applies =
        (planSlug && coupon.applicablePlans.includes(planSlug)) ||
        (planId && coupon.applicablePlans.includes(planId));

      if (!applies) {
        return NextResponse.json(
          { error: "This coupon is not valid for the selected plan" },
          { status: 400 },
        );
      }
    }

    // ── Min amount check ───────────────────────────────────────────────────
    if (coupon.minAmount && amount < coupon.minAmount) {
      return NextResponse.json(
        {
          error: `Minimum order amount for this coupon is ₹${coupon.minAmount / 100}`,
        },
        { status: 400 },
      );
    }

    // ── Calculate discount ─────────────────────────────────────────────────
    let discountAmount = 0;

    if (coupon.discountType === "PERCENTAGE") {
      discountAmount = Math.round((amount * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else if (coupon.discountType === "FLAT") {
      discountAmount = coupon.discountValue;
    }

    discountAmount = Math.min(discountAmount, amount);
    const finalAmount = amount - discountAmount;

    return NextResponse.json({
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount,
        description: coupon.description,
      },
      discountAmount,
      finalAmount,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to validate coupon" },
      { status: 500 },
    );
  }
}
