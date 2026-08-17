import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// ── Base template ──────────────────────────────────────────────────────────

function emailTemplate({
  title,
  greeting,
  message,
  buttonText,
  buttonUrl,
  footerNote,
}) {
  return `
    <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #2563eb; font-size: 28px; margin: 0;">
          <span style="font-weight: 900;">i</span>MockTest
        </h1>
      </div>

      <div style="background: #f8fafc; border-radius: 16px; padding: 32px;">
        <h2 style="color: #0f172a; font-size: 22px; margin: 0 0 16px;">
          ${greeting}
        </h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          ${message}
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${buttonUrl}" style="background: #2563eb; color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; display: inline-block;">
            ${buttonText}
          </a>
        </div>

        <p style="color: #64748b; font-size: 13px; line-height: 1.6; margin: 24px 0 0;">
          Or copy and paste this link in your browser:<br>
          <a href="${buttonUrl}" style="color: #2563eb; word-break: break-all;">${buttonUrl}</a>
        </p>

        <p style="color: #94a3b8; font-size: 12px; margin: 24px 0 0;">
          ${footerNote}
        </p>
      </div>

      <div style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 12px;">
        © ${new Date().getFullYear()} iMockTest. Fail here. Top there. Celebrate everywhere.
      </div>
    </div>
  `;
}

// ── Receipt template ───────────────────────────────────────────────────────

