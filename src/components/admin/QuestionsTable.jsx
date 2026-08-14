"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  QUESTION_TYPES,
  DIFFICULTY_LEVELS,
  getDifficultyClass,
  getTypeIcon,
} from "@/lib/constants";
import CloudinaryImage from "../CloudinaryImage";
import LatexRenderer from "@/components/LatexRenderer";

const PER_PAGE_OPTIONS = [10, 20, 50, 100];

export default function QuestionsTable({
  questions,
  total,
  page,
  perPage,
  exams,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [examId, setExamId] = useState(searchParams.get("examId") || "");
  const [type, setType] = useState(searchParams.get("type") || "");
  const [difficulty, setDifficulty] = useState(
    searchParams.get("difficulty") || "",
  );
  const [deletingId, setDeletingId] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  // ── URL helper ─────────────────────────────────────
  const buildUrl = (updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, value.toString());
      }
    });
    return `/admin/questions?${params.toString()}`;
  };

  const updateFilters = (updates) => {
    router.push(buildUrl({ ...updates, page: "1" }));
  };

  const goToPage = (p) => {
    if (p < 1 || p > totalPages || p === page) return;
    router.push(buildUrl({ page: p.toString() }));
  };

  const changePerPage = (newPerPage) => {
    router.push(buildUrl({ perPage: newPerPage.toString(), page: "1" }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilters({ search });
  };

  const handleDelete = async (question) => {
    const plainText = question.text
      .replace(/\$\$[\s\S]*?\$\$/g, "[math]")
      .replace(/\$[^$\n]+?\$/g, "[math]")
      .slice(0, 100);

    if (
      !confirm(
        `Delete this question?\n\n"${plainText}..."\n\nThis cannot be undone.`,
      )
    )
      return;

    setDeletingId(question.id);
    try {
      const res = await fetch(`/api/admin/questions/${question.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to delete");
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = search || examId || type || difficulty;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* ── Filters ─────────────────────────────────── */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-800 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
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
              placeholder="Search question text or tags..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:border-primary text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={examId}
            onChange={(e) => {
              setExamId(e.target.value);
              updateFilters({ examId: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Exams</option>
            {exams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              updateFilters({ type: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Types</option>
            {QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.icon} {t.label}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              updateFilters({ difficulty: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Difficulties</option>
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setExamId("");
                setType("");
                setDifficulty("");
                router.push("/admin/questions");
              }}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ── Table ───────────────────────────────────── */}
      {questions.length === 0 ? (
        <div className="p-16 text-center">
          <div className="text-4xl mb-3">❓</div>
          <h3 className="font-bold text-lg mb-2">
            {hasFilters
              ? "No questions match your filters"
              : "No questions yet"}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {hasFilters
              ? "Try adjusting your search or filters"
              : "Start building your question bank"}
          </p>
          {!hasFilters && (
            <Link
              href="/admin/questions/new"
              className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl"
            >
              Create First Question
            </Link>
          )}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {questions.map((q) => (
            <div
              key={q.id}
              className="p-4 hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="text-2xl flex-shrink-0 mt-1">
                  {getTypeIcon(q.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm mb-2 line-clamp-2">
                    <LatexRenderer text={q.text} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${getDifficultyClass(q.difficulty)}`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="text-gray-500">
                      +{q.positiveMarks} / -{q.negativeMarks}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500 truncate">
                      <CloudinaryImage
                        src={q.topic.chapter.subject.exam.icon}
                        alt={q.topic.chapter.subject.exam.name}
                        width={18}
                        height={18}
                        type="exam"
                        className="inline-block mr-1"
                      />
                      {q.topic.chapter.subject.exam.name} ›{" "}
                      {q.topic.chapter.subject.name} › {q.topic.chapter.name} ›{" "}
                      {q.topic.name}
                    </span>
                  </div>

                  {q.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {q.tags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {q.tags.length > 5 && (
                        <span className="text-xs text-gray-400">
                          +{q.tags.length - 5} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <Link
                    href={`/admin/questions/${q.id}/edit`}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 hover:text-primary"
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
                    onClick={() => handleDelete(q)}
                    disabled={deletingId === q.id}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 disabled:opacity-50 cursor-pointer"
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
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Pagination Footer ───────────────────────── */}
      {total > 0 && (
        <PaginationFooter
          page={page}
          perPage={perPage}
          total={total}
          totalPages={totalPages}
          onPageChange={goToPage}
          onPerPageChange={changePerPage}
        />
      )}
    </div>
  );
}

// ==================== PAGINATION FOOTER ====================

function PaginationFooter({
  page,
  perPage,
  total,
  totalPages,
  onPageChange,
  onPerPageChange,
}) {
  const startItem = (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, total);

  return (
    <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
      {/* Left: showing X-Y of Z */}
      <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
        <span>
          Showing{" "}
          <strong className="text-gray-700 dark:text-gray-300">
            {startItem}
          </strong>
          –
          <strong className="text-gray-700 dark:text-gray-300">
            {endItem}
          </strong>{" "}
          of{" "}
          <strong className="text-gray-700 dark:text-gray-300">{total}</strong>
        </span>

        {/* Per-page selector */}
        <div className="flex items-center gap-1.5">
          <span>Show:</span>
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(parseInt(e.target.value, 10))}
            className="px-2 py-1 rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium cursor-pointer"
          >
            {PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: page navigation */}
      {totalPages > 1 && (
        <PageNumbers
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

// ==================== PAGE NUMBERS ====================

function PageNumbers({ page, totalPages, onPageChange }) {
  // Build array of page numbers to show
  // Pattern: 1 ... 4 5 [6] 7 8 ... 20
  const getPageList = () => {
    const pages = [];
    const delta = 1; // pages to show on each side of current

    if (totalPages <= 7) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Always show first page
      pages.push(1);

      // Left ellipsis?
      if (page - delta > 2) pages.push("...");

      // Pages around current
      const start = Math.max(2, page - delta);
      const end = Math.min(totalPages - 1, page + delta);
      for (let i = start; i <= end; i++) pages.push(i);

      // Right ellipsis?
      if (page + delta < totalPages - 1) pages.push("...");

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const pageList = getPageList();

  return (
    <div className="flex items-center gap-1">
      {/* Previous */}
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        aria-label="Previous page"
      >
        ←
      </button>

      {/* Page numbers */}
      {pageList.map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="px-2 text-xs text-gray-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`min-w-[32px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              p === page
                ? "bg-primary text-white"
                : "border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            {p}
          </button>
        ),
      )}

      {/* Next */}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        aria-label="Next page"
      >
        →
      </button>
    </div>
  );
}
