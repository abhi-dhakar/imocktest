import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { sendPaymentReceiptEmail } from "@/lib/email";

export async function POST(request) {
  try {
    const user = await requireUser();
    const userId = user.id;

    const body = await request.json();
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentDbId,
    } = body;

    // ── Validate input ─────────────────────────────────────────────────────
    if (
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature ||
      !paymentDbId
    ) {
      return NextResponse.json(
        { error: "Missing payment verification data" },
        { status: 400 },
      );
    }

    // ── Find payment record ────────────────────────────────────────────────
    const payment = await db.payment.findUnique({
      where: { id: paymentDbId },
      include: { plan: true },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment record not found" },
        { status: 404 },
      );
    }

    if (payment.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (payment.status === "PAID") {
      // Already verified — idempotent
      return NextResponse.json({
        success: true,
        message: "Payment already verified",
        payment: { id: payment.id, status: payment.status },
      });
    }

    if (payment.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json({ error: "Order ID mismatch" }, { status: 400 });
    }

    // ── Verify signature ───────────────────────────────────────────────────
    let isValid = false;
    try {
      isValid = verifyPaymentSignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });
    } catch (err) {
      console.error("Signature verification error:", err);
      return NextResponse.json(
        { error: "Signature verification failed" },
        { status: 400 },
      );
    }

    if (!isValid) {
      await db.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          failureReason: "Signature verification failed",
        },
      });

      return NextResponse.json(
        { error: "Payment signature verification failed" },
        { status: 400 },
      );
    }

    // ── Activate premium ───────────────────────────────────────────────────
    const durationDays = payment.plan?.durationDays || 30;
    const now = new Date();

    const currentPremiumUntil = user.premiumUntil
      ? new Date(user.premiumUntil)
      : null;
    const baseDate =
      currentPremiumUntil && currentPremiumUntil > now
        ? currentPremiumUntil
        : now;

    const newPremiumUntil = new Date(baseDate);
    newPremiumUntil.setDate(newPremiumUntil.getDate() + durationDays);

    // ── Transaction: update payment + user + coupon ────────────────────────
    await db.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          razorpayPaymentId,
          razorpaySignature,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          isPremium: true,
          premiumUntil: newPremiumUntil,
        },
      });

      if (payment.couponId) {
        await tx.coupon.update({
          where: { id: payment.couponId },
          data: { usedCount: { increment: 1 } },
        });
      }
    });

    // ── Send receipt email ─────────────────────────────────────────────────
    const emailSent = await sendPaymentReceiptEmail({
      to: user.email,
      name: user.name,
      planName: payment.plan?.name || "Premium",
      durationDays: payment.plan?.durationDays || durationDays,
      amount: payment.amount,
      originalAmount: payment.originalAmount,
      discountAmount: payment.discountAmount,
      couponCode: payment.metadata?.couponCode || null,
      razorpayPaymentId,
      razorpayOrderId: payment.razorpayOrderId,
      premiumUntil: newPremiumUntil,
    });

    if (emailSent) {
      await db.payment.update({
        where: { id: payment.id },
        data: { emailSent: true },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      payment: { id: payment.id, status: "PAID" },
      premium: {
        isPremium: true,
        premiumUntil: newPremiumUntil.toISOString(),
      },
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: error.message || "Payment verification failed" },
      { status: 500 },
    );
  }
}
