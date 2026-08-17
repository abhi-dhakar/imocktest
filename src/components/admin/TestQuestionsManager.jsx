"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDifficultyClass, getTypeIcon } from "@/lib/constants";
import LatexRenderer from "@/components/LatexRenderer";

const PER_PAGE_OPTIONS = [10, 20, 50];

// ==================== ICONS ====================

function IconChevronDown() {
  return (
    <svg
      className="h-3 w-3"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function IconX() {
  return (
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
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

// ==================== SECTION BADGE ====================
// Shows which section a question is assigned to.
// Clicking opens inline reassign dropdown.

function SectionBadge({
  testQuestionId,
  currentSection,
  sections,
  testId,
  onAssigned,
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // No sections defined for this test — don't show badge at all
  if (!sections || sections.length === 0) return null;

  async function assignSection(sectionId) {
    setSaving(true);
    setOpen(false);
    try {
      const res = await fetch(
        `/api/admin/tests/${testId}/questions/${testQuestionId}/section`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sectionId: sectionId || null }),
        },
      );
      if (!res.ok) throw new Error("Failed to assign section");
      onAssigned();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={saving}
        title="Assign to section"
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
          currentSection
            ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
            : "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-950/50"
        } ${saving ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        {saving ? (
          <span className="h-3 w-3 border border-current border-t-transparent rounded-full animate-spin" />
        ) : currentSection ? (
          <>
            <span className="max-w-20 truncate">{currentSection.name}</span>
            <IconChevronDown />
          </>
        ) : (
          <>
            <span>Unassigned</span>
            <IconChevronDown />
          </>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg min-w-44 overflow-hidden">
            {/* Unassign option */}
            <button
              onClick={() => assignSection(null)}
              className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer ${
                !currentSection ? "font-bold text-primary" : "text-gray-500"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-amber-400 flex-shrink-0" />
              Unassigned
              {!currentSection && <span className="ml-auto">✓</span>}
            </button>

            <div className="border-t border-gray-100 dark:border-slate-800" />

            {/* Section options */}
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => assignSection(section.id)}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer ${
                  currentSection?.id === section.id
                    ? "font-bold text-primary"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <span className="truncate">{section.name}</span>
                {currentSection?.id === section.id && (
                  <span className="ml-auto text-primary">✓</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ==================== SECTION FILTER BAR ====================

function SectionFilterBar({
  sections,
  activeFilter,
  onFilter,
  unassignedCount,
}) {
  if (!sections || sections.length === 0) return null;

  const total = sections.reduce((sum, s) => sum + (s.questionCount || 0), 0);

  return (
    <div className="flex items-center gap-2 flex-wrap px-4 py-3 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
      <span className="text-xs text-gray-500 font-medium mr-1">Filter:</span>

      {/* All */}
      <button
        onClick={() => onFilter(null)}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          activeFilter === null
            ? "bg-primary text-white"
            : "bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:border-primary/50"
        }`}
      >
        All
      </button>

      {/* Unassigned */}
      {unassignedCount > 0 && (
        <button
          onClick={() => onFilter("__unassigned__")}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1 ${
            activeFilter === "__unassigned__"
              ? "bg-amber-500 text-white"
              : "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:border-amber-400"
          }`}
        >
          Unassigned
          <span
            className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
              activeFilter === "__unassigned__"
                ? "bg-white/20 text-white"
                : "bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-300"
            }`}
          >
            {unassignedCount}
          </span>
        </button>
      )}

      {/* Per-section filters */}
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => onFilter(section.id)}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1 ${
            activeFilter === section.id
              ? "bg-primary text-white"
              : "bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:border-primary/50"
          }`}
        >
          <span className="max-w-20 truncate">{section.name}</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
              activeFilter === section.id
                ? "bg-white/20 text-white"
                : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            {section.questionCount || 0}
          </span>
        </button>
      ))}
    </div>
  );
}

// ==================== UNASSIGNED WARNING ====================

function UnassignedWarning({ count, onFilter }) {
  if (count === 0) return null;
  return (
    <div className="mx-4 mt-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-3">
      <p className="text-xs text-amber-700 dark:text-amber-400">
        <strong>
          {count} question{count !== 1 ? "s" : ""}
        </strong>{" "}
        not assigned to any section. Students won&apos;t see them in any section
        tab.
      </p>
      <button
        onClick={() => onFilter("__unassigned__")}
        className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer flex-shrink-0"
      >
        Show →
      </button>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export default function TestQuestionsManager({ test }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  // ── Section state ─────────────────────────────────────
  const [sections, setSections] = useState([]);
  const [sectionsLoaded, setSectionsLoaded] = useState(false);
  const [sectionFilter, setSectionFilter] = useState(null); // null=all, "__unassigned__", or sectionId

  // ── Server-side pagination state ─────────────────────
  const [availPage, setAvailPage] = useState(1);
  const [availPerPage, setAvailPerPage] = useState(20);
  const [availTotal, setAvailTotal] = useState(0);
  const [availTotalPages, setAvailTotalPages] = useState(1);

  const currentIds = test.testQuestions.map((tq) => tq.question.id);

  // ── Load sections for this test ───────────────────────
  const loadSections = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/tests/${test.id}/sections`);
      if (!res.ok) return;
      const data = await res.json();
      setSections(data.sections || []);
    } catch (err) {
      console.error("Failed to load sections:", err);
    } finally {
      setSectionsLoaded(true);
    }
  }, [test.id]);

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  // ── Derive section lookup map ─────────────────────────
  // testQuestion.sectionId → section object
  const sectionMap = sections.reduce((acc, s) => {
    acc[s.id] = s;
    return acc;
  }, {});

  // ── Filter testQuestions by active section filter ─────
  const filteredTestQuestions = test.testQuestions.filter((tq) => {
    if (sectionFilter === null) return true;
    if (sectionFilter === "__unassigned__") return !tq.sectionId;
    return tq.sectionId === sectionFilter;
  });

  // ── Count unassigned questions (only when sections exist) ──
  const unassignedCount =
    sections.length > 0
      ? test.testQuestions.filter((tq) => !tq.sectionId).length
      : 0;

  // ── Load available questions ──────────────────────────
  async function loadAvailable({ page = 1, perPage = availPerPage } = {}) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        examId: test.examId,
        page: page.toString(),
        perPage: perPage.toString(),
      });

      if (test.subjectId) params.set("subjectId", test.subjectId);
      if (test.chapterId) params.set("chapterId", test.chapterId);
      if (test.topicId) params.set("topicId", test.topicId);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/questions/available?${params}`);

      if (!res.ok) {
        setAvailable([]);
        setAvailTotal(0);
        setAvailTotalPages(1);
        return;
      }

      const data = await res.json();
      setAvailable(data.questions || []);
      setAvailTotal(data.total || 0);
      setAvailTotalPages(data.totalPages || 1);
      setAvailPage(data.page || page);
    } catch (err) {
      console.error("Failed to load questions:", err);
      setAvailable([]);
    } finally {
      setLoading(false);
    }
  }

  // ── Add questions ─────────────────────────────────────
  async function handleAddQuestions() {
    if (selectedIds.length === 0) return;
    setAdding(true);
    try {
      const res = await fetch(`/api/admin/tests/${test.id}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionIds: selectedIds }),
      });
      if (!res.ok) throw new Error("Failed");
      setShowAdd(false);
      setSelectedIds([]);
      router.refresh();
    } catch (err) {
      alert("Failed to add questions");
    } finally {
      setAdding(false);
    }
  }

  // ── Remove question ───────────────────────────────────
  async function handleRemove(questionId) {
    if (!confirm("Remove this question from the test?")) return;
    setRemovingId(questionId);
    try {
      const res = await fetch(
        `/api/admin/tests/${test.id}/questions/${questionId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to remove");
    } finally {
      setRemovingId(null);
    }
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const filteredAvailable = available.filter((q) => !currentIds.includes(q.id));

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* ── Header ── */}
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold">Questions in this test</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {test.testQuestions.length} of {test.totalQuestions} added
            {(test.subjectId || test.chapterId || test.topicId) && (
              <span className="ml-2 text-primary">
                • Filtered to test scope
              </span>
            )}
            {sections.length > 0 && (
              <span className="ml-2 text-gray-400">
                · {sections.length} section{sections.length !== 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => {
            const willShow = !showAdd;
            setShowAdd(willShow);
            if (willShow) loadAvailable({ page: 1 });
          }}
          className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer"
        >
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Questions
        </button>
      </div>

      {/* ── Add Questions Panel ── */}
      {showAdd && (
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-primary/5">
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadAvailable({ page: 1 })}
              placeholder="Search questions..."
              className="flex-1 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <button
              onClick={() => loadAvailable({ page: 1 })}
              className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Search
            </button>
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Show:</span>
              <select
                value={availPerPage}
                onChange={(e) => {
                  const newPer = parseInt(e.target.value, 10);
                  setAvailPerPage(newPer);
                  loadAvailable({ page: 1, perPage: newPer });
                }}
                className="px-2 py-1 rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium cursor-pointer"
              >
                {PER_PAGE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span>per page</span>
            </div>
            {availTotal > 0 && (
              <span className="text-xs text-gray-500">
                {availTotal} questions available
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Loading...
            </div>
          ) : filteredAvailable.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-2">🔍</div>
              <p className="text-sm text-gray-500">
                {available.length === 0
                  ? "No available questions."
                  : "All questions on this page are already added."}{" "}
                <Link
                  href="/admin/questions/new"
                  className="text-primary hover:underline"
                >
                  Create new question
                </Link>
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto space-y-2 mb-3">
                {filteredAvailable.map((q) => (
                  <label
                    key={q.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedIds.includes(q.id)
                        ? "border-primary bg-primary/10"
                        : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:border-primary/50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(q.id)}
                      onChange={() => toggleSelect(q.id)}
                      className="mt-1 h-4 w-4 rounded cursor-pointer"
                    />
                    <span className="text-lg">{getTypeIcon(q.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium line-clamp-2">
                        <LatexRenderer text={q.text} />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${getDifficultyClass(q.difficulty)}`}
                        >
                          {q.difficulty}
                        </span>
                        <span>
                          {q.topic?.chapter?.subject?.name || "—"} ›{" "}
                          {q.topic?.name || "—"}
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              {/* Pagination */}
              {availTotalPages > 1 && (
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-slate-800 mb-3">
                  <div className="text-xs text-gray-500">
                    Page {availPage} of {availTotalPages}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => loadAvailable({ page: availPage - 1 })}
                      disabled={availPage <= 1 || loading}
                      className="px-2.5 py-1 text-xs rounded-md border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      ← Prev
                    </button>
                    <span className="text-xs font-medium px-3 text-gray-600 dark:text-gray-300">
                      {availPage} / {availTotalPages}
                    </span>
                    <button
                      onClick={() => loadAvailable({ page: availPage + 1 })}
                      disabled={availPage >= availTotalPages || loading}
                      className="px-2.5 py-1 text-xs rounded-md border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {selectedIds.length > 0 && (
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-200 dark:border-slate-700">
                  <div className="text-sm">
                    <strong>{selectedIds.length}</strong> question
                    {selectedIds.length > 1 ? "s" : ""} selected
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedIds([])}
                      className="px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleAddQuestions}
                      disabled={adding}
                      className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50 cursor-pointer"
                    >
                      {adding
                        ? "Adding..."
                        : `Add ${selectedIds.length} question${selectedIds.length > 1 ? "s" : ""}`}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Unassigned Warning (sections exist + some unassigned) ── */}
      {sectionsLoaded && sections.length > 0 && !showAdd && (
        <UnassignedWarning
          count={unassignedCount}
          onFilter={setSectionFilter}
        />
      )}

      {/* ── Section Filter Bar ── */}
      {sectionsLoaded &&
        sections.length > 0 &&
        test.testQuestions.length > 0 && (
          <SectionFilterBar
            sections={sections}
            activeFilter={sectionFilter}
            onFilter={setSectionFilter}
            unassignedCount={unassignedCount}
          />
        )}

      {/* ── Current Questions ── */}
      {test.testQuestions.length === 0 ? (
        <div className="p-16 text-center">
          <div className="text-4xl mb-3">❓</div>
          <h3 className="font-bold text-lg mb-2">No questions added yet</h3>
          <p className="text-sm text-gray-500 mb-4">
            Add questions from the question bank to build your test
          </p>
          <button
            onClick={() => {
              setShowAdd(true);
              loadAvailable({ page: 1 });
            }}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Add Questions
          </button>
        </div>
      ) : filteredTestQuestions.length === 0 ? (
        // Empty state for active filter
        <div className="p-12 text-center">
          <div className="text-3xl mb-3">🔍</div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            {sectionFilter === "__unassigned__"
              ? "All questions are assigned to sections. Great!"
              : `No questions in this section yet.`}
          </p>
          <button
            onClick={() => setSectionFilter(null)}
            className="text-sm text-primary hover:underline cursor-pointer"
          >
            ← Show all questions
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {filteredTestQuestions.map((tq, index) => {
            const q = tq.question;
            const questionSection = tq.sectionId
              ? sectionMap[tq.sectionId]
              : null;

            // Global index (for numbering when no filter active)
            const globalIndex = sectionFilter
              ? test.testQuestions.findIndex((t) => t.id === tq.id)
              : index;

            return (
              <div
                key={tq.id}
                className="p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-slate-800/30"
              >
                {/* Question number */}
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                  {globalIndex + 1}
                </div>

                {/* Type icon */}
                <span className="text-lg flex-shrink-0 mt-0.5">
                  {getTypeIcon(q.type)}
                </span>

                {/* Question content */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium line-clamp-2">
                    <LatexRenderer text={q.text} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${getDifficultyClass(q.difficulty)}`}
                    >
                      {q.difficulty}
                    </span>
                    <span>
                      +{q.positiveMarks} / -{q.negativeMarks}
                    </span>
                    <span>•</span>
                    <span>
                      {q.topic?.chapter?.subject?.name || "—"} ›{" "}
                      {q.topic?.name || "—"}
                    </span>

                    {/* ── Section badge ── */}
                    <SectionBadge
                      testQuestionId={tq.id}
                      currentSection={questionSection}
                      sections={sections}
                      testId={test.id}
                      onAssigned={() => {
                        // Refresh page to get updated sectionId on testQuestions
                        router.refresh();
                        // Also refresh section counts
                        loadSections();
                      }}
                    />
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => handleRemove(q.id)}
                  disabled={removingId === q.id}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 disabled:opacity-50 cursor-pointer flex-shrink-0"
                >
                  <IconX />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Filter active footer ── */}
      {sectionFilter !== null && filteredTestQuestions.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Showing {filteredTestQuestions.length} of{" "}
            {test.testQuestions.length} questions
          </p>
          <button
            onClick={() => setSectionFilter(null)}
            className="text-xs text-primary hover:underline cursor-pointer font-medium"
          >
            Clear filter
          </button>
        </div>
      )}
    </div>
  );
}
