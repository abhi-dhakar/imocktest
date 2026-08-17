"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PlanForm({ plan, isEditing = false }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: plan?.name || "",
    slug: plan?.slug || "",
    description: plan?.description || "",
    price: plan ? plan.price / 100 : "", // display in rupees
    originalPrice: plan?.originalPrice ? plan.originalPrice / 100 : "",
    durationDays: plan?.durationDays || 30,
    isActive: plan?.isActive ?? true,
    isPopular: plan?.isPopular ?? false,
    order: plan?.order || 0,
    featuresText: plan?.features?.join(", ") || "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        name: form.name,
        slug: form.slug,
        description: form.description || null,
        price: Math.round(Number(form.price) * 100), // paise
        originalPrice: form.originalPrice
          ? Math.round(Number(form.originalPrice) * 100)
          : null,
        durationDays: Number(form.durationDays),
        isActive: form.isActive,
        isPopular: form.isPopular,
        order: Number(form.order),
        features: form.featuresText
          ? form.featuresText
              .split(",")
              .map((f) => f.trim())
              .filter(Boolean)
          : [],
      };

      const url = isEditing
        ? `/api/admin/plans/${plan.id}`
        : "/api/admin/plans";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save plan");
      }

      router.push("/admin/plans");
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Name *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="e.g., Monthly"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Slug *</label>
          <input
            type="text"
            name="slug"
            value={form.slug}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="e.g., monthly"
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Price (₹) *
          </label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="199"
          />
        </div>

        {/* Original Price */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Original Price (₹, optional for strikethrough)
          </label>
          <input
            type="number"
            name="originalPrice"
            value={form.originalPrice}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="499"
          />
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Duration (days) *
          </label>
          <input
            type="number"
            name="durationDays"
            value={form.durationDays}
            onChange={handleChange}
            required
            min="1"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="30"
          />
        </div>

        {/* Order */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Display Order
          </label>
          <input
            type="number"
            name="order"
            value={form.order}
            onChange={handleChange}
            min="0"
            className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="0"
          />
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
          placeholder="Full access for 30 days"
        />
      </div>

      {/* Features */}
      <div>
        <label className="block text-sm font-semibold mb-1.5">
          Features (comma separated)
        </label>
        <textarea
          name="featuresText"
          value={form.featuresText}
          onChange={handleChange}
          rows="3"
          className="w-full rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none"
          placeholder="Unlimited tests, Analytics, Leaderboard access"
        />
      </div>

      {/* Checkboxes */}
      <div className="flex flex-wrap gap-6">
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
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="isPopular"
            checked={form.isPopular}
            onChange={handleChange}
            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          <span className="text-sm font-medium">Mark as Popular</span>
        </label>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : isEditing ? "Update Plan" : "Create Plan"}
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
