"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const CATEGORIES = [
  "Engineering",
  "Medical",
  "Management",
  "Government",
  "Defence",
  "Law",
  "Railways",
  "Others",
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ExamForm({ exam }) {
  const router = useRouter();
  const isEdit = !!exam;

  const [formData, setFormData] = useState({
    name: exam?.name || "",
    slug: exam?.slug || "",
    category: exam?.category || "Engineering",
    icon: exam?.icon || "",
    description: exam?.description || "",
    isActive: exam?.isActive ?? true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    // Auto-generate slug when creating new exam
    if (field === "name" && !isEdit) {
      setFormData((prev) => ({ ...prev, name: value, slug: slugify(value) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.slug.trim()) {
      setError("Name and slug are required");
      return;
    }

    setLoading(true);

    try {
      const url = isEdit ? `/api/admin/exams/${exam.id}` : "/api/admin/exams";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save");
      }

      router.push("/admin/exams");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/admin/exams"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
        >
          ← Back to Exams
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          {isEdit ? "Edit Exam" : "Create New Exam"}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {isEdit
            ? "Update exam details"
            : "Add a new exam category to the platform"}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Exam Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g., JEE Main"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Slug <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.slug}
            onChange={(e) => handleChange("slug", slugify(e.target.value))}
            placeholder="e.g., jee-main"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">
            Used in URL: /exams/{formData.slug || "your-slug"}
          </p>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            required
            value={formData.category}
            onChange={(e) => handleChange("category", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Icon */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Icon</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={formData.icon}
              onChange={(e) => handleChange("icon", e.target.value)}
              placeholder="🎯"
              maxLength={4}
              className="w-24 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-center text-xl"
            />
            <div className="flex-1 flex items-center px-4 rounded-xl bg-gray-50 dark:bg-slate-800/50 text-sm text-gray-500">
              Preview: {formData.icon || "📚"} {formData.name || "Your Exam"}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Use an emoji (e.g., 🔬, 🏥, ⚖️)
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Brief description of this exam..."
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
          />
        </div>

        {/* Active Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-slate-800/50">
          <div>
            <div className="font-semibold text-sm">Active</div>
            <div className="text-xs text-gray-500 mt-0.5">
              Users can see and select this exam when it&apos;s active
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleChange("isActive", !formData.isActive)}
            className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer ${
              formData.isActive ? "bg-primary" : "bg-gray-300 dark:bg-slate-700"
            }`}
          >
            <div
              className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${
                formData.isActive ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Saving..." : isEdit ? "Save Changes" : "Create Exam"}
          </button>
          <Link
            href="/admin/exams"
            className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 font-semibold transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
