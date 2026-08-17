"use client";

import { useState, useEffect, useRef } from "react";
import CloudinaryImage from "../CloudinaryImage";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TEST_TYPES,
  ACCESS_TYPES,
  getTestScopeFields,
  testTypeNeedsScope,
  testTypeHasSections,
  SECTION_SWITCHING_MODES,
} from "@/lib/constants";

function slugify(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" +
    Date.now().toString(36).slice(-4)
  );
}

export default function TestForm({ test, exams }) {
  const router = useRouter();
  const isEdit = !!test;

  const [formData, setFormData] = useState({
    title: test?.title || "",
    slug: test?.slug || "",
    description: test?.description || "",
    instructions:
      test?.instructions ||
      "1. This test has a time limit. Do not refresh the page.\n2. Each question carries specified positive and negative marks.\n3. You can mark questions for review and come back later.\n4. Click submit when you finish or when time runs out.",
    examId: test?.examId || "",
    levelId: test?.levelId || "",
    testType: test?.testType || "FULL_MOCK",
    accessType: test?.accessType || "FREE",
    // ── scope fields ──
    subjectId: test?.subjectId || "",
    chapterId: test?.chapterId || "",
    topicId: test?.topicId || "",
    // ── section fields ──
    allowSectionSwitching: test?.allowSectionSwitching ?? true,
    // ──
    duration: test?.duration || 60,
    totalMarks: test?.totalMarks || 100,
    totalQuestions: test?.totalQuestions || 25,
    passingMarks: test?.passingMarks || 40,
    maxAttempts: test?.maxAttempts || 0,
    language: test?.language || "English",
    isRandomized: test?.isRandomized ?? false,
    showResultsAfter: test?.showResultsAfter ?? true,
  });

  const [levels, setLevels] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Which scope fields are required by current testType ──
  const scopeFields = getTestScopeFields(formData.testType);
  const showSubject = scopeFields.includes("subject");
  const showChapter = scopeFields.includes("chapter");
  const showTopic = scopeFields.includes("topic");

  // ── Does this test type support sections? ────────────
  const showSectionSwitching = testTypeHasSections(formData.testType);

  // ── Fetch levels when exam changes ───────────────────
  useEffect(() => {
    if (!formData.examId) {
      setLevels([]);
      return;
    }
    fetch(`/api/admin/exams/${formData.examId}/levels`)
      .then((r) => r.json())
      .then((d) => setLevels(d.levels || []));
  }, [formData.examId]);

  // ── Fetch subjects when exam changes ─────────────────
  useEffect(() => {
    if (!formData.examId) {
      setSubjects([]);
      return;
    }
    fetch(`/api/admin/exams/${formData.examId}/subjects`)
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects || []));
  }, [formData.examId]);

  // ── Fetch chapters when subject changes ──────────────
  useEffect(() => {
    if (!formData.subjectId) {
      setChapters([]);
      return;
    }
    fetch(`/api/admin/subjects/${formData.subjectId}/chapters`)
      .then((r) => r.json())
      .then((d) => setChapters(d.chapters || []));
  }, [formData.subjectId]);

  // ── Fetch topics when chapter changes ────────────────
  useEffect(() => {
    if (!formData.chapterId) {
      setTopics([]);
      return;
    }
    fetch(`/api/admin/chapters/${formData.chapterId}/topics`)
      .then((r) => r.json())
      .then((d) => setTopics(d.topics || []));
  }, [formData.chapterId]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === "title" && !isEdit) {
      setFormData((prev) => ({ ...prev, title: value, slug: slugify(value) }));
    }
  };

  // ── Reset scope when exam changes ────────────────────
  const handleExamChange = (id) => {
    setFormData((prev) => ({
      ...prev,
      examId: id,
      levelId: "",
      subjectId: "",
      chapterId: "",
      topicId: "",
    }));
  };

  // ── Reset scope when testType changes ────────────────
  const handleTestTypeChange = (newType) => {
    const newScope = getTestScopeFields(newType);
    setFormData((prev) => ({
      ...prev,
      testType: newType,
      // Clear fields not needed by new scope
      subjectId: newScope.includes("subject") ? prev.subjectId : "",
      chapterId: newScope.includes("chapter") ? prev.chapterId : "",
      topicId: newScope.includes("topic") ? prev.topicId : "",
      // Reset allowSectionSwitching to default when switching to non-sectioned type
      allowSectionSwitching: testTypeHasSections(newType)
        ? prev.allowSectionSwitching
        : true,
    }));
  };

  // ── Reset chapter/topic when subject changes ─────────
  const handleSubjectChange = (id) => {
    setFormData((prev) => ({
      ...prev,
      subjectId: id,
      chapterId: "",
      topicId: "",
    }));
  };

  // ── Reset topic when chapter changes ─────────────────
  const handleChapterChange = (id) => {
    setFormData((prev) => ({
      ...prev,
      chapterId: id,
      topicId: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim() || !formData.examId) {
      setError("Title and exam are required");
      return;
    }

    // ── Scope validation ──────────────────────────────
    if (showSubject && !formData.subjectId) {
      setError(
        `Please select a subject for ${TEST_TYPES.find((t) => t.value === formData.testType)?.label}`,
      );
      return;
    }
    if (showChapter && !formData.chapterId) {
      setError(
        `Please select a chapter for ${TEST_TYPES.find((t) => t.value === formData.testType)?.label}`,
      );
      return;
    }
    if (showTopic && !formData.topicId) {
      setError(
        `Please select a topic for ${TEST_TYPES.find((t) => t.value === formData.testType)?.label}`,
      );
      return;
    }

    setLoading(true);

    try {
      const url = isEdit ? `/api/admin/tests/${test.id}` : "/api/admin/tests";
      const method = isEdit ? "PATCH" : "POST";

      // Only send scope fields required by current test type
      const submitData = {
        ...formData,
        subjectId: showSubject ? formData.subjectId || null : null,
        chapterId: showChapter ? formData.chapterId || null : null,
        topicId: showTopic ? formData.topicId || null : null,
        // Only send allowSectionSwitching for supported types
        allowSectionSwitching: showSectionSwitching
          ? formData.allowSectionSwitching
          : true,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      router.push(`/admin/tests/${data.test.id}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/admin/tests"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
        >
          ← Back to Tests
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          {isEdit ? "Edit Test" : "Create Test"}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {isEdit
            ? "Update test configuration"
            : "Set up your mock test. You'll add questions after this step."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ── Basic Info ── */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold">Basic Information</h3>

          <div>
            <label className="block text-sm font-semibold mb-1.5">
              Test Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="e.g., JEE Main Mock Test 1"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Brief description of this test..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">
              Instructions
            </label>
            <textarea
              value={formData.instructions}
              onChange={(e) => handleChange("instructions", e.target.value)}
              placeholder="Instructions shown before test starts..."
              rows={5}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary resize-none text-sm"
            />
          </div>
        </div>

        {/* ── Categorization ── */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold">Categorization</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Exam <span className="text-red-500">*</span>
              </label>
              <ExamDropdown
                exams={exams}
                selectedExamId={formData.examId}
                onSelect={handleExamChange}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Level
              </label>
              <select
                value={formData.levelId}
                onChange={(e) => handleChange("levelId", e.target.value)}
                disabled={!formData.examId}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                <option value="">No level (independent)</option>
                {levels.map((l) => (
                  <option key={l.id} value={l.id}>
                    Level {l.number} - {l.name}
                  </option>
                ))}
              </select>
              {formData.examId && levels.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  No levels yet.{" "}
                  <Link
                    href="/admin/tests/levels"
                    className="text-primary hover:underline"
                  >
                    Create levels
                  </Link>
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Test Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TEST_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => handleTestTypeChange(t.value)}
                  className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    formData.testType === t.value
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 dark:border-slate-800 hover:border-primary/50"
                  }`}
                >
                  <div className="font-semibold text-sm">{t.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {t.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Scope Selector (conditional) ── */}
          {testTypeNeedsScope(formData.testType) && (
            <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-semibold">Test Scope</span>
                <span className="text-xs text-gray-500">
                  Required for{" "}
                  {TEST_TYPES.find((t) => t.value === formData.testType)?.label}
                </span>
              </div>

              {!formData.examId && (
                <div className="text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-lg px-3 py-2 mb-3">
                  ⚠️ Please select an exam first
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {showSubject && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.subjectId}
                      onChange={(e) => handleSubjectChange(e.target.value)}
                      disabled={!formData.examId}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer disabled:opacity-50"
                    >
                      <option value="">Select subject</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {showChapter && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Chapter <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.chapterId}
                      onChange={(e) => handleChapterChange(e.target.value)}
                      disabled={!formData.subjectId}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer disabled:opacity-50"
                    >
                      <option value="">Select chapter</option>
                      {chapters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {showTopic && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Topic <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.topicId}
                      onChange={(e) => handleChange("topicId", e.target.value)}
                      disabled={!formData.chapterId}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer disabled:opacity-50"
                    >
                      <option value="">Select topic</option>
                      {topics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-400 mt-2">
                💡 Only questions from this scope will be available when adding
                questions to the test
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2">Access</label>
            <div className="grid grid-cols-2 gap-2">
              {ACCESS_TYPES.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => handleChange("accessType", a.value)}
                  className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    formData.accessType === a.value
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 dark:border-slate-800 hover:border-primary/50"
                  }`}
                >
                  <div className="text-lg">{a.icon}</div>
                  <div className="font-semibold text-sm">{a.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Configuration ── */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold">Configuration</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Duration (min)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) =>
                  handleChange("duration", parseInt(e.target.value) || 0)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Total Questions
              </label>
              <input
                type="number"
                value={formData.totalQuestions}
                onChange={(e) =>
                  handleChange("totalQuestions", parseInt(e.target.value) || 0)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Total Marks
              </label>
              <input
                type="number"
                step="0.5"
                value={formData.totalMarks}
                onChange={(e) =>
                  handleChange("totalMarks", parseFloat(e.target.value) || 0)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Passing Marks
              </label>
              <input
                type="number"
                step="0.5"
                value={formData.passingMarks}
                onChange={(e) =>
                  handleChange("passingMarks", parseFloat(e.target.value) || 0)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Max Attempts
              </label>
              <input
                type="number"
                value={formData.maxAttempts}
                onChange={(e) =>
                  handleChange("maxAttempts", parseInt(e.target.value) || 0)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">0 = unlimited</p>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Language
              </label>
              <select
                value={formData.language}
                onChange={(e) => handleChange("language", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>
          </div>

          {/* ── Toggles ── */}
          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isRandomized}
                onChange={(e) => handleChange("isRandomized", e.target.checked)}
                className="mt-1 h-4 w-4 rounded cursor-pointer"
              />
              <div>
                <div className="font-semibold text-sm">Randomize Questions</div>
                <div className="text-xs text-gray-500">
                  Show questions in random order for each student (anti-cheat)
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.showResultsAfter}
                onChange={(e) =>
                  handleChange("showResultsAfter", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded cursor-pointer"
              />
              <div>
                <div className="font-semibold text-sm">
                  Show Results Immediately
                </div>
                <div className="text-xs text-gray-500">
                  Show score and answers right after submission
                </div>
              </div>
            </label>
          </div>

          {/* ── Section Switching Mode (conditional) ── */}
          {showSectionSwitching && (
            <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
              <div className="mb-3">
                <h4 className="text-sm font-bold">Section Navigation Mode</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Controls how students move between sections during the exam.
                  You can also change this later from the test detail page.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SECTION_SWITCHING_MODES.map((mode) => (
                  <button
                    key={String(mode.value)}
                    type="button"
                    onClick={() =>
                      handleChange("allowSectionSwitching", mode.value)
                    }
                    className={`flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      formData.allowSectionSwitching === mode.value
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 dark:border-slate-800 hover:border-primary/50"
                    }`}
                  >
                    <span className="text-2xl flex-shrink-0">{mode.icon}</span>
                    <div>
                      <div className="font-semibold text-sm">{mode.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {mode.description}
                      </div>
                    </div>
                    {/* Selected indicator */}
                    {formData.allowSectionSwitching === mode.value && (
                      <div className="ml-auto flex-shrink-0">
                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                💡 This setting only matters when sections are defined. Tests
                with no sections or a single section ignore this setting.
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Create Test & Add Questions →"}
          </button>
          <Link
            href="/admin/tests"
            className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 font-semibold"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

// ── Reusable exam picker dropdown ────────────────────────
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
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
      >
        <div className="flex items-center gap-3 truncate">
          <span className="flex-shrink-0">
            {selected ? (
              <CloudinaryImage
                src={selected.icon}
                alt={selected.name}
                width={28}
                height={28}
                type="exam"
                className="rounded-md"
              />
            ) : (
              <span className="text-gray-400">📝</span>
            )}
          </span>
          <span className="truncate">
            {selected ? selected.name : "Select exam"}
          </span>
        </div>
        <span className="text-gray-400">▾</span>
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-lg max-h-60 overflow-auto">
          {exams.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                onSelect(e.id);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              <CloudinaryImage
                src={e.icon}
                alt={e.name}
                width={28}
                height={28}
                type="exam"
                className="rounded-md flex-shrink-0"
              />
              <span className="truncate">{e.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
