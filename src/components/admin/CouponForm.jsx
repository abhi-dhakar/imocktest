"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function generateCode(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length)),
  ).join("");
}

function toDateInputValue(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toISOString().slice(0, 16);
}

export default function CouponForm({ coupon, plans = [], isEditing = false }) {
  const router = useRouter();

  const [form, setForm] = useState({
    code: coupon?.code || "",
    description: coupon?.description || "",
    discountType: coupon?.discountType || "PERCENTAGE",
    discountValue: coupon
      ? coupon.discountType === "FLAT"
        ? coupon.discountValue / 100 // show in rupees
        : coupon.discountValue // show as percentage
      : "",
    maxDiscount: coupon?.maxDiscount ? coupon.maxDiscount / 100 : "",
    minAmount: coupon?.minAmount ? coupon.minAmount / 100 : "",
    usageLimit: coupon?.usageLimit || "",
    perUserLimit: coupon?.perUserLimit ?? 1,
    validFrom:
      toDateInputValue(coupon?.validFrom) ||
      new Date().toISOString().slice(0, 16),
    validUntil: toDateInputValue(coupon?.validUntil),
    isActive: coupon?.isActive ?? true,
    applicablePlans: coupon?.applicablePlans || [],
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const togglePlan = (slug) => {
    setForm((prev) => ({
      ...prev,
      applicablePlans: prev.applicablePlans.includes(slug)
        ? prev.applicablePlans.filter((p) => p !== slug)
        : [...prev.applicablePlans, slug],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      // Convert display values → paise for FLAT, keep as-is for PERCENTAGE
      const discountValue =
        form.discountType === "FLAT"
          ? Math.round(Number(form.discountValue) * 100)
          : Number(form.discountValue);

      const payload = {
        code: form.code.toUpperCase(),
        description: form.description || null,
        discountType: form.discountType,
        discountValue,
        maxDiscount: form.maxDiscount
          ? Math.round(Number(form.maxDiscount) * 100)
          : null,
        minAmount: form.minAmount
          ? Math.round(Number(form.minAmount) * 100)
          : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perUserLimit: Number(form.perUserLimit),
        validFrom: form.validFrom
          ? new Date(form.validFrom).toISOString()
          : new Date().toISOString(),
        validUntil: form.validUntil
          ? new Date(form.validUntil).toISOString()
          : null,
        isActive: form.isActive,
        applicablePlans: form.applicablePlans,
      };

      const url = isEditing
        ? `/api/admin/coupons/${coupon.id}`
        : "/api/admin/coupons";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save coupon");
      }

      router.push("/admin/coupons");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-6"
    >
      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Code + generate */}
      <div>
        <label className="block text-sm font-semibold mb-1.5">
          Coupon Code *
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            name="code"
            value={form.code}
            onChange={handleChange}
            required
            className="flex-1 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 font-mono uppercase tracking-wider focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="e.g. SAVE50"
          />
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({ ...prev, code: generateCode() }))
            }
            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap"
          >
            Generate
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold mb-1.5">
          Description (optional)
        </label>
        <input
          type="text"
          name="description"
          value={form.description}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
          placeholder="e.g. Launch offer for new users"
        />
      </div>

      {/* Discount type + value */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Discount Type *
          </label>
          <select
            name="discountType"
            value={form.discountType}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FLAT">Flat (₹)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Discount Value *{" "}
            <span className="text-gray-400 font-normal">
              {form.discountType === "PERCENTAGE" ? "(in %)" : "(in ₹)"}
            </span>
          </label>
          <input
            type="number"
            name="discountValue"
            value={form.discountValue}
            onChange={handleChange}
            required
            min="0"
            max={form.discountType === "PERCENTAGE" ? 100 : undefined}
            step={form.discountType === "FLAT" ? "0.01" : "1"}
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder={form.discountType === "PERCENTAGE" ? "20" : "50"}
          />
        </div>
      </div>

      {/* Max discount + min amount */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Max Discount (₹){" "}
            <span className="text-gray-400 font-normal">
              optional, for % discounts
            </span>
          </label>
          <input
            type="number"
            name="maxDiscount"
            value={form.maxDiscount}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="100"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Minimum Order Amount (₹){" "}
            <span className="text-gray-400 font-normal">optional</span>
          </label>
          <input
            type="number"
            name="minAmount"
            value={form.minAmount}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="199"
          />
        </div>
      </div>

      {/* Usage limits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Total Usage Limit{" "}
            <span className="text-gray-400 font-normal">
              optional, blank = unlimited
            </span>
          </label>
          <input
            type="number"
            name="usageLimit"
            value={form.usageLimit}
            onChange={handleChange}
            min="1"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="100"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Per User Limit
          </label>
          <input
            type="number"
            name="perUserLimit"
            value={form.perUserLimit}
            onChange={handleChange}
            min="1"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="1"
          />
        </div>
      </div>

      {/* Validity dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Valid From *
          </label>
          <input
            type="datetime-local"
            name="validFrom"
            value={form.validFrom}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Valid Until{" "}
            <span className="text-gray-400 font-normal">
              optional, blank = no expiry
            </span>
          </label>
          <input
            type="datetime-local"
            name="validUntil"
            value={form.validUntil}
            onChange={handleChange}
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
          />
        </div>
      </div>

      {/* Applicable Plans */}
      {plans.length > 0 && (
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Applicable Plans{" "}
            <span className="text-gray-400 font-normal">
              none selected = all plans
            </span>
          </label>
          <div className="flex flex-wrap gap-3">
            {plans.map((plan) => {
              const selected = form.applicablePlans.includes(plan.slug);
              return (
                <button
                  key={plan.slug}
                  type="button"
                  onClick={() => togglePlan(plan.slug)}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    selected
                      ? "bg-primary text-white border-primary"
                      : "border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {plan.name}
                </button>
              );
            })}
          </div>
          {form.applicablePlans.length === 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
              ✓ Applies to all active plans
            </p>
          )}
        </div>
      )}

      {/* Active toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={handleChange}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <span className="text-sm font-medium">Active</span>
      </label>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : isEditing ? "Update Coupon" : "Create Coupon"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
