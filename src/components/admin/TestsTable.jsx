"use client";

import { useState, useRef, useEffect } from "react";
import CloudinaryImage from "@/components/CloudinaryImage";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  TEST_TYPES,
  ACCESS_TYPES,
  TEST_STATUS,
  getTestStatusClass,
} from "@/lib/constants";

const PER_PAGE_OPTIONS = [10, 20, 50, 100];

export default function TestsTable({ tests, total, page, perPage, exams }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [examId, setExamId] = useState(searchParams.get("examId") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [testType, setTestType] = useState(searchParams.get("testType") || "");
  const [accessType, setAccessType] = useState(
    searchParams.get("accessType") || "",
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
    return `/admin/tests?${params.toString()}`;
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

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilters({ search });
  };

  const handleDelete = async (test) => {
    if (
      !confirm(
        `Delete "${test.title}"?\n\nThis will also delete all attempts. This cannot be undone.`,
      )
    )
      return;

    setDeletingId(test.id);
    try {
      const res = await fetch(`/api/admin/tests/${test.id}`, {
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

  const handleStatusChange = async (test, newStatus) => {
    try {
      const res = await fetch(`/api/admin/tests/${test.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const hasFilters = search || examId || status || accessType || testType;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-800 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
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
              placeholder="Search by test title..."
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
          <ExamDropdown
            exams={exams}
            selectedExamId={examId}
            onSelect={(id) => {
              setExamId(id);
              updateFilters({ examId: id });
            }}
          />

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              updateFilters({ status: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Status</option>
            {TEST_STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={testType}
            onChange={(e) => {
              setTestType(e.target.value);
              updateFilters({ testType: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Types</option>
            {TEST_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            value={accessType}
            onChange={(e) => {
              setAccessType(e.target.value);
              updateFilters({ accessType: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Access</option>
            {ACCESS_TYPES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.icon} {a.label}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setExamId("");
                setStatus("");
                setTestType("");
                setAccessType("");
                router.push("/admin/tests");
              }}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Tests */}
      {tests.length === 0 ? (
        <div className="p-16 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/staticIcons/test.webp"
            alt="No tests"
            className="mx-auto mb-4 w-24 h-24 opacity-50"
          />
          <h3 className="font-bold text-lg mb-2">
            {hasFilters ? "No tests match filters" : "No tests yet"}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {hasFilters
              ? "Try adjusting your filters"
              : "Create your first mock test"}
          </p>
          {!hasFilters && (
            <Link
              href="/admin/tests/new"
              className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl"
            >
              Create First Test
            </Link>
          )}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {tests.map((test) => {
            const testType = TEST_TYPES.find((t) => t.value === test.testType);
            return (
              <div
                key={test.id}
                className="p-4 hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="text-2xl flex-shrink-0 mt-1">
                    <CloudinaryImage
                      src={testType?.icon}
                      alt={testType?.label}
                      width={40}
                      height={40}
                      type="exam"
                      className="rounded-md"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/admin/tests/${test.id}`}
                        className="font-bold text-base hover:text-primary transition-colors"
                      >
                        {test.title}
                      </Link>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getTestStatusClass(test.status)}`}
                      >
                        {test.status}
                      </span>
                      {test.accessType === "PREMIUM" && (
                        <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
                          ⭐ PREMIUM
                        </span>
                      )}
                      {test.level && (
                        <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          <CloudinaryImage
                            src={test.level.badge}
                            alt={`Level ${test.level.number}`}
                            width={20}
                            height={20}
                            type="level"
                            className="inline-block mr-1"
                          />
                          Level {test.level.number}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-2">
                      <span className="flex items-center gap-2">
                        <CloudinaryImage
                          src={test.exam.icon}
                          alt={test.exam.name}
                          width={20}
                          height={20}
                          type="exam"
                          className="rounded-sm"
                        />
                        <span>{test.exam.name}</span>
                      </span>
                      <span>•</span>
                      <span>{testType?.label}</span>
                      <span>•</span>
                      <span>{test._count.testQuestions} questions</span>
                      <span>•</span>
                      <span>{test.duration} min</span>
                      <span>•</span>
                      <span>{test.totalMarks} marks</span>
                      {test._count.testAttempts > 0 && (
                        <>
                          <span>•</span>
                          <span>{test._count.testAttempts} attempts</span>
                        </>
                      )}
                    </div>

                    {test.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-1">
                        {test.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {test.status === "DRAFT" && (
                      <button
                        onClick={() => handleStatusChange(test, "PUBLISHED")}
                        className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                        title="Publish"
                      >
                        Publish
                      </button>
                    )}
                    {test.status === "PUBLISHED" && (
                      <button
                        onClick={() => handleStatusChange(test, "DRAFT")}
                        className="text-xs bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                        title="Unpublish"
                      >
                        Unpublish
                      </button>
                    )}
                    <Link
                      href={`/admin/tests/${test.id}`}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 hover:text-primary"
                      title="Manage"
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
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    </Link>
                    <Link
                      href={`/admin/tests/${test.id}/edit`}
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
                      onClick={() => handleDelete(test)}
                      disabled={deletingId === test.id}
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
            );
          })}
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
  const getPageList = () => {
    const pages = [];
    const delta = 1;

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page - delta > 2) pages.push("...");

      const start = Math.max(2, page - delta);
      const end = Math.min(totalPages - 1, page + delta);
      for (let i = start; i <= end; i++) pages.push(i);

      if (page + delta < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  const pageList = getPageList();

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        aria-label="Previous page"
      >
        ←
      </button>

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

// ==================== EXAM DROPDOWN ====================

function ExamDropdown({ exams = [], selectedExamId, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleDoc(e) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", handleDoc);
    return () => document.removeEventListener("click", handleDoc);
  }, []);

  const selected = exams.find((e) => e.id === selectedExamId);

  return (
    <div className="relative w-64" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
      >
        <div className="flex items-center gap-3 truncate">
          <span className="flex-shrink-0">
            {selected ? (
              <CloudinaryImage
                src={selected.icon}
                alt={selected.name}
                width={24}
                height={24}
                type="exam"
                className="rounded-md"
              />
            ) : (
              <span className="text-gray-400 text-sm">All Exams</span>
            )}
          </span>
          <span className="truncate">{selected ? selected.name : ""}</span>
        </div>
        <span className="text-gray-400">▾</span>
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-lg max-h-60 overflow-auto">
          <button
            type="button"
            onClick={() => {
              onSelect("");
              setOpen(false);
            }}
            className={`w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800 ${
              !selectedExamId ? "bg-primary/5 text-primary" : ""
            }`}
          >
            <span className="text-sm">All Exams</span>
          </button>
          {exams.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                onSelect(e.id);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800 ${
                selectedExamId === e.id ? "bg-primary/5 text-primary" : ""
              }`}
            >
              <CloudinaryImage
                src={e.icon}
                alt={e.name}
                width={24}
                height={24}
                type="exam"
                className="rounded-md flex-shrink-0"
              />
              <span className="truncate text-sm">{e.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
