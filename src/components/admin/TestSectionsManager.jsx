"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  testTypeHasSections,
  getSectionDisplayName,
  formatSectionDuration,
  validateSections,
  SECTION_SWITCHING_MODES,
} from "@/lib/constants";

// ==================== ICONS ====================

function IconPlus() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function IconTrash() {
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
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  );
}

function IconEdit() {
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
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

function IconGrip() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
    </svg>
  );
}

function IconChevronDown({ open }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// ==================== EMPTY STATE ====================

function EmptyState({ onAdd }) {
  return (
    <div className="p-16 text-center">
      <div className="text-5xl mb-4">📋</div>
      <h3 className="font-bold text-lg mb-2">No sections yet</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
        Sections let students navigate between Physics, Chemistry, and Math
        during the exam. Add at least one section to get started.
      </p>
      <button
        onClick={onAdd}
        className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 cursor-pointer"
      >
        <IconPlus />
        Add First Section
      </button>
    </div>
  );
}

// ==================== SECTION FORM (inline) ====================

function SectionForm({ initial, subjects, onSave, onCancel, saving }) {
  const [name, setName] = useState(initial?.name || "");
  const [subjectId, setSubjectId] = useState(initial?.subjectId || "");
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [targetQuestionCount, setTargetQuestionCount] = useState(
    initial?.targetQuestionCount ?? 0,
  );
  // Track if user typed a custom name (don't auto-fill after that)
  const [nameTouched, setNameTouched] = useState(!!initial?.name);

  function handleSubjectChange(e) {
    const sid = e.target.value;
    setSubjectId(sid);
    // Auto-fill name from subject name if user hasn't typed a custom name
    if (!nameTouched && sid) {
      const subject = subjects.find((s) => s.id === sid);
      if (subject) setName(subject.name);
    }
    if (!sid && !nameTouched) setName("");
  }

  function handleNameChange(e) {
    setName(e.target.value);
    setNameTouched(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    onSave({
      name: trimmedName,
      subjectId: subjectId || null,
      duration: duration !== "" ? Number(duration) : null,
      targetQuestionCount: Number(targetQuestionCount) || 0,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Subject picker */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Subject{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <select
            value={subjectId}
            onChange={handleSubjectChange}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary cursor-pointer"
          >
            <option value="">— Custom name only —</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Section name */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Section Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={handleNameChange}
            placeholder="e.g., Physics, Section A..."
            required
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        {/* Target question count */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Target Questions
          </label>
          <input
            type="number"
            min={0}
            value={targetQuestionCount}
            onChange={(e) => setTargetQuestionCount(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <p className="text-xs text-gray-400 mt-1">
            Admin target (not enforced)
          </p>
        </div>

        {/* Advisory duration */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Advisory Duration{" "}
            <span className="font-normal text-gray-400">(minutes)</span>
          </label>
          <input
            type="number"
            min={1}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g., 60"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <p className="text-xs text-gray-400 mt-1">
            Guide only — total test time enforced
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-xl disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          {saving ? (
            <>
              <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <IconCheck />
              {initial ? "Save Changes" : "Add Section"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// ==================== SINGLE SECTION ROW ====================

function SectionRow({
  section,
  index,
  subjects,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  editing,
  onSaveEdit,
  onCancelEdit,
  saving,
}) {
  const [open, setOpen] = useState(false);

  // Progress bar: actual vs target questions
  const target = section.targetQuestionCount || 0;
  const actual = section.questionCount || 0;
  const progress = target > 0 ? Math.min((actual / target) * 100, 100) : 0;
  const isMet = target > 0 && actual >= target;

  return (
    <div className="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden">
      {/* Row header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-900">
        {/* Drag handle / order controls */}
        <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            title="Move up"
            className="p-0.5 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg
              className="h-3 w-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span className="text-xs font-bold text-gray-400">{index + 1}</span>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            title="Move down"
            className="p-0.5 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg
              className="h-3 w-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Section info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm">
              {getSectionDisplayName(section)}
            </span>
            {section.subject && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                {section.subject.name}
              </span>
            )}
            {section.duration && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-medium">
                ⏱ {formatSectionDuration(section.duration)}
              </span>
            )}
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {actual} question{actual !== 1 ? "s" : ""}
              {target > 0 && (
                <span
                  className={
                    isMet
                      ? "text-green-600 dark:text-green-400 font-semibold"
                      : "text-gray-400"
                  }
                >
                  {" "}
                  / {target} target
                </span>
              )}
            </span>
            {section.totalMarks > 0 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {section.totalMarks} marks
              </span>
            )}
          </div>

          {/* Progress bar (only when target is set) */}
          {target > 0 && (
            <div className="mt-2 h-1.5 w-full max-w-48 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isMet ? "bg-green-500" : "bg-primary"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => {
              setOpen((v) => !v);
              onEdit();
            }}
            title="Edit section"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 hover:text-primary cursor-pointer transition-colors"
          >
            <IconEdit />
          </button>
          <button
            onClick={onDelete}
            title="Delete section"
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 cursor-pointer transition-colors"
          >
            <IconTrash />
          </button>
          <button
            onClick={() => {
              setOpen((v) => !v);
              if (!editing) onEdit();
            }}
            title="Expand"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 cursor-pointer transition-colors"
          >
            <IconChevronDown open={editing} />
          </button>
        </div>
      </div>

      {/* Inline edit form */}
      {editing && (
        <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
          <SectionForm
            initial={section}
            subjects={subjects}
            onSave={onSaveEdit}
            onCancel={onCancelEdit}
            saving={saving}
          />
        </div>
      )}
    </div>
  );
}

// ==================== SWITCHING MODE TOGGLE ====================

function SwitchingModeToggle({ value, onChange, saving }) {
  return (
    <div className="flex gap-2">
      {SECTION_SWITCHING_MODES.map((mode) => (
        <button
          key={String(mode.value)}
          onClick={() => onChange(mode.value)}
          disabled={saving}
          className={`flex-1 flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
            value === mode.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-500 hover:border-primary/40"
          }`}
        >
          <span className="text-lg">{mode.icon}</span>
          <span>{mode.label}</span>
          <span className="font-normal text-gray-400 dark:text-gray-500 text-center leading-tight hidden sm:block">
            {mode.description}
          </span>
        </button>
      ))}
    </div>
  );
}

// ==================== SUMMARY STRIP ====================

function SectionsSummary({ sections, totalQuestions, totalMarks }) {
  const assignedCount = sections.reduce(
    (sum, s) => sum + (s.questionCount || 0),
    0,
  );
  const unassigned = totalQuestions - assignedCount;
  const assignedMarks = sections.reduce(
    (sum, s) => sum + (s.totalMarks || 0),
    0,
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
      <div className="text-center">
        <div className="text-xl font-bold text-primary">{sections.length}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">Sections</div>
      </div>
      <div className="text-center">
        <div className="text-xl font-bold">{assignedCount}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Assigned Qs
        </div>
      </div>
      <div className="text-center">
        <div
          className={`text-xl font-bold ${unassigned > 0 ? "text-amber-600 dark:text-amber-400" : "text-green-600 dark:text-green-400"}`}
        >
          {unassigned}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Unassigned Qs
        </div>
      </div>
      <div className="text-center">
        <div className="text-xl font-bold">{assignedMarks}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Assigned Marks
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export default function TestSectionsManager({ test, subjects = [] }) {
  const router = useRouter();

  // ── State ────────────────────────────────────────────
  const [sections, setSections] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [meta, setMeta] = useState(null);

  // UI state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // sectionId being edited
  const [savingId, setSavingId] = useState(null); // sectionId being saved
  const [savingNew, setSavingNew] = useState(false);
  const [savingSwitch, setSavingSwitch] = useState(false);
  const [allowSectionSwitching, setAllowSectionSwitching] = useState(
    test.allowSectionSwitching ?? true,
  );

  // Error / success toast
  const [toast, setToast] = useState(null); // { type: 'success'|'error', msg }

  // ── Guard: only render for supported test types ──────
  const hasSections = testTypeHasSections(test.testType);

  // ── Helpers ──────────────────────────────────────────
  function showToast(type, msg) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  // ── Load sections ─────────────────────────────────────
  const loadSections = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/tests/${test.id}/sections`);
      if (!res.ok) throw new Error("Failed to load sections");
      const data = await res.json();
      setSections(data.sections || []);
      setMeta(data.meta || null);
    } catch (err) {
      showToast("error", "Failed to load sections");
    } finally {
      setLoadingInitial(false);
    }
  }, [test.id]);

  useEffect(() => {
    if (hasSections) loadSections();
    else setLoadingInitial(false);
  }, [hasSections, loadSections]);

  // ── Create section ────────────────────────────────────
  async function handleCreate(formData) {
    setSavingNew(true);
    try {
      const res = await fetch(`/api/admin/tests/${test.id}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create section");
      }
      const data = await res.json();
      setSections((prev) => [...prev, data.section]);
      setShowAddForm(false);
      showToast("success", `Section "${data.section.name}" created`);
      router.refresh();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setSavingNew(false);
    }
  }

  // ── Update section ────────────────────────────────────
  async function handleUpdate(sectionId, formData) {
    setSavingId(sectionId);
    try {
      const res = await fetch(
        `/api/admin/tests/${test.id}/sections/${sectionId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update section");
      }
      const data = await res.json();
      setSections((prev) =>
        prev.map((s) => (s.id === sectionId ? data.section : s)),
      );
      setEditingId(null);
      showToast("success", `Section "${data.section.name}" updated`);
      router.refresh();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setSavingId(null);
    }
  }

  // ── Delete section ────────────────────────────────────
  async function handleDelete(section) {
    const confirmed = confirm(
      `Delete section "${section.name}"?\n\nQuestions assigned to this section will become unassigned — they won't be removed from the test.`,
    );
    if (!confirmed) return;

    setSavingId(section.id);
    try {
      const res = await fetch(
        `/api/admin/tests/${test.id}/sections/${section.id}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete section");
      }
      setSections((prev) => prev.filter((s) => s.id !== section.id));
      if (editingId === section.id) setEditingId(null);
      showToast("success", `Section "${section.name}" deleted`);
      router.refresh();
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setSavingId(null);
    }
  }

  // ── Reorder: move up / move down ─────────────────────
  async function handleMove(index, direction) {
    const newSections = [...sections];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newSections.length) return;

    // Swap in local state immediately for snappy UX
    [newSections[index], newSections[swapIndex]] = [
      newSections[swapIndex],
      newSections[index],
    ];
    setSections(newSections);

    // Build order payload
    const orderPayload = newSections.map((s, i) => ({
      id: s.id,
      order: i + 1,
    }));

    try {
      const res = await fetch(`/api/admin/tests/${test.id}/sections`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: orderPayload }),
      });
      if (!res.ok) throw new Error("Failed to reorder");
      // Update local section order values to match DB
      setSections((prev) => prev.map((s, i) => ({ ...s, order: i + 1 })));
    } catch (err) {
      showToast("error", "Failed to save new order");
      // Revert
      loadSections();
    }
  }

  // ── Toggle section switching mode ─────────────────────
  async function handleSwitchingChange(newValue) {
    setSavingSwitch(true);
    const prev = allowSectionSwitching;
    setAllowSectionSwitching(newValue); // optimistic
    try {
      const res = await fetch(`/api/admin/tests/${test.id}/sections`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowSectionSwitching: newValue }),
      });
      if (!res.ok) throw new Error("Failed to update switching mode");
      showToast(
        "success",
        newValue ? "Free switching enabled" : "Sequential mode enabled",
      );
      router.refresh();
    } catch (err) {
      setAllowSectionSwitching(prev); // revert
      showToast("error", err.message);
    } finally {
      setSavingSwitch(false);
    }
  }

  // ── Guard: unsupported test type ─────────────────────
  if (!hasSections) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center">
        <div className="text-4xl mb-3">📄</div>
        <h3 className="font-bold text-lg mb-1">Sections not applicable</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <strong>{test.testType}</strong> tests use a single implicit section.
          Sections are supported for Full Mock, Previous Year, Sectional, and
          Custom tests.
        </p>
      </div>
    );
  }

  // ── Loading skeleton ──────────────────────────────────
  if (loadingInitial) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-slate-800">
          <div className="h-5 w-40 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3 w-24 bg-gray-100 dark:bg-slate-800 rounded animate-pulse mt-2" />
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 bg-gray-100 dark:bg-slate-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* ── Toast ── */}
      {toast && (
        <div
          className={`mx-4 mt-4 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800"
          }`}
        >
          <span>{toast.type === "success" ? "✓" : "✕"}</span>
          {toast.msg}
        </div>
      )}

      {/* ── Header ── */}
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold">Test Sections</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {sections.length === 0
              ? "No sections defined — test runs as single section"
              : `${sections.length} section${sections.length !== 1 ? "s" : ""} defined`}
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddForm((v) => !v);
            setEditingId(null);
          }}
          className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
        >
          <IconPlus />
          Add Section
        </button>
      </div>

      {/* ── Summary strip (only when sections exist) ── */}
      {sections.length > 0 && (
        <SectionsSummary
          sections={sections}
          totalQuestions={test.totalQuestions}
          totalMarks={test.totalMarks}
        />
      )}

      {/* ── Add section form ── */}
      {showAddForm && (
        <div className="border-b border-gray-100 dark:border-slate-800 bg-primary/5">
          <div className="px-4 pt-4 pb-0">
            <h4 className="text-sm font-bold text-primary mb-3 flex items-center gap-2">
              <IconPlus />
              New Section
            </h4>
          </div>
          <SectionForm
            subjects={subjects}
            onSave={handleCreate}
            onCancel={() => setShowAddForm(false)}
            saving={savingNew}
          />
        </div>
      )}

      {/* ── Section list ── */}
      {sections.length === 0 && !showAddForm ? (
        <EmptyState onAdd={() => setShowAddForm(true)} />
      ) : (
        <div className="p-4 space-y-2">
          {sections.map((section, index) => (
            <SectionRow
              key={section.id}
              section={section}
              index={index}
              subjects={subjects}
              isFirst={index === 0}
              isLast={index === sections.length - 1}
              editing={editingId === section.id}
              saving={savingId === section.id}
              onEdit={() =>
                setEditingId((prev) =>
                  prev === section.id ? null : section.id,
                )
              }
              onCancelEdit={() => setEditingId(null)}
              onSaveEdit={(formData) => handleUpdate(section.id, formData)}
              onDelete={() => handleDelete(section)}
              onMoveUp={() => handleMove(index, "up")}
              onMoveDown={() => handleMove(index, "down")}
            />
          ))}
        </div>
      )}

      {/* ── Section switching mode ── */}
      {sections.length > 1 && (
        <div className="p-4 border-t border-gray-100 dark:border-slate-800">
          <div className="mb-3">
            <h4 className="text-sm font-bold mb-0.5">Navigation Mode</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              How students move between sections during the exam
            </p>
          </div>
          <SwitchingModeToggle
            value={allowSectionSwitching}
            onChange={handleSwitchingChange}
            saving={savingSwitch}
          />
          {savingSwitch && (
            <p className="text-xs text-gray-400 mt-2 text-center">Saving...</p>
          )}
        </div>
      )}

      {/* ── Info footer ── */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-100 dark:border-slate-800">
        <p className="text-xs text-gray-400 dark:text-gray-500 flex items-start gap-1.5">
          <span className="text-base leading-none">💡</span>
          <span>
            After defining sections, go to{" "}
            <strong className="text-gray-600 dark:text-gray-300">
              Questions
            </strong>{" "}
            tab to assign each question to a section. Unassigned questions are
            still part of the test but won&apos;t appear in any section tab for
            students.
          </span>
        </p>
      </div>
    </div>
  );
}
