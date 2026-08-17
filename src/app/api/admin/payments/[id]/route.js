import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { createRefund, fetchRazorpayPayment } from "@/lib/razorpay";

// GET single payment details
export async function GET(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;

    const payment = await db.payment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            isPremium: true,
            premiumUntil: true,
          },
        },
        plan: true,
        coupon: true,
      },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // Optionally fetch latest status from Razorpay
    let razorpayData = null;
    if (payment.razorpayPaymentId) {
      try {
        razorpayData = await fetchRazorpayPayment(payment.razorpayPaymentId);
      } catch {
        // Non-critical — just show DB data
      }
    }

    return NextResponse.json({ payment, razorpayData });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch payment" },
      { status: 500 },
    );
  }
}

// POST — issue refund
export async function POST(request, { params }) {
  try {
    await requireAdmin();

    const { id } = await params;
    const body = await request.json();
    const { action } = body;

    if (action !== "refund") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const payment = await db.payment.findUnique({
      where: { id },
      include: { user: true, plan: true },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    if (payment.status !== "PAID") {
      return NextResponse.json(
        { error: "Can only refund paid payments" },
        { status: 400 },
      );
    }

    if (!payment.razorpayPaymentId) {
      return NextResponse.json(
        { error: "No Razorpay payment ID found" },
        { status: 400 },
      );
    }

    // Issue refund via Razorpay
    const refund = await createRefund(payment.razorpayPaymentId, null, {
      reason: "Admin initiated refund",
    });

    // Update payment
    await db.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "REFUNDED",
          refundId: refund.id,
          refundAmount: refund.amount,
          refundedAt: new Date(),
        },
      });

      // Revoke premium if this was their latest paid payment
      const latestPaid = await tx.payment.findFirst({
        where: {
          userId: payment.userId,
          status: "PAID",
          id: { not: payment.id },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!latestPaid) {
        // No other paid payments — revoke premium
        await tx.user.update({
          where: { id: payment.userId },
          data: {
            isPremium: false,
            premiumUntil: null,
          },
        });
      }
    });

    return NextResponse.json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount,
      },
    });
  } catch (error) {
    console.error("Refund error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process refund" },
      { status: 500 },
    );
  }
}
