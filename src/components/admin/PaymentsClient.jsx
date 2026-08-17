"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// ── Helpers ────────────────────────────────────────────────────────────────

function formatPrice(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format((paise || 0) / 100);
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

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

const STATUS_CONFIG = {
  PAID: {
    label: "Paid",
    bg: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    dot: "bg-green-500",
  },
  CREATED: {
    label: "Pending",
    bg: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    dot: "bg-yellow-500",
  },
  FAILED: {
    label: "Failed",
    bg: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    dot: "bg-red-500",
  },
  REFUNDED: {
    label: "Refunded",
    bg: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    dot: "bg-purple-500",
  },
};

const STATUS_OPTIONS = ["", "PAID", "CREATED", "FAILED", "REFUNDED"];
const PER_PAGE_OPTIONS = [10, 20, 50, 100];

// ── Stat Card ──────────────────────────────────────────────────────────────

function StatCard({ label, value, subText, color = "" }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
      <div className={`text-2xl font-extrabold mt-1 ${color}`}>{value}</div>
      {subText && (
        <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
          {subText}
        </div>
      )}
    </div>
  );
}

// ── Refund Modal ───────────────────────────────────────────────────────────

function RefundModal({ payment, onClose, onRefunded }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRefund = async () => {
    if (
      !confirm(
        `Are you sure you want to refund ${formatPrice(payment.amount)} to ${payment.user?.name || payment.user?.email}?`,
      )
    )
      return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/payments/${payment.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refund" }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Refund failed");

      onRefunded(payment.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-slate-800">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-heading font-extrabold text-lg">
              Issue Refund
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <svg
                className="h-6 w-6"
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

          <div className="p-6 space-y-4">
            {/* Payment summary */}
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">User</span>
                <span className="font-semibold">
                  {payment.user?.name || payment.user?.email}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Plan</span>
                <span className="font-semibold">
                  {payment.plan?.name || "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Amount</span>
                <span className="font-extrabold text-base">
                  {formatPrice(payment.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">
                  Paid on
                </span>
                <span>{formatDate(payment.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">
                  Razorpay ID
                </span>
                <span className="font-mono text-xs text-gray-500">
                  {payment.razorpayPaymentId}
                </span>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-300">
              <p className="font-semibold">⚠️ This action cannot be undone</p>
              <ul className="text-xs mt-1 space-y-0.5 list-disc list-inside text-red-600 dark:text-red-400">
                <li>Full refund will be issued via Razorpay</li>
                <li>
                  User&apos;s premium access will be revoked if no other active
                  payments exist
                </li>
                <li>Refund typically takes 5-7 business days</li>
              </ul>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleRefund}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing Refund..." : "Confirm Refund"}
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Payment Detail Modal ───────────────────────────────────────────────────

function DetailModal({ payment, onClose }) {
  const status = STATUS_CONFIG[payment.status] || STATUS_CONFIG.CREATED;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-slate-800 max-h-[85vh] overflow-y-auto">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 rounded-t-3xl z-10">
            <h2 className="font-heading font-extrabold text-lg">
              Payment Details
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <svg
                className="h-6 w-6"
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

          <div className="p-6 space-y-5">
            {/* Status + amount */}
            <div className="text-center">
              <span
                className={`inline-block text-sm font-bold px-4 py-1.5 rounded-full ${status.bg}`}
              >
                {status.label}
              </span>
              <div className="text-3xl font-extrabold font-heading mt-3">
                {formatPrice(payment.amount)}
              </div>
              {payment.discountAmount > 0 && (
                <div className="text-sm text-gray-400 mt-1">
                  <span className="line-through">
                    {formatPrice(payment.originalAmount)}
                  </span>{" "}
                  <span className="text-green-600 dark:text-green-400">
                    −{formatPrice(payment.discountAmount)}
                  </span>
                </div>
              )}
            </div>

            {/* Info rows */}
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 space-y-3 text-sm">
              <Row
                label="User"
                value={
                  <Link
                    href={`/admin/users/${payment.user?.id}`}
                    className="text-primary hover:underline font-semibold"
                  >
                    {payment.user?.name || payment.user?.email}
                  </Link>
                }
              />
              <Row label="Email" value={payment.user?.email} />
              <Row label="Plan" value={payment.plan?.name || "—"} />
              <Row
                label="Duration"
                value={
                  payment.plan?.durationDays
                    ? `${payment.plan.durationDays} days`
                    : "—"
                }
              />
              <Row label="Date" value={formatDateTime(payment.createdAt)} />
              {payment.coupon && (
                <Row
                  label="Coupon"
                  value={
                    <span className="font-mono font-bold text-green-600">
                      {payment.coupon.code}
                    </span>
                  }
                />
              )}
            </div>

            {/* Razorpay IDs */}
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 space-y-3 text-sm">
              <Row
                label="Order ID"
                value={
                  <span className="font-mono text-xs break-all">
                    {payment.razorpayOrderId}
                  </span>
                }
              />
              <Row
                label="Payment ID"
                value={
                  <span className="font-mono text-xs break-all">
                    {payment.razorpayPaymentId || "—"}
                  </span>
                }
              />
              {payment.refundId && (
                <>
                  <Row
                    label="Refund ID"
                    value={
                      <span className="font-mono text-xs break-all">
                        {payment.refundId}
                      </span>
                    }
                  />
                  <Row
                    label="Refunded"
                    value={`${formatPrice(payment.refundAmount)} on ${formatDate(payment.refundedAt)}`}
                  />
                </>
              )}
            </div>

            {payment.status === "FAILED" && payment.failureReason && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-300">
                <span className="font-semibold">Failure reason:</span>{" "}
                {payment.failureReason}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-gray-500 dark:text-gray-400 flex-shrink-0">
        {label}
      </span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

// ── Pagination ─────────────────────────────────────────────────────────────

function Pagination({ page, totalPages, perPage, total, onChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= page - delta && i <= page + delta)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 border-t border-gray-100 dark:border-slate-800">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of{" "}
        {total}
      </div>
      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          p === "..." ? (
            <span key={i} className="px-2 text-gray-400">
              …
            </span>
          ) : (
            <button
              key={i}
              onClick={() => onChange(p)}
              className={`h-8 min-w-[2rem] px-2 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? "bg-primary text-white"
                  : "hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              {p}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function PaymentsClient({ initialPayments, initialStats }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [payments, setPayments] = useState(initialPayments);
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(false);

  // Filters
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));
  const [perPage, setPerPage] = useState(
    parseInt(searchParams.get("perPage") || "20"),
  );
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(initialStats.total);

  // Modals
  const [detailPayment, setDetailPayment] = useState(null);
  const [refundPayment, setRefundPayment] = useState(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("perPage", String(perPage));
      if (status) params.set("status", status);
      if (search) params.set("search", search);

      // Update URL
      router.replace(`/admin/payments?${params.toString()}`, { scroll: false });

      const res = await fetch(`/api/admin/payments?${params.toString()}`);
      const data = await res.json();

      if (res.ok) {
        setPayments(
          data.payments.map((p) => ({
            ...p,
            createdAt:
              typeof p.createdAt === "string"
                ? p.createdAt
                : new Date(p.createdAt).toISOString(),
            updatedAt:
              typeof p.updatedAt === "string"
                ? p.updatedAt
                : new Date(p.updatedAt).toISOString(),
            refundedAt: p.refundedAt
              ? typeof p.refundedAt === "string"
                ? p.refundedAt
                : new Date(p.refundedAt).toISOString()
              : null,
          })),
        );
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } catch (err) {
      console.error("Fetch payments error:", err);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, status, search, router]);

  // Fetch on filter change
  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Debounce search
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleRefunded = (paymentId) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: "REFUNDED" } : p)),
    );
    setRefundPayment(null);
    // Refresh stats
    setStats((s) => ({
      ...s,
      paid: s.paid - 1,
      refunded: s.refunded + 1,
    }));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <StatCard
          label="Total Revenue"
          value={formatPrice(stats.revenue)}
          color="text-green-600"
        />
        <StatCard label="Total Payments" value={stats.total} />
        <StatCard
          label="Successful"
          value={stats.paid}
          color="text-green-600"
        />
        <StatCard label="Failed" value={stats.failed} color="text-red-500" />
        <StatCard
          label="Refunded"
          value={stats.refunded}
          color="text-purple-600"
        />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, email or transaction ID..."
              className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
            />
          </div>

          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
          >
            <option value="">All Status</option>
            {STATUS_OPTIONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {STATUS_CONFIG[s]?.label || s}
              </option>
            ))}
          </select>

          {/* Per page */}
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
          >
            {PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} per page
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {loading && (
          <div className="h-1 bg-primary/20 overflow-hidden">
            <div className="h-full bg-primary animate-pulse w-1/3" />
          </div>
        )}

        {payments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">💳</div>
            <p className="font-semibold">No payments found</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {search || status
                ? "Try adjusting your filters"
                : "Payments will appear here when users subscribe"}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-950/50 border-b border-gray-200 dark:border-slate-800">
                    <th className="px-4 py-3 text-left font-semibold">User</th>
                    <th className="px-4 py-3 text-left font-semibold">Plan</th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">Date</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => {
                    const statusCfg =
                      STATUS_CONFIG[p.status] || STATUS_CONFIG.CREATED;
                    return (
                      <tr
                        key={p.id}
                        className="border-b border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                              {(
                                p.user?.name?.[0] ||
                                p.user?.email?.[0] ||
                                "?"
                              ).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/admin/users/${p.user?.id}`}
                                className="font-semibold text-sm hover:text-primary truncate block"
                              >
                                {p.user?.name || "Unknown"}
                              </Link>
                              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {p.user?.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-medium text-sm">
                            {p.plan?.name || "—"}
                          </div>
                          {p.coupon && (
                            <span className="inline-block mt-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                              {p.coupon.code}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-bold">
                            {formatPrice(p.amount)}
                          </div>
                          {p.discountAmount > 0 && (
                            <div className="text-[11px] text-green-600 dark:text-green-400">
                              −{formatPrice(p.discountAmount)} off
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${statusCfg.bg}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`}
                            />
                            {statusCfg.label}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="text-sm">
                            {formatDateTime(p.createdAt)}
                          </div>
                          <div className="text-[11px] text-gray-400">
                            {timeAgo(p.createdAt)}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 justify-center">
                            <button
                              onClick={() => setDetailPayment(p)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              View
                            </button>
                            {p.status === "PAID" && (
                              <button
                                onClick={() => setRefundPayment(p)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                              >
                                Refund
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800">
              {payments.map((p) => {
                const statusCfg =
                  STATUS_CONFIG[p.status] || STATUS_CONFIG.CREATED;
                return (
                  <div key={p.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {(
                            p.user?.name?.[0] ||
                            p.user?.email?.[0] ||
                            "?"
                          ).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">
                            {p.user?.name || "Unknown"}
                          </div>
                          <div className="text-[11px] text-gray-500 truncate">
                            {p.user?.email}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${statusCfg.bg}`}
                      >
                        {statusCfg.label}
                      </span>
                    </div>

                    <div className="flex items-end justify-between">
                      <div>
                        <div className="font-extrabold text-lg">
                          {formatPrice(p.amount)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {p.plan?.name || "—"} • {timeAgo(p.createdAt)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setDetailPayment(p)}
                          className="text-blue-600 text-sm font-medium"
                        >
                          View
                        </button>
                        {p.status === "PAID" && (
                          <button
                            onClick={() => setRefundPayment(p)}
                            className="text-red-600 text-sm font-medium"
                          >
                            Refund
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <Pagination
              page={page}
              totalPages={totalPages}
              perPage={perPage}
              total={total}
              onChange={(p) => setPage(p)}
            />
          </>
        )}
      </div>

      {/* Modals */}
      {detailPayment && (
        <DetailModal
          payment={detailPayment}
          onClose={() => setDetailPayment(null)}
        />
      )}

      {refundPayment && (
        <RefundModal
          payment={refundPayment}
          onClose={() => setRefundPayment(null)}
          onRefunded={handleRefunded}
        />
      )}
    </div>
  );
}
