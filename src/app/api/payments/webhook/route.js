import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { sendPaymentReceiptEmail } from "@/lib/email";

export async function POST(request) {
  try {
    // ── Read raw body + signature ──────────────────────────────────────────
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      console.warn("Webhook: missing signature header");
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    // ── Verify webhook signature ───────────────────────────────────────────
    let isValid = false;
    try {
      isValid = verifyWebhookSignature({ body: rawBody, signature });
    } catch (err) {
      console.error("Webhook signature error:", err);
      return NextResponse.json(
        { error: "Signature verification failed" },
        { status: 400 },
      );
    }

    if (!isValid) {
      console.warn("Webhook: invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    // ── Parse event ────────────────────────────────────────────────────────
    const event = JSON.parse(rawBody);
    const eventType = event.event;

    console.log(`Webhook: received ${eventType}`);

    // ── Handle events ──────────────────────────────────────────────────────
    switch (eventType) {
      case "payment.captured":
        await handlePaymentCaptured(event.payload.payment.entity);
        break;

      case "payment.failed":
        await handlePaymentFailed(event.payload.payment.entity);
        break;

      case "refund.created":
        await handleRefundCreated(event.payload.refund.entity);
        break;

      default:
        console.log(`Webhook: unhandled event ${eventType}`);
    }

    // Always return 200 to Razorpay
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    // Still return 200 to prevent Razorpay retries on our bugs
    return NextResponse.json({ status: "error", message: error.message });
  }
}

// ── payment.captured ───────────────────────────────────────────────────────

async function handlePaymentCaptured(razorpayPayment) {
  const orderId = razorpayPayment.order_id;
  const paymentId = razorpayPayment.id;

  console.log(
    `Webhook: payment.captured — order: ${orderId}, payment: ${paymentId}`,
  );

  // Find our payment record by Razorpay order ID
  const payment = await db.payment.findUnique({
    where: { razorpayOrderId: orderId },
    include: { plan: true, user: true },
  });

  if (!payment) {
    console.warn(`Webhook: no payment found for order ${orderId}`);
    return;
  }

  // Already processed — idempotent
  if (payment.status === "PAID") {
    console.log(`Webhook: payment ${payment.id} already PAID, skipping`);
    return;
  }

  // ── Activate premium ───────────────────────────────────────────────────
  const durationDays = payment.plan?.durationDays || 30;
  const now = new Date();

  const currentPremiumUntil = payment.user?.premiumUntil
    ? new Date(payment.user.premiumUntil)
    : null;
  const baseDate =
    currentPremiumUntil && currentPremiumUntil > now
      ? currentPremiumUntil
      : now;

  const newPremiumUntil = new Date(baseDate);
  newPremiumUntil.setDate(newPremiumUntil.getDate() + durationDays);

  // ── Transaction ────────────────────────────────────────────────────────
  await db.$transaction(async (tx) => {
    // 1. Update payment
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        razorpayPaymentId: paymentId,
      },
    });

    // 2. Update user premium
    await tx.user.update({
      where: { id: payment.userId },
      data: {
        isPremium: true,
        premiumUntil: newPremiumUntil,
      },
    });

    // 3. Increment coupon usage
    if (payment.couponId) {
      await tx.coupon.update({
        where: { id: payment.couponId },
        data: { usedCount: { increment: 1 } },
      });
    }
  });

  console.log(
    `Webhook: payment ${payment.id} → PAID, user ${payment.userId} premium until ${newPremiumUntil.toISOString()}`,
  );

  // ── Send receipt email (only if verify route hasn't already sent it) ───
  // Re-fetch to get latest emailSent flag set by verify route
  const freshPayment = await db.payment.findUnique({
    where: { id: payment.id },
    select: { emailSent: true },
  });

  if (!freshPayment?.emailSent) {
    const emailSent = await sendPaymentReceiptEmail({
      to: payment.user.email,
      name: payment.user.name,
      planName: payment.plan?.name || "Premium",
      durationDays,
      amount: payment.amount,
      originalAmount: payment.originalAmount,
      discountAmount: payment.discountAmount || 0,
      couponCode: payment.metadata?.couponCode || null,
      razorpayPaymentId: paymentId,
      razorpayOrderId: orderId,
      premiumUntil: newPremiumUntil,
    });

    if (emailSent) {
      await db.payment.update({
        where: { id: payment.id },
        data: { emailSent: true },
      });
      console.log(`Webhook: receipt email sent to ${payment.user.email}`);
    } else {
      console.warn(`Webhook: receipt email failed for payment ${payment.id}`);
    }
  } else {
    console.log(
      `Webhook: receipt already sent for payment ${payment.id}, skipping`,
    );
  }
}

// ── payment.failed ─────────────────────────────────────────────────────────

async function handlePaymentFailed(razorpayPayment) {
  const orderId = razorpayPayment.order_id;

  console.log(`Webhook: payment.failed — order: ${orderId}`);

  const payment = await db.payment.findUnique({
    where: { razorpayOrderId: orderId },
  });

  if (!payment) {
    console.warn(`Webhook: no payment found for order ${orderId}`);
    return;
  }

  // Don't overwrite PAID status
  if (payment.status === "PAID") {
    console.log(
      `Webhook: payment ${payment.id} already PAID, ignoring failure`,
    );
    return;
  }

  const errorDescription =
    razorpayPayment.error_description ||
    razorpayPayment.error_reason ||
    "Payment failed";

  await db.payment.update({
    where: { id: payment.id },
    data: {
      status: "FAILED",
      failureReason: errorDescription,
      razorpayPaymentId: razorpayPayment.id || null,
    },
  });

  console.log(`Webhook: payment ${payment.id} → FAILED: ${errorDescription}`);
}

// ── refund.created ─────────────────────────────────────────────────────────

async function handleRefundCreated(refund) {
  const paymentId = refund.payment_id;

  console.log(`Webhook: refund.created — razorpay payment: ${paymentId}`);

  const payment = await db.payment.findUnique({
    where: { razorpayPaymentId: paymentId },
  });

  if (!payment) {
    console.warn(`Webhook: no payment found for razorpay payment ${paymentId}`);
    return;
  }

  await db.payment.update({
    where: { id: payment.id },
    data: {
      status: "REFUNDED",
      refundId: refund.id,
      refundAmount: refund.amount,
      refundedAt: new Date(),
    },
  });

  console.log(
    `Webhook: payment ${payment.id} → REFUNDED (₹${refund.amount / 100})`,
  );
}
