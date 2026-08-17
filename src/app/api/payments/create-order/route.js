import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { createRazorpayOrder } from "@/lib/razorpay";

export async function POST(request) {
  try {
    const user = await requireUser();
    const userId = user.id;

    const body = await request.json();
    const { planId, couponId } = body;

    // ── Validate plan ──────────────────────────────────────────────────────
    if (!planId) {
      return NextResponse.json({ error: "Plan is required" }, { status: 400 });
    }

    const plan = await db.plan.findUnique({ where: { id: planId } });

    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    if (!plan.isActive) {
      return NextResponse.json(
        { error: "This plan is no longer available" },
        { status: 400 },
      );
    }

    // ── Resolve coupon ─────────────────────────────────────────────────────
    let coupon = null;
    let discountAmount = 0;

    if (couponId) {
      coupon = await db.coupon.findUnique({ where: { id: couponId } });

      if (!coupon || !coupon.isActive) {
        return NextResponse.json(
          { error: "Coupon is no longer valid" },
          { status: 400 },
        );
      }

      // Re-validate all rules server-side — never trust client
      const now = new Date();

      if (new Date(coupon.validFrom) > now) {
        return NextResponse.json(
          { error: "Coupon is not yet valid" },
          { status: 400 },
        );
      }

      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return NextResponse.json(
          { error: "Coupon has expired" },
          { status: 400 },
        );
      }

      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return NextResponse.json(
          { error: "Coupon usage limit reached" },
          { status: 400 },
        );
      }

      if (coupon.perUserLimit > 0) {
        const userUsageCount = await db.payment.count({
          where: { userId, couponId: coupon.id, status: "PAID" },
        });
        if (userUsageCount >= coupon.perUserLimit) {
          return NextResponse.json(
            { error: "You have already used this coupon" },
            { status: 400 },
          );
        }
      }

      if (coupon.applicablePlans?.length > 0) {
        if (!coupon.applicablePlans.includes(plan.slug)) {
          return NextResponse.json(
            { error: "Coupon is not valid for this plan" },
            { status: 400 },
          );
        }
      }

      if (coupon.minAmount && plan.price < coupon.minAmount) {
        return NextResponse.json(
          {
            error: `Minimum order amount is ₹${coupon.minAmount / 100}`,
          },
          { status: 400 },
        );
      }

      // Calculate discount
      if (coupon.discountType === "PERCENTAGE") {
        discountAmount = Math.round((plan.price * coupon.discountValue) / 100);
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else if (coupon.discountType === "FLAT") {
        discountAmount = coupon.discountValue;
      }

      discountAmount = Math.min(discountAmount, plan.price);
    }

    const finalAmount = Math.max(0, plan.price - discountAmount);

    // ── Create Payment record first (need DB id for Razorpay receipt) ──────
    const tempPayment = await db.payment.create({
      data: {
        userId,
        planId: plan.id,
        couponId: coupon?.id || null,
        razorpayOrderId: `temp_${Date.now()}_${userId}`,
        amount: finalAmount,
        originalAmount: plan.price,
        discountAmount,
        currency: "INR",
        status: "CREATED",
        metadata: {
          planSlug: plan.slug,
          planName: plan.name,
          durationDays: plan.durationDays,
          couponCode: coupon?.code || null,
        },
      },
    });

    // ── Create Razorpay order ──────────────────────────────────────────────
    let razorpayOrder;
    try {
      razorpayOrder = await createRazorpayOrder({
        amount: finalAmount,
        receipt: tempPayment.id,
        notes: {
          paymentId: tempPayment.id,
          userId,
          planSlug: plan.slug,
          couponCode: coupon?.code || "",
        },
      });
    } catch (razorpayError) {
      // Cleanup on Razorpay failure
      await db.payment.delete({ where: { id: tempPayment.id } });
      console.error("Razorpay order creation failed:", razorpayError);
      return NextResponse.json(
        { error: "Failed to create payment order. Please try again." },
        { status: 500 },
      );
    }

    // ── Update payment with real Razorpay order ID ─────────────────────────
    const payment = await db.payment.update({
      where: { id: tempPayment.id },
      data: { razorpayOrderId: razorpayOrder.id },
    });

    return NextResponse.json({
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      payment: {
        id: payment.id,
      },
      breakdown: {
        originalAmount: plan.price,
        discountAmount,
        finalAmount,
        couponCode: coupon?.code || null,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 },
    );
  }
}
