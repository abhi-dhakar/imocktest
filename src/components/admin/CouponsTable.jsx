"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function getCouponStatus(coupon) {
  const now = new Date();
  if (!coupon.isActive) return { label: "Inactive", color: "gray" };
  if (coupon.validUntil && new Date(coupon.validUntil) < now)
    return { label: "Expired", color: "red" };
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
    return { label: "Exhausted", color: "orange" };
  if (new Date(coupon.validFrom) > now)
    return { label: "Scheduled", color: "blue" };
  return { label: "Active", color: "green" };
}

const statusColors = {
  green: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  orange:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  gray: "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-400",
};

export default function CouponsTable({ initialCoupons }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [loading, setLoading] = useState(null);

  const toggleActive = async (coupon) => {
    setLoading(coupon.id);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      if (!res.ok) throw new Error("Failed to toggle");
      const data = await res.json();
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? data.coupon : c)),
      );
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  const deleteCoupon = async (coupon) => {
    if (!confirm(`Delete coupon "${coupon.code}"?`)) return;
    setLoading(coupon.id);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  if (coupons.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <div className="text-4xl mb-3">🎟️</div>
        <p className="font-semibold text-lg">No coupons yet</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Create your first coupon code to offer discounts
        </p>
        <Link
          href="/admin/coupons/new"
          className="mt-4 inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
        >
          Add Coupon
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/50">
              <th className="px-4 py-3 text-left font-semibold">Code</th>
              <th className="px-4 py-3 text-left font-semibold">Discount</th>
              <th className="px-4 py-3 text-left font-semibold">Validity</th>
              <th className="px-4 py-3 text-center font-semibold">Usage</th>
              <th className="px-4 py-3 text-center font-semibold">Status</th>
              <th className="px-4 py-3 text-center font-semibold">Active</th>
              <th className="px-4 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => {
              const status = getCouponStatus(coupon);
              return (
                <tr
                  key={coupon.id}
                  className="border-b border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* Code */}
                  <td className="px-4 py-3">
                    <span className="font-mono font-bold tracking-wider text-primary">
                      {coupon.code}
                    </span>
                    {coupon.description && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        {coupon.description}
                      </div>
                    )}
                    {coupon.applicablePlans?.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {coupon.applicablePlans.map((p) => (
                          <span
                            key={p}
                            className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium capitalize"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Discount */}
                  <td className="px-4 py-3">
                    <span className="font-semibold text-green-600">
                      {coupon.discountType === "PERCENTAGE"
                        ? `${coupon.discountValue}% off`
                        : `₹${coupon.discountValue / 100} off`}
                    </span>
                    {coupon.maxDiscount && (
                      <div className="text-xs text-gray-500">
                        max ₹{coupon.maxDiscount / 100}
                      </div>
                    )}
                    {coupon.minAmount && (
                      <div className="text-xs text-gray-500">
                        min ₹{coupon.minAmount / 100}
                      </div>
                    )}
                  </td>

                  {/* Validity */}
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                    <div>
                      From:{" "}
                      {new Date(coupon.validFrom).toLocaleDateString("en-IN")}
                    </div>
                    <div>
                      {coupon.validUntil
                        ? `Until: ${new Date(coupon.validUntil).toLocaleDateString("en-IN")}`
                        : "No expiry"}
                    </div>
                  </td>

                  {/* Usage */}
                  <td className="px-4 py-3 text-center">
                    <span className="font-semibold">{coupon.usedCount}</span>
                    {coupon.usageLimit ? (
                      <span className="text-gray-400">
                        /{coupon.usageLimit}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 block">
                        unlimited
                      </span>
                    )}
                    {coupon._count?.payments > 0 && (
                      <div className="text-xs text-blue-600">
                        {coupon._count.payments} payments
                      </div>
                    )}
                  </td>

                  {/* Status badge */}
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[status.color]}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  {/* Toggle */}
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleActive(coupon)}
                      disabled={loading === coupon.id}
                      className={`relative w-9 h-5 rounded-full transition-colors ${
                        coupon.isActive
                          ? "bg-green-500"
                          : "bg-gray-300 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                          coupon.isActive ? "translate-x-4" : ""
                        }`}
                      />
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-center">
                      <Link
                        href={`/admin/coupons/${coupon.id}/edit`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteCoupon(coupon)}
                        disabled={loading === coupon.id}
                        className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
