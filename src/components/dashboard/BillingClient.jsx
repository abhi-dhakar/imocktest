"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

// ── Helpers ────────────────────────────────────────────────────────────────

function formatPrice(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function daysRemaining(iso) {
  if (!iso) return 0;
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

const STATUS_STYLES = {
  PAID: {
    label: "Paid",
    cls: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  CREATED: {
    label: "Pending",
    cls: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  FAILED: {
    label: "Failed",
    cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  REFUNDED: {
    label: "Refunded",
    cls: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  },
};

// ── Success Toast ──────────────────────────────────────────────────────────

function SuccessToast({ planSlug, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 8000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-headline">
      <div className="bg-white dark:bg-slate-900 border-2 border-green-400 dark:border-green-700 rounded-2xl shadow-2xl p-5 flex items-start gap-4">
        <div className="h-11 w-11 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center flex-shrink-0">
          <svg
            className="h-6 w-6 text-green-600 dark:text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.5 12.75l6 6 9-13.5"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-heading font-extrabold text-base">
            Payment successful! 🎉
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
            Your{" "}
            <span className="font-semibold capitalize">
              {planSlug || "premium"}
            </span>{" "}
            subscription is now active. All premium tests unlocked.
          </p>
          <Link
            href="/dashboard/tests"
            className="inline-block mt-3 text-sm font-semibold text-primary hover:underline"
          >
            Explore premium tests →
          </Link>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 flex-shrink-0"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ── Subscription Status Card ───────────────────────────────────────────────

function SubscriptionCard({ user, activePlanName }) {
  const remaining = daysRemaining(user.premiumUntil);
  const isActive = user.isPremium && remaining > 0;
  const isExpiringSoon = isActive && remaining <= 7;

  if (!isActive) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 p-8 text-center">
        <div className="text-4xl mb-3">🔓</div>
        <h2 className="font-heading text-xl font-extrabold">
          {user.premiumUntil
            ? "Your premium has expired"
            : "You're on the Free plan"}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-md mx-auto">
          {user.premiumUntil
            ? `Expired on ${formatDate(user.premiumUntil)}. Renew to unlock all premium tests again.`
            : "Upgrade to unlock all mock tests, previous year papers and detailed analytics."}
        </p>
        <Link
          href="/pricing"
          className="mt-5 inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl transition-colors shadow-lg shadow-primary/25"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
          {user.premiumUntil ? "Renew Premium" : "Upgrade to Premium"}
        </Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-700 p-8 text-white shadow-xl shadow-primary/20">
      {/* Decorative circles */}
      <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/5" />

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              ⭐ Premium Active
            </div>
            <h2 className="font-heading text-2xl font-extrabold">
              {activePlanName ? `${activePlanName} Plan` : "Premium Member"}
            </h2>
            <p className="text-white/80 text-sm mt-1">
              Valid until {formatDate(user.premiumUntil)}
            </p>
          </div>

          <div className="text-right">
            <div className="text-4xl font-extrabold font-heading leading-none">
              {remaining}
            </div>
            <div className="text-white/70 text-xs font-medium mt-1">
              day{remaining === 1 ? "" : "s"} left
            </div>
          </div>
        </div>

        {/* Expiring soon warning */}
        {isExpiringSoon && (
          <div className="mt-5 bg-yellow-400/20 border border-yellow-300/40 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
            <svg
              className="h-5 w-5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <span className="font-medium">
              Your subscription expires soon — renew now to avoid interruption.
            </span>
          </div>
        )}

        <Link
          href="/pricing"
          className="mt-5 inline-flex items-center gap-2 bg-white text-primary font-bold px-5 py-2.5 rounded-xl hover:bg-white/90 transition-colors text-sm"
        >
          Extend Subscription
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}

// ── Payment Row (desktop) ──────────────────────────────────────────────────

function PaymentRow({ payment }) {
  const status = STATUS_STYLES[payment.status] || STATUS_STYLES.CREATED;

  return (
    <tr className="border-b border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
      <td className="px-4 py-4">
        <div className="font-semibold text-sm">
          {payment.plan?.name || "Subscription"}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {formatDateTime(payment.createdAt)}
        </div>
        {payment.coupon && (
          <span className="inline-block mt-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
            {payment.coupon.code}
          </span>
        )}
      </td>

      <td className="px-4 py-4">
        <div className="font-bold">{formatPrice(payment.amount)}</div>
        {payment.discountAmount > 0 && (
          <div className="text-xs text-gray-400">
            <span className="line-through">
              {formatPrice(payment.originalAmount)}
            </span>{" "}
            <span className="text-green-600 dark:text-green-400">
              −{formatPrice(payment.discountAmount)}
            </span>
          </div>
        )}
      </td>

      <td className="px-4 py-4">
        <span
          className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${status.cls}`}
        >
          {status.label}
        </span>
        {payment.status === "FAILED" && payment.failureReason && (
          <div
            className="text-[11px] text-red-500 mt-1 max-w-[180px] truncate"
            title={payment.failureReason}
          >
            {payment.failureReason}
          </div>
        )}
        {payment.status === "REFUNDED" && payment.refundedAt && (
          <div className="text-[11px] text-gray-500 mt-1">
            on {formatDate(payment.refundedAt)}
          </div>
        )}
      </td>

      <td className="px-4 py-4">
        <div className="font-mono text-[11px] text-gray-500 dark:text-gray-400 break-all">
          {payment.razorpayPaymentId || payment.razorpayOrderId}
        </div>
      </td>

      <td className="px-4 py-4 text-right">
        {payment.status === "FAILED" && (
          <Link
            href="/pricing"
            className="text-primary hover:underline text-sm font-semibold whitespace-nowrap"
          >
            Retry
          </Link>
        )}
      </td>
    </tr>
  );
}

// ── Payment Card (mobile) ──────────────────────────────────────────────────

function PaymentCard({ payment }) {
  const status = STATUS_STYLES[payment.status] || STATUS_STYLES.CREATED;

  return (
    <div className="border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-semibold text-sm">
            {payment.plan?.name || "Subscription"}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {formatDateTime(payment.createdAt)}
          </div>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${status.cls}`}
        >
          {status.label}
        </span>
      </div>

      <div className="flex items-end justify-between mt-3">
        <div>
          <div className="font-extrabold text-lg">
            {formatPrice(payment.amount)}
          </div>
          {payment.discountAmount > 0 && (
            <div className="text-xs text-gray-400">
              <span className="line-through">
                {formatPrice(payment.originalAmount)}
              </span>{" "}
              <span className="text-green-600 dark:text-green-400">
                −{formatPrice(payment.discountAmount)}
              </span>
            </div>
          )}
        </div>
        {payment.coupon && (
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
            {payment.coupon.code}
          </span>
        )}
      </div>

      {payment.status === "FAILED" && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-red-500 truncate mr-2">
            {payment.failureReason}
          </span>
          <Link
            href="/pricing"
            className="text-primary text-sm font-semibold whitespace-nowrap"
          >
            Retry →
          </Link>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800 font-mono text-[10px] text-gray-400 break-all">
        {payment.razorpayPaymentId || payment.razorpayOrderId}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function BillingClient({ user, payments, activePlanName }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const showSuccess = searchParams.get("success") === "1";
  const planSlug = searchParams.get("plan");
  const [toastVisible, setToastVisible] = useState(showSuccess);

  // Clean the URL after showing the toast
  useEffect(() => {
    if (showSuccess) {
      router.replace("/dashboard/billing", { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paidPayments = payments.filter((p) => p.status === "PAID");
  const totalSpent = paidPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalSaved = paidPayments.reduce(
    (sum, p) => sum + (p.discountAmount || 0),
    0,
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Success toast */}
      {toastVisible && (
        <SuccessToast
          planSlug={planSlug}
          onClose={() => setToastVisible(false)}
        />
      )}

      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Billing & Subscription
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage your plan and view payment history
        </p>
      </div>

      {/* Subscription status */}
      <SubscriptionCard user={user} activePlanName={activePlanName} />

      {/* Stats */}
      {paidPayments.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Payments
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-1">
              {paidPayments.length}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Total Spent
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-1">
              {formatPrice(totalSpent)}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              You Saved
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-1 text-green-600">
              {formatPrice(totalSaved)}
            </div>
          </div>
        </div>
      )}

      {/* Payment history */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
          <h2 className="font-heading font-extrabold">Payment History</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🧾</div>
            <p className="font-semibold">No payments yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Your transactions will appear here once you subscribe
            </p>
            <Link
              href="/pricing"
              className="mt-4 inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              View Plans
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-950/50 border-b border-gray-200 dark:border-slate-800">
                    <th className="px-4 py-3 text-left font-semibold">Plan</th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Transaction ID
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <PaymentRow key={p.id} payment={p} />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden p-4 space-y-3">
              {payments.map((p) => (
                <PaymentCard key={p.id} payment={p} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Support note */}
      <div className="text-center text-xs text-gray-400 dark:text-gray-500 pb-6">
        Having payment issues? Email us at{" "}
        <a
          href="mailto:support@imocktest.in"
          className="text-primary hover:underline"
        >
          support@imocktest.in
        </a>{" "}
        with your transaction ID.
      </div>
    </div>
  );
}
