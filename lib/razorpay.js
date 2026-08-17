import Razorpay from "razorpay";
import crypto from "crypto";

// ── Singleton instance ──────────────────────────────────────────────────────
let razorpayInstance = null;

export function getRazorpay() {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error(
        "Missing Razorpay credentials. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env",
      );
    }
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

// ── Order helpers ───────────────────────────────────────────────────────────

/**
 * Create a Razorpay order
 * @param {object} opts
 * @param {number} opts.amount - Amount in paise
 * @param {string} opts.receipt - Internal reference (payment DB id or similar)
 * @param {object} [opts.notes] - Key-value notes visible in Razorpay dashboard
 */
export async function createRazorpayOrder({ amount, receipt, notes = {} }) {
  const razorpay = getRazorpay();
  const order = await razorpay.orders.create({
    amount, // paise
    currency: "INR",
    receipt,
    notes,
  });
  return order;
}

/**
 * Fetch a Razorpay order by ID
 */
export async function fetchRazorpayOrder(orderId) {
  const razorpay = getRazorpay();
  return razorpay.orders.fetch(orderId);
}

/**
 * Fetch a Razorpay payment by ID
 */
export async function fetchRazorpayPayment(paymentId) {
  const razorpay = getRazorpay();
  return razorpay.payments.fetch(paymentId);
}

// ── Signature verification ──────────────────────────────────────────────────

/**
 * Verify Razorpay payment signature (checkout callback)
 * Called after user completes payment on checkout modal
 */
export function verifyPaymentSignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET not set");

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(razorpaySignature, "hex"),
  );
}

/**
 * Verify Razorpay webhook signature
 * Called from /api/payments/webhook
 */
export function verifyWebhookSignature({ body, signature }) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new Error("RAZORPAY_WEBHOOK_SECRET not set");

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, "hex"),
    Buffer.from(signature, "hex"),
  );
}

// ── Refund helper ───────────────────────────────────────────────────────────

/**
 * Issue a refund for a payment
 * @param {string} paymentId - Razorpay payment ID
 * @param {number} [amount] - Amount in paise. Omit for full refund.
 * @param {string} [notes] - Reason for refund
 */
export async function createRefund(paymentId, amount, notes = {}) {
  const razorpay = getRazorpay();
  const payload = { notes };
  if (amount) payload.amount = amount;
  return razorpay.payments.refund(paymentId, payload);
}
