"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/constants";

export default function PlansTable({ initialPlans }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [loading, setLoading] = useState(null); // plan id being toggled/deleted

  const toggleActive = async (plan) => {
    setLoading(plan.id);
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !plan.isActive }),
      });
      if (!res.ok) throw new Error("Failed to toggle");
      const data = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.plan : p)));
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  const togglePopular = async (plan) => {
    setLoading(plan.id);
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPopular: !plan.isPopular }),
      });
      if (!res.ok) throw new Error("Failed to toggle");
      const data = await res.json();
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.plan : p)));
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  const deletePlan = async (plan) => {
    if (!confirm(`Delete plan "${plan.name}"?`)) return;

    setLoading(plan.id);
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      setPlans((prev) => prev.filter((p) => p.id !== plan.id));
      router.refresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/50">
              <th className="px-4 py-3 text-left font-semibold">Plan</th>
              <th className="px-4 py-3 text-left font-semibold">Price</th>
              <th className="px-4 py-3 text-left font-semibold">Duration</th>
              <th className="px-4 py-3 text-center font-semibold">Active</th>
              <th className="px-4 py-3 text-center font-semibold">Popular</th>
              <th className="px-4 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr
                key={plan.id}
                className="border-b border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold">{plan.name}</div>
                  <div className="text-xs text-gray-500">/{plan.slug}</div>
                  {plan._count?.payments > 0 && (
                    <div className="text-xs text-blue-600 mt-1">
                      {plan._count.payments} payments
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="font-semibold">
                    {formatPrice(plan.price)}
                  </span>
                  {plan.originalPrice && (
                    <span className="text-xs text-gray-400 line-through ml-2">
                      {formatPrice(plan.originalPrice)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {plan.durationDays} days
                  <span className="text-xs text-gray-500 block">
                    {plan.durationDays >= 365
                      ? "Yearly"
                      : plan.durationDays >= 30
                        ? "Monthly"
                        : "Custom"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => toggleActive(plan)}
                    disabled={loading === plan.id}
                    className={`relative w-9 h-5 rounded-full transition-colors ${
                      plan.isActive
                        ? "bg-green-500"
                        : "bg-gray-300 dark:bg-slate-700"
                    }`}
                    title={plan.isActive ? "Active" : "Inactive"}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                        plan.isActive ? "translate-x-4" : ""
                      }`}
                    />
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => togglePopular(plan)}
                    disabled={loading === plan.id}
                    className={`text-xl ${
                      plan.isPopular
                        ? "text-yellow-500"
                        : "text-gray-300 dark:text-slate-600"
                    }`}
                    title={
                      plan.isPopular
                        ? "Popular (shown as recommended)"
                        : "Not popular"
                    }
                  >
                    ★
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-center">
                    <Link
                      href={`/admin/plans/${plan.id}/edit`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => deletePlan(plan)}
                      disabled={loading === plan.id}
                      className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