function receiptTemplate({
  name,
  planName,
  durationDays,
  amount,
  originalAmount,
  discountAmount,
  couponCode,
  razorpayPaymentId,
  razorpayOrderId,
  premiumUntil,
  purchaseDate,
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://imocktest.in";

  const showDiscount = discountAmount > 0;

  const rows = [
    { label: "Plan", value: `${planName} (${durationDays} days)` },
    showDiscount
      ? {
          label: "Original Price",
          value: formatPaise(originalAmount),
          strikethrough: true,
        }
      : null,
    showDiscount
      ? {
          label: `Discount${couponCode ? ` (${couponCode})` : ""}`,
          value: `−${formatPaise(discountAmount)}`,
          green: true,
        }
      : null,
    {
      label: "Amount Paid",
      value: formatPaise(amount),
      bold: true,
    },
    { label: "Date", value: purchaseDate },
    { label: "Premium Until", value: premiumUntil },
    { label: "Payment ID", value: razorpayPaymentId || "—", mono: true },
    { label: "Order ID", value: razorpayOrderId || "—", mono: true },
  ].filter(Boolean);

  const rowsHtml = rows
    .map(
      (row) => `
      <tr>
        <td style="padding: 10px 0; color: #64748b; font-size: 14px; border-bottom: 1px solid #e2e8f0; width: 45%;">
          ${row.label}
        </td>
        <td style="padding: 10px 0; font-size: 14px; border-bottom: 1px solid #e2e8f0; text-align: right;
          ${row.bold ? "font-weight: 700; color: #0f172a; font-size: 16px;" : "color: #0f172a;"}
          ${row.green ? "color: #16a34a;" : ""}
          ${row.strikethrough ? "text-decoration: line-through; color: #94a3b8;" : ""}
          ${row.mono ? "font-family: monospace; font-size: 12px; color: #64748b; word-break: break-all;" : ""}
        ">
          ${row.value}
        </td>
      </tr>
    `,
    )
    .join("");

  return `
    <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #2563eb; font-size: 28px; margin: 0;">
          <span style="font-weight: 900;">i</span>MockTest
        </h1>
      </div>

      <!-- Success banner -->
      <div style="background: linear-gradient(135deg, #2563eb, #1d4ed8); border-radius: 16px; padding: 32px; text-align: center; margin-bottom: 24px;">
        <div style="width: 56px; height: 56px; background: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
          <span style="font-size: 28px;">✓</span>
        </div>
        <h2 style="color: white; font-size: 22px; margin: 0 0 8px; font-weight: 800;">
          Payment Successful!
        </h2>
        <p style="color: rgba(255,255,255,0.85); font-size: 15px; margin: 0;">
          Hi ${name || "there"}, your premium access is now active. 🎉
        </p>
      </div>

      <!-- Receipt card -->
      <div style="background: #f8fafc; border-radius: 16px; padding: 28px; margin-bottom: 24px;">
        <h3 style="color: #0f172a; font-size: 16px; font-weight: 700; margin: 0 0 16px;">
          🧾 Payment Receipt
        </h3>

        <table style="width: 100%; border-collapse: collapse;">
          ${rowsHtml}
        </table>
      </div>

      <!-- What's unlocked -->
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
        <h3 style="color: #166534; font-size: 15px; font-weight: 700; margin: 0 0 12px;">
          ✅ What&apos;s unlocked for you:
        </h3>
        <ul style="margin: 0; padding: 0 0 0 18px; color: #15803d; font-size: 14px; line-height: 2;">
          <li>Unlimited mock tests</li>
          <li>All previous year papers</li>
          <li>Detailed performance analytics</li>
          <li>Leaderboard access</li>
          <li>Ad-free experience</li>
        </ul>
      </div>

      <!-- CTA -->
      <div style="text-align: center; margin-bottom: 24px;">
        <a
          href="${appUrl}/dashboard/tests"
          style="background: #2563eb; color: white; text-decoration: none; padding: 14px 36px; border-radius: 12px; font-weight: 700; display: inline-block; font-size: 15px;"
        >
          Start Practicing →
        </a>
      </div>

      <!-- Support -->
      <div style="background: #f8fafc; border-radius: 12px; padding: 16px; text-align: center;">
        <p style="color: #64748b; font-size: 13px; margin: 0;">
          Questions about your purchase? Reply to this email or contact us at
          <a href="mailto:support@imocktest.in" style="color: #2563eb;">support@imocktest.in</a>
          with your Payment ID.
        </p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 12px;">
        © ${new Date().getFullYear()} iMockTest. Fail here. Top there. Celebrate everywhere.
      </div>
    </div>
  `;
}

// ── Formatting helpers ─────────────────────────────────────────────────────

function formatPaise(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format((paise || 0) / 100);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ── Exports ────────────────────────────────────────────────────────────────

export async function sendVerificationEmail({ to, url, name }) {
  try {
    await resend.emails.send({
      from: `iMockTest <${process.env.EMAIL_FROM}>`,
      to,
      subject: "Verify your email — iMockTest",
      html: emailTemplate({
        greeting: `Hi ${name || "there"},`,
        message:
          "Welcome to iMockTest! Please verify your email address to activate your account and start practicing mock tests.",
        buttonText: "Verify Email",
        buttonUrl: url,
        footerNote:
          "This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.",
      }),
    });
  } catch (error) {
    console.error("Failed to send verification email:", error);
    throw error;
  }
}

export async function sendResetPasswordEmail({ to, url, name }) {
  try {
    await resend.emails.send({
      from: `iMockTest <${process.env.EMAIL_FROM}>`,
      to,
      subject: "Reset your password — iMockTest",
      html: emailTemplate({
        greeting: `Hi ${name || "there"},`,
        message:
          "We received a request to reset your password. Click the button below to create a new password. If you didn't request this, you can safely ignore this email.",
        buttonText: "Reset Password",
        buttonUrl: url,
        footerNote:
          "This link expires in 1 hour. If you didn't request a password reset, your account is still safe.",
      }),
    });
  } catch (error) {
    console.error("Failed to send reset password email:", error);
    throw error;
  }
}

/**
 * Send payment receipt email after successful payment.
 *
 * @param {object} opts
 * @param {string} opts.to              - User email
 * @param {string} opts.name            - User name
 * @param {string} opts.planName        - e.g. "Monthly"
 * @param {number} opts.durationDays    - e.g. 30
 * @param {number} opts.amount          - Final amount in paise
 * @param {number} opts.originalAmount  - Original plan price in paise
 * @param {number} opts.discountAmount  - Discount in paise (0 if none)
 * @param {string} opts.couponCode      - Coupon code used (null if none)
 * @param {string} opts.razorpayPaymentId
 * @param {string} opts.razorpayOrderId
 * @param {Date}   opts.premiumUntil    - When premium expires
 */
export async function sendPaymentReceiptEmail({
  to,
  name,
  planName,
  durationDays,
  amount,
  originalAmount,
  discountAmount,
  couponCode,
  razorpayPaymentId,
  razorpayOrderId,
  premiumUntil,
}) {
  try {
    await resend.emails.send({
      from: `iMockTest <${process.env.EMAIL_FROM}>`,
      to,
      subject: `Payment confirmed — ${planName} Plan activated 🎉`,
      html: receiptTemplate({
        name,
        planName,
        durationDays,
        amount,
        originalAmount,
        discountAmount: discountAmount || 0,
        couponCode: couponCode || null,
        razorpayPaymentId,
        razorpayOrderId,
        premiumUntil: premiumUntil ? formatDate(premiumUntil) : "—",
        purchaseDate: formatDate(new Date()),
      }),
    });
    return true;
  } catch (error) {
    // Non-fatal — log but don't throw
    // Payment is already confirmed; email failure shouldn't break the flow
    console.error("Failed to send payment receipt email:", error);
    return false;
  }
}
