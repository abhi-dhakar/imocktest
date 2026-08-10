"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import CloudinaryImage from "../CloudinaryImage";

export default function ExamsTable({ initialExams }) {
  const router = useRouter();
  const [exams, setExams] = useState(initialExams);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const categories = useMemo(
    () => ["All", ...new Set(initialExams.map((e) => e.category))],
    [initialExams],
  );

  const filtered = useMemo(() => {
    return exams.filter((exam) => {
      const matchesSearch =
        exam.name.toLowerCase().includes(search.toLowerCase()) ||
        exam.slug.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        categoryFilter === "All" || exam.category === categoryFilter;
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && exam.isActive) ||
        (statusFilter === "Inactive" && !exam.isActive);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [exams, search, categoryFilter, statusFilter]);

  const handleDelete = async (exam) => {
    if (
      !confirm(
        `Delete "${exam.name}"?\n\nThis will also delete all associated subjects, chapters, topics, and tests. This cannot be undone.`,
      )
    )
      return;

    setDeletingId(exam.id);
    try {
      const res = await fetch(`/api/admin/exams/${exam.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setExams(exams.filter((e) => e.id !== exam.id));
      router.refresh();
    } catch (err) {
      alert("Failed to delete exam");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (exam) => {
    setTogglingId(exam.id);
    try {
      const res = await fetch(`/api/admin/exams/${exam.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !exam.isActive }),
      });
      if (!res.ok) throw new Error("Failed");
      setExams(
        exams.map((e) =>
          e.id === exam.id ? { ...e, isActive: !e.isActive } : e,
        ),
      );
    } catch (err) {
      alert("Failed to update");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or slug..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none text-sm cursor-pointer"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none text-sm cursor-pointer"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <div className="font-bold">No exams found</div>
          <p className="text-sm text-gray-500 mt-1">
            Try adjusting your filters
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
              <tr className="text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="px-5 py-3">Exam</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-center">Subjects</th>
                <th className="px-5 py-3 text-center">Tests</th>
                <th className="px-5 py-3 text-center">Users</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filtered.map((exam) => (
                <tr
                  key={exam.id}
                  className="hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <CloudinaryImage
                        src={exam.icon}
                        alt={`${exam.name} icon`}
                        width={40}
                        height={40}
                        type="exam"
                      />
                      <div>
                        <div className="font-semibold text-sm">{exam.name}</div>
                        <div className="text-xs text-gray-500 font-mono">
                          {exam.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-medium bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 px-2.5 py-1 rounded-full">
                      {exam.category}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center text-sm">
                    {exam._count.subjects}
                  </td>
                  <td className="px-5 py-4 text-center text-sm">
                    {exam._count.tests}
                  </td>
                  <td className="px-5 py-4 text-center text-sm">
                    {exam._count.users}
                  </td>
                  <td className="px-5 py-4 text-center">
                    <button
                      onClick={() => handleToggleActive(exam)}
                      disabled={togglingId === exam.id}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                        exam.isActive
                          ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 hover:bg-green-200"
                          : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          exam.isActive ? "bg-green-500" : "bg-gray-400"
                        }`}
                      />
                      {exam.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/exams/${exam.id}/edit`}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-400 hover:text-primary transition-colors"
                        title="Edit"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </Link>
                      <button
                        onClick={() => handleDelete(exam)}
                        disabled={deletingId === exam.id}
                        className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-600 dark:text-gray-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-500 dark:text-gray-400">
        Showing {filtered.length} of {exams.length} exams
      </div>
    </div>
  );
}
