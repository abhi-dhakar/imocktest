"use client";

import { useState, useEffect, useRef } from "react";
import CloudinaryImage from "../CloudinaryImage";
import QuestionImagesUpload from "./QuestionImagesUpload";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QUESTION_TYPES, DIFFICULTY_LEVELS } from "@/lib/constants";
import LatexRenderer from "@/components/LatexRenderer";

const DEFAULT_OPTIONS_BY_TYPE = {
  MCQ: ["", "", "", ""],
  MULTIPLE_CORRECT: ["", "", "", ""],
  ASSERTION_REASON: [
    "Both A and R are true and R is the correct explanation of A",
    "Both A and R are true but R is NOT the correct explanation of A",
    "A is true but R is false",
    "A is false but R is true",
  ],
};

export default function QuestionForm({ question, exams }) {
  const router = useRouter();
  const isEdit = !!question;

  const [formData, setFormData] = useState({
    text: question?.text || "",
    images: question?.images || [],
    type: question?.type || "MCQ",
    options: question?.options || DEFAULT_OPTIONS_BY_TYPE.MCQ,
    correctAnswer: question?.correctAnswer ?? "",
    explanation: question?.explanation || "",
    difficulty: question?.difficulty || "MEDIUM",
    positiveMarks: question?.positiveMarks ?? 4,
    negativeMarks: question?.negativeMarks ?? 1,
    timeEstimate: question?.timeEstimate ?? 120,
    tags: question?.tags || [],
    topicId: question?.topicId || "",
  });

  const [selectedExamId, setSelectedExamId] = useState(
    question?.topic?.chapter?.subject?.examId || "",
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    question?.topic?.chapter?.subjectId || "",
  );
  const [selectedChapterId, setSelectedChapterId] = useState(
    question?.topic?.chapterId || "",
  );

  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  // Load subjects when exam changes
  useEffect(() => {
    if (!selectedExamId) {
      setSubjects([]);
      return;
    }
    fetch(`/api/admin/exams/${selectedExamId}/subjects`)
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects || []));
  }, [selectedExamId]);

  // Load chapters when subject changes
  useEffect(() => {
    if (!selectedSubjectId) {
      setChapters([]);
      return;
    }
    fetch(`/api/admin/subjects/${selectedSubjectId}/chapters`)
      .then((r) => r.json())
      .then((d) => setChapters(d.chapters || []));
  }, [selectedSubjectId]);

  // Load topics when chapter changes
  useEffect(() => {
    if (!selectedChapterId) {
      setTopics([]);
      return;
    }
    fetch(`/api/admin/chapters/${selectedChapterId}/topics`)
      .then((r) => r.json())
      .then((d) => setTopics(d.topics || []));
  }, [selectedChapterId]);

  const selectedExam = exams?.find((e) => e.id === selectedExamId);

  const handleTypeChange = (newType) => {
    let options = formData.options;
    let correctAnswer = "";

    if (["MCQ", "MULTIPLE_CORRECT", "ASSERTION_REASON"].includes(newType)) {
      options = DEFAULT_OPTIONS_BY_TYPE[newType] || ["", "", "", ""];
      correctAnswer = newType === "MULTIPLE_CORRECT" ? [] : "";
    } else if (["INTEGER", "NUMERICAL"].includes(newType)) {
      options = null;
      correctAnswer = "";
    } else if (newType === "MATCH_THE_FOLLOWING") {
      options = { columnA: ["", "", "", ""], columnB: ["", "", "", ""] };
      correctAnswer = {};
    }

    setFormData({ ...formData, type: newType, options, correctAnswer });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ""] });
  };

  const removeOption = (index) => {
    if (formData.options.length <= 2) return;
    const newOptions = formData.options.filter((_, i) => i !== index);
    let newAnswer = formData.correctAnswer;
    if (formData.type === "MCQ" && newAnswer >= index) {
      newAnswer = Math.max(0, newAnswer - 1);
    } else if (formData.type === "MULTIPLE_CORRECT") {
      newAnswer = newAnswer
        .filter((i) => i !== index)
        .map((i) => (i > index ? i - 1 : i));
    }
    setFormData({ ...formData, options: newOptions, correctAnswer: newAnswer });
  };

  const toggleMultipleCorrect = (index) => {
    const current = Array.isArray(formData.correctAnswer)
      ? formData.correctAnswer
      : [];
    const newAnswer = current.includes(index)
      ? current.filter((i) => i !== index)
      : [...current, index].sort();
    setFormData({ ...formData, correctAnswer: newAnswer });
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag || formData.tags.includes(tag)) return;
    setFormData({ ...formData, tags: [...formData.tags, tag] });
    setTagInput("");
  };

  const removeTag = (tag) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    });
  };

  const validate = () => {
    if (!formData.text.trim()) return "Question text is required";
    if (!formData.topicId)
      return "Please select exam, subject, chapter, and topic";

    if (
      ["MCQ", "MULTIPLE_CORRECT", "ASSERTION_REASON"].includes(formData.type)
    ) {
      if (formData.options.some((o) => !o.trim()))
        return "All options must be filled";
      if (formData.type === "MCQ" && formData.correctAnswer === "")
        return "Please select the correct answer";
      if (
        formData.type === "MULTIPLE_CORRECT" &&
        formData.correctAnswer.length === 0
      )
        return "Please select at least one correct answer";
      if (formData.type === "ASSERTION_REASON" && formData.correctAnswer === "")
        return "Please select the correct answer";
    }

    if (["INTEGER", "NUMERICAL"].includes(formData.type)) {
      if (formData.correctAnswer === "" || formData.correctAnswer === null)
        return "Please enter the correct answer";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const url = isEdit
        ? `/api/admin/questions/${question.id}`
        : "/api/admin/questions";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed");

      router.push("/admin/questions");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <Link
            href="/admin/questions"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
          >
            ← Back to Questions
          </Link>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            {isEdit ? "Edit Question" : "Create Question"}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isEdit
              ? "Update question details"
              : "Add a new question to the question bank"}
          </p>
        </div>
        <button
          onClick={() => setPreview(!preview)}
          className="px-4 py-2 text-sm font-semibold border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          {preview ? "← Edit" : "Preview →"}
        </button>
      </div>

      {preview ? (
        <QuestionPreview formData={formData} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Question Type */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
            <label className="block text-sm font-bold mb-3">
              Question Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {QUESTION_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => handleTypeChange(t.value)}
                  disabled={isEdit}
                  className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                    formData.type === t.value
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 dark:border-slate-800 hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg">{t.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm">{t.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {t.description}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {isEdit && (
              <p className="text-xs text-gray-500 mt-2">
                Question type cannot be changed after creation
              </p>
            )}
          </div>

          {/* Exam / Subject / Chapter / Topic */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
            <label className="block text-sm font-bold mb-3">
              Categorization <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Exam</label>
                <div className="flex items-center gap-3">
                  <ExamDropdown
                    exams={exams}
                    selectedExamId={selectedExamId}
                    onSelect={(id) => {
                      setSelectedExamId(id);
                      setSelectedSubjectId("");
                      setSelectedChapterId("");
                      setFormData({ ...formData, topicId: "" });
                    }}
                  />
                  {selectedExamId && (
                    <div className="flex-shrink-0">
                      <CloudinaryImage
                        src={selectedExam?.icon}
                        alt={selectedExam?.name}
                        width={40}
                        height={40}
                        type="exam"
                        className="rounded-md"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    setSelectedChapterId("");
                    setFormData({ ...formData, topicId: "" });
                  }}
                  disabled={!selectedExamId}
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
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Chapter
                </label>
                <select
                  value={selectedChapterId}
                  onChange={(e) => {
                    setSelectedChapterId(e.target.value);
                    setFormData({ ...formData, topicId: "" });
                  }}
                  disabled={!selectedSubjectId}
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
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Topic
                </label>
                <select
                  value={formData.topicId}
                  onChange={(e) =>
                    setFormData({ ...formData, topicId: e.target.value })
                  }
                  disabled={!selectedChapterId}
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
            </div>
          </div>

          {/* Question Text + Images */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            {/* Question Text */}
            <div>
              <label className="block text-sm font-bold mb-2">
                Question Text <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                value={formData.text}
                onChange={(e) =>
                  setFormData({ ...formData, text: e.target.value })
                }
                placeholder="Enter the question text..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary resize-none"
              />
            </div>

            {/* ═══ QUESTION IMAGES UPLOAD ═══ */}
            <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
              <QuestionImagesUpload
                images={formData.images}
                onChange={(newImages) =>
                  setFormData({ ...formData, images: newImages })
                }
              />
            </div>
          </div>

          {/* Options / Answer based on type */}
          <QuestionAnswerSection
            formData={formData}
            setFormData={setFormData}
            onOptionChange={handleOptionChange}
            onAddOption={addOption}
            onRemoveOption={removeOption}
            onToggleMultiple={toggleMultipleCorrect}
          />

          {/* Explanation */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
            <label className="block text-sm font-bold mb-2">
              Explanation{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={formData.explanation}
              onChange={(e) =>
                setFormData({ ...formData, explanation: e.target.value })
              }
              placeholder="Explain the correct answer (shown after submission)..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary resize-none"
            />
          </div>

          {/* Meta */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <label className="block text-sm font-bold">Question Details</label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Difficulty
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) =>
                    setFormData({ ...formData, difficulty: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer"
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Positive Marks
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.positiveMarks}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      positiveMarks: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Negative Marks
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.negativeMarks}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      negativeMarks: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Time (seconds)
                </label>
                <input
                  type="number"
                  value={formData.timeEstimate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      timeEstimate: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tags</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Add tag and press Enter"
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-3 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="hover:text-red-600 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5">
              {error}
            </div>
          )}

          {/* Actions */}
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
                  : "Create Question"}
            </button>
            <Link
              href="/admin/questions"
              className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 font-semibold"
            >
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

// ─── Exam Dropdown ─────────────────────────────────────────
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
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
      >
        <div className="flex items-center gap-2 truncate">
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
              <span className="text-gray-400 text-lg">📝</span>
            )}
          </span>
          <span className="truncate">
            {selected ? selected.name : "Select exam"}
          </span>
        </div>
        <span className="text-gray-400 flex-shrink-0">▾</span>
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
              className={`w-full text-left px-3 py-2.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${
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

// ─── Answer Section ────────────────────────────────────────
function QuestionAnswerSection({
  formData,
  setFormData,
  onOptionChange,
  onAddOption,
  onRemoveOption,
  onToggleMultiple,
}) {
  const { type, options, correctAnswer } = formData;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <label className="block text-sm font-bold mb-3">
        {type === "INTEGER" || type === "NUMERICAL"
          ? "Correct Answer"
          : "Options & Correct Answer"}
        <span className="text-red-500 ml-0.5">*</span>
      </label>

      {/* MCQ, MULTIPLE_CORRECT, ASSERTION_REASON */}
      {["MCQ", "MULTIPLE_CORRECT", "ASSERTION_REASON"].includes(type) && (
        <div className="space-y-2">
          {options.map((option, index) => {
            const letter = String.fromCharCode(65 + index);
            const isSelected =
              type === "MULTIPLE_CORRECT"
                ? Array.isArray(correctAnswer) && correctAnswer.includes(index)
                : correctAnswer === index;

            return (
              <div
                key={index}
                className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all ${
                  isSelected
                    ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                    : "border-gray-200 dark:border-slate-800"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (type === "MULTIPLE_CORRECT") {
                      onToggleMultiple(index);
                    } else {
                      setFormData({ ...formData, correctAnswer: index });
                    }
                  }}
                  className={`h-8 w-8 rounded-full font-bold text-sm flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 dark:bg-slate-800 text-gray-600 hover:bg-primary hover:text-white"
                  }`}
                >
                  {letter}
                </button>
                <textarea
                  value={option}
                  onChange={(e) => onOptionChange(index, e.target.value)}
                  placeholder={`Option ${letter}`}
                  rows={type === "ASSERTION_REASON" ? 2 : 1}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-sm resize-none"
                />
                {type !== "ASSERTION_REASON" && options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemoveOption(index)}
                    className="p-2 text-gray-400 hover:text-red-600 cursor-pointer"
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}

          {type !== "ASSERTION_REASON" && (
            <button
              type="button"
              onClick={onAddOption}
              className="w-full py-2 text-sm text-primary hover:bg-primary/5 border-2 border-dashed border-primary/30 rounded-xl font-semibold cursor-pointer"
            >
              + Add Option
            </button>
          )}

          <p className="text-xs text-gray-500 mt-2">
            {type === "MULTIPLE_CORRECT"
              ? "Click letters to mark all correct answers"
              : "Click the letter to mark it as the correct answer"}
          </p>
        </div>
      )}

      {/* INTEGER */}
      {type === "INTEGER" && (
        <div>
          <input
            type="number"
            step="1"
            value={correctAnswer}
            onChange={(e) =>
              setFormData({ ...formData, correctAnswer: e.target.value })
            }
            placeholder="Enter integer answer (e.g., 42)"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-lg font-mono"
          />
          <p className="text-xs text-gray-500 mt-2">
            Only whole numbers accepted
          </p>
        </div>
      )}

      {/* NUMERICAL */}
      {type === "NUMERICAL" && (
        <div>
          <input
            type="number"
            step="0.01"
            value={correctAnswer}
            onChange={(e) =>
              setFormData({ ...formData, correctAnswer: e.target.value })
            }
            placeholder="Enter numerical answer (e.g., 3.14)"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-lg font-mono"
          />
          <p className="text-xs text-gray-500 mt-2">Decimal numbers accepted</p>
        </div>
      )}

      {/* MATCH THE FOLLOWING */}
      {type === "MATCH_THE_FOLLOWING" && (
        <div className="text-sm text-gray-500 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
          🚧 Match the Following builder coming soon.
        </div>
      )}

      {/* CASE STUDY */}
      {type === "CASE_STUDY" && (
        <div className="text-sm text-gray-500 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
          🚧 Case Study builder coming soon.
        </div>
      )}
    </div>
  );
}

// ─── Preview ───────────────────────────────────────────────
function QuestionPreview({ formData }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-2 text-xs">
        <span className="font-bold text-primary uppercase">Preview</span>
        <span className="text-gray-400">•</span>
        <span className="text-gray-500">
          This is how students will see the question
        </span>
      </div>

      {/* Question Text */}
      {/* ✅ Question Text with LaTeX */}
      <div className="text-base font-medium">
        {formData.text ? (
          <LatexRenderer
            text={formData.text}
            block={true}
            className="text-base font-medium"
          />
        ) : (
          <span className="text-gray-400">
            Question text will appear here...
          </span>
        )}
      </div>

      {/* Images Preview */}
      {formData.images?.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {formData.images.map((img, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={img}
              alt={`Image ${i + 1}`}
              className="max-h-48 rounded-xl border border-gray-200 dark:border-slate-700 object-contain"
            />
          ))}
        </div>
      )}

      {/* Options */}
      {["MCQ", "MULTIPLE_CORRECT", "ASSERTION_REASON"].includes(
        formData.type,
      ) &&
        formData.options && (
          <div className="space-y-2">
            {formData.options.map((option, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 dark:border-slate-800"
              >
                <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-slate-800 font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {String.fromCharCode(65 + index)}
                </div>
                {/* ✅ Option with LaTeX */}
                <div className="flex-1 text-sm">
                  {option ? (
                    <LatexRenderer text={option} />
                  ) : (
                    <span className="text-gray-400">
                      Option {String.fromCharCode(65 + index)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      {/* Integer/Numerical */}
      {["INTEGER", "NUMERICAL"].includes(formData.type) && (
        <div className="p-4 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
          <input
            type="number"
            disabled
            placeholder="Student will enter answer here"
            className="w-full bg-transparent focus:outline-none text-lg font-mono"
          />
        </div>
      )}

      {/* Marks */}
      <div className="flex items-center gap-4 text-xs text-gray-500 pt-4 border-t border-gray-100 dark:border-slate-800">
        <span>
          <strong>+{formData.positiveMarks}</strong> marks (correct)
        </span>
        <span>
          <strong>-{formData.negativeMarks}</strong> marks (wrong)
        </span>
        <span>⏱ {formData.timeEstimate}s</span>
      </div>
    </div>
  );
}
