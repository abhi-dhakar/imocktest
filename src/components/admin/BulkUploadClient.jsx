"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import CloudinaryImage from "../CloudinaryImage";

// ==================== CONSTANTS ====================

const SCOPE_LEVELS = [
  {
    value: "TOPIC",
    label: "Topic",
    description: "All questions go into one selected topic",
    color: "green",
  },
  {
    value: "CHAPTER",
    label: "Chapter",
    description: "File includes topic_name column",
    color: "blue",
  },
  {
    value: "SUBJECT",
    label: "Subject",
    description: "File includes chapter_name + topic_name columns",
    color: "purple",
  },
  {
    value: "EXAM",
    label: "Exam",
    description: "File includes subject + chapter + topic columns",
    color: "orange",
  },
];

const SCOPE_COLOR_MAP = {
  green:
    "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900",
  blue: "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900",
  purple:
    "bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900",
  orange:
    "bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-900",
};

const ACCEPTED_FORMATS = ".csv,.xlsx,.xls";
const MAX_FILE_SIZE_MB = 5;

// ==================== MAIN COMPONENT ====================

export default function BulkUploadClient({ exams = [] }) {
  // ── Scope selection state ──────────────────────────
  const [selectedExamId, setSelectedExamId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState("");

  // ── Dropdown data ──────────────────────────────────
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  // ── Loading states for dropdowns ───────────────────
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);

  // ── File state ─────────────────────────────────────
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // ── Upload state ───────────────────────────────────
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [uploadError, setUploadError] = useState("");

  // ── Result tabs ────────────────────────────────────
  const [activeResultTab, setActiveResultTab] = useState("inserted");

  // ── Computed scope level ───────────────────────────
  const scope = computeScope(
    selectedExamId,
    selectedSubjectId,
    selectedChapterId,
    selectedTopicId,
  );

  const scopeInfo = SCOPE_LEVELS.find((s) => s.value === scope);

  // ── Fetch subjects when exam changes ───────────────
  useEffect(() => {
    if (!selectedExamId) {
      setSubjects([]);
      setSelectedSubjectId("");
      setSelectedChapterId("");
      setSelectedTopicId("");
      return;
    }
    setLoadingSubjects(true);
    fetch(`/api/admin/exams/${selectedExamId}/subjects`)
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects || []))
      .finally(() => setLoadingSubjects(false));
  }, [selectedExamId]);

  // ── Fetch chapters when subject changes ────────────
  useEffect(() => {
    if (!selectedSubjectId) {
      setChapters([]);
      setSelectedChapterId("");
      setSelectedTopicId("");
      return;
    }
    setLoadingChapters(true);
    fetch(`/api/admin/subjects/${selectedSubjectId}/chapters`)
      .then((r) => r.json())
      .then((d) => setChapters(d.chapters || []))
      .finally(() => setLoadingChapters(false));
  }, [selectedSubjectId]);

  // ── Fetch topics when chapter changes ──────────────
  useEffect(() => {
    if (!selectedChapterId) {
      setTopics([]);
      setSelectedTopicId("");
      return;
    }
    setLoadingTopics(true);
    fetch(`/api/admin/chapters/${selectedChapterId}/topics`)
      .then((r) => r.json())
      .then((d) => setTopics(d.topics || []))
      .finally(() => setLoadingTopics(false));
  }, [selectedChapterId]);

  // ── Reset result when scope or file changes ────────
  useEffect(() => {
    setResult(null);
    setUploadError("");
  }, [
    selectedExamId,
    selectedSubjectId,
    selectedChapterId,
    selectedTopicId,
    file,
  ]);

  // ── File validation ────────────────────────────────
  const validateFile = (f) => {
    if (!f) return "No file selected";
    const name = f.name.toLowerCase();
    const validExt =
      name.endsWith(".csv") || name.endsWith(".xlsx") || name.endsWith(".xls");
    if (!validExt) return "File must be .csv, .xlsx, or .xls";
    if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024)
      return `File size must be under ${MAX_FILE_SIZE_MB}MB`;
    return null;
  };

  // ── File handlers ──────────────────────────────────
  const handleFileSelect = (f) => {
    const err = validateFile(f);
    if (err) {
      setUploadError(err);
      setFile(null);
      return;
    }
    setFile(f);
    setUploadError("");
    setResult(null);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  // ── Scope validation ───────────────────────────────
  const isScopeValid = () => {
    if (!selectedExamId) return false;
    if (scope === "SUBJECT" && !selectedSubjectId) return false;
    if (scope === "CHAPTER" && !selectedChapterId) return false;
    if (scope === "TOPIC" && !selectedTopicId) return false;
    return true;
  };

  // ── Template download ──────────────────────────────
  const downloadTemplate = (format) => {
    const url = `/api/admin/questions/bulk/template?scope=${scope}&format=${format}`;
    const a = document.createElement("a");
    a.href = url;
    a.download = `bulk-upload-template-${scope.toLowerCase()}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ── Upload handler ─────────────────────────────────
  const handleUpload = async ({ dryRun = false } = {}) => {
    if (!file) {
      setUploadError("Please select a file");
      return;
    }

    if (!isScopeValid()) {
      setUploadError("Please complete the scope selection");
      return;
    }

    setUploading(true);
    setUploadError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("scope", scope);
      formData.append("examId", selectedExamId || "");
      formData.append("subjectId", selectedSubjectId || "");
      formData.append("chapterId", selectedChapterId || "");
      formData.append("topicId", selectedTopicId || "");
      formData.append("dryRun", dryRun ? "true" : "false");
      const res = await fetch("/api/admin/questions/bulk", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResult(data);
      setActiveResultTab(
        data.summary.inserted > 0
          ? "inserted"
          : data.summary.duplicates > 0
            ? "duplicates"
            : "errors",
      );
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // ── Download error report ──────────────────────────
  const downloadErrorReport = () => {
    if (!result) return;

    const rows = [
      ["Row", "Text (preview)", "Issues"],
      ...result.errors.map((e) => [e.row, e.text, e.reasons.join("; ")]),
      ...result.duplicates.map((d) => [d.row, d.text, d.reasons.join("; ")]),
    ];

    const csvContent = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "upload-errors.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const selectedExam = exams.find((e) => e.id === selectedExamId);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* ── Header ──────────────────────────────────── */}
      <PageHeader />

      {/* ── Step 1: Scope Selector ───────────────────── */}
      <SectionCard
        step="1"
        title="Select Upload Scope"
        subtitle="Choose how specific your upload target is"
      >
        <ScopeSelector
          exams={exams}
          selectedExamId={selectedExamId}
          selectedSubjectId={selectedSubjectId}
          selectedChapterId={selectedChapterId}
          selectedTopicId={selectedTopicId}
          subjects={subjects}
          chapters={chapters}
          topics={topics}
          loadingSubjects={loadingSubjects}
          loadingChapters={loadingChapters}
          loadingTopics={loadingTopics}
          onExamChange={(id) => {
            setSelectedExamId(id);
            setSelectedSubjectId("");
            setSelectedChapterId("");
            setSelectedTopicId("");
          }}
          onSubjectChange={(id) => {
            setSelectedSubjectId(id);
            setSelectedChapterId("");
            setSelectedTopicId("");
          }}
          onChapterChange={(id) => {
            setSelectedChapterId(id);
            setSelectedTopicId("");
          }}
          onTopicChange={setSelectedTopicId}
          selectedExam={selectedExam}
        />

        {/* Scope badge */}
        {selectedExamId && (
          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Upload scope:
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${SCOPE_COLOR_MAP[scopeInfo?.color]}`}
            >
              {scopeInfo?.label} level
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {scopeInfo?.description}
            </span>
          </div>
        )}
      </SectionCard>

      {/* ── Step 2: Download Template ────────────────── */}
      <SectionCard
        step="2"
        title="Download Template"
        subtitle="Get the correct template for your selected scope"
        disabled={!selectedExamId}
      >
        <TemplateDownload
          scope={scope}
          scopeInfo={scopeInfo}
          disabled={!selectedExamId}
          onDownload={downloadTemplate}
        />
      </SectionCard>

      {/* ── Step 3: Upload File ──────────────────────── */}
      <SectionCard
        step="3"
        title="Upload File"
        subtitle="Upload your filled CSV or Excel file"
        disabled={!selectedExamId}
      >
        <FileUploadZone
          file={file}
          isDragging={isDragging}
          fileInputRef={fileInputRef}
          onFileSelect={handleFileSelect}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClear={() => {
            setFile(null);
            setUploadError("");
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          disabled={!selectedExamId}
        />

        {/* Upload error */}
        {uploadError && (
          <div className="mt-3 flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3">
            <span className="flex-shrink-0 mt-0.5">⚠️</span>
            <span>{uploadError}</span>
          </div>
        )}

        {/* Upload button */}
        {file && isScopeValid() && (
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => handleUpload({ dryRun: true })}
              disabled={uploading}
              className="inline-flex items-center gap-2 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {uploading ? (
                <>
                  <Spinner />
                  Checking...
                </>
              ) : (
                <>🔍 Validate Only</>
              )}
            </button>

            <button
              onClick={() => handleUpload({ dryRun: false })}
              disabled={uploading}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {uploading ? (
                <>
                  <Spinner />
                  Processing...
                </>
              ) : (
                <>
                  <UploadIcon />
                  Upload & Process
                </>
              )}
            </button>
            {uploading && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Validating and inserting questions...
              </span>
            )}
          </div>
        )}
      </SectionCard>

      {/* ── Step 4: Result Report ────────────────────── */}
      {result && (
        <ResultReport
          result={result}
          activeTab={activeResultTab}
          onTabChange={setActiveResultTab}
          onDownloadErrors={downloadErrorReport}
        />
      )}

      {/* ── LaTeX Cheatsheet ─────────────────────────── */}
      <LaTeXCheatsheet />
    </div>
  );
}

// ==================== HELPERS ====================

function computeScope(examId, subjectId, chapterId, topicId) {
  if (topicId) return "TOPIC";
  if (chapterId) return "CHAPTER";
  if (subjectId) return "SUBJECT";
  return "EXAM";
}

// ==================== SUB-COMPONENTS ====================

// ── Page Header ────────────────────────────────────────
function PageHeader() {
  return (
    <div>
      <a
        href="/admin/questions"
        className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
      >
        ← Back to Questions
      </a>
      <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
        Bulk Upload Questions
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Upload multiple questions at once using a CSV or Excel file
      </p>
    </div>
  );
}

// ── Section Card wrapper ───────────────────────────────
function SectionCard({ step, title, subtitle, children, disabled = false }) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 transition-opacity ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <div className="flex items-start gap-4 mb-5">
        <div className="h-8 w-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
          {step}
        </div>
        <div>
          <h2 className="font-bold text-base">{title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

// ── Scope Selector ─────────────────────────────────────
function ScopeSelector({
  exams,
  selectedExamId,
  selectedSubjectId,
  selectedChapterId,
  selectedTopicId,
  subjects,
  chapters,
  topics,
  loadingSubjects,
  loadingChapters,
  loadingTopics,
  onExamChange,
  onSubjectChange,
  onChapterChange,
  onTopicChange,
  selectedExam,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Exam */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
          Exam <span className="text-red-500">*</span>
        </label>
        <ExamDropdown
          exams={exams}
          selectedExamId={selectedExamId}
          onSelect={onExamChange}
        />
      </div>

      {/* Subject */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
          Subject
          <span className="text-gray-400 font-normal ml-1">(optional)</span>
        </label>
        <CascadeSelect
          value={selectedSubjectId}
          onChange={onSubjectChange}
          options={subjects}
          placeholder="All subjects"
          disabled={!selectedExamId}
          loading={loadingSubjects}
        />
      </div>

      {/* Chapter */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
          Chapter
          <span className="text-gray-400 font-normal ml-1">(optional)</span>
        </label>
        <CascadeSelect
          value={selectedChapterId}
          onChange={onChapterChange}
          options={chapters}
          placeholder="All chapters"
          disabled={!selectedSubjectId}
          loading={loadingChapters}
        />
      </div>

      {/* Topic */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
          Topic
          <span className="text-gray-400 font-normal ml-1">(optional)</span>
        </label>
        <CascadeSelect
          value={selectedTopicId}
          onChange={onTopicChange}
          options={topics}
          placeholder="All topics"
          disabled={!selectedChapterId}
          loading={loadingTopics}
        />
      </div>
    </div>
  );
}

// ── Exam Dropdown (custom with icon) ───────────────────
function ExamDropdown({ exams = [], selectedExamId, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = exams.find((e) => e.id === selectedExamId);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm hover:border-primary/50 transition-colors"
      >
        <div className="flex items-center gap-2 truncate">
          {selected ? (
            <CloudinaryImage
              src={selected.icon}
              alt={selected.name}
              width={20}
              height={20}
              type="exam"
              className="rounded flex-shrink-0"
            />
          ) : (
            <span className="text-gray-400">📝</span>
          )}
          <span className="truncate text-sm">
            {selected ? selected.name : "Select exam"}
          </span>
        </div>
        <span className="text-gray-400 flex-shrink-0 text-xs">▾</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full min-w-[200px] bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-xl max-h-56 overflow-auto">
          {exams.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-gray-400">
              No exams found
            </div>
          ) : (
            exams.map((exam) => (
              <button
                key={exam.id}
                type="button"
                onClick={() => {
                  onSelect(exam.id);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 flex items-center gap-2.5 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-sm ${
                  selectedExamId === exam.id
                    ? "bg-primary/5 text-primary font-medium"
                    : ""
                }`}
              >
                <CloudinaryImage
                  src={exam.icon}
                  alt={exam.name}
                  width={20}
                  height={20}
                  type="exam"
                  className="rounded flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="truncate">{exam.name}</div>
                  {exam.category && (
                    <div className="text-xs text-gray-400 truncate">
                      {exam.category}
                    </div>
                  )}
                </div>
                {selectedExamId === exam.id && (
                  <span className="text-primary flex-shrink-0">✓</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ── Cascade Select (Subject / Chapter / Topic) ─────────
function CascadeSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  loading,
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || loading}
        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed appearance-none pr-8"
      >
        <option value="">{loading ? "Loading..." : placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
            {opt._count
              ? ` (${opt._count.chapters ?? opt._count.topics ?? opt._count.questions ?? 0})`
              : ""}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
        {loading ? <Spinner size="sm" /> : "▾"}
      </div>
    </div>
  );
}

// ── Template Download ──────────────────────────────────
function TemplateDownload({ scope, scopeInfo, disabled, onDownload }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Download the template for{" "}
        <span className="font-semibold">{scopeInfo?.label}-level</span> upload.
        Fill in your questions and upload in Step 3.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onDownload("xlsx")}
          disabled={disabled}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-green-500 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/20 font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>📥</span>
          Download Excel Template (.xlsx)
        </button>

        <button
          onClick={() => onDownload("csv")}
          disabled={disabled}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>📄</span>
          Download CSV Template
        </button>
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500">
        💡 Excel template includes a Guide sheet with full instructions and
        LaTeX examples
      </p>
    </div>
  );
}

// ── File Upload Zone ───────────────────────────────────
function FileUploadZone({
  file,
  isDragging,
  fileInputRef,
  onFileSelect,
  onDrop,
  onDragOver,
  onDragLeave,
  onClear,
  disabled,
}) {
  return (
    <div>
      {!file ? (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.01]"
              : "border-gray-300 dark:border-slate-700 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-slate-800/50"
          } ${disabled ? "cursor-not-allowed" : ""}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FORMATS}
            onChange={(e) => onFileSelect(e.target.files?.[0])}
            className="hidden"
            disabled={disabled}
          />

          <div className="flex flex-col items-center gap-3">
            <div
              className={`text-5xl transition-transform ${isDragging ? "scale-110" : ""}`}
            >
              {isDragging ? "📂" : "📁"}
            </div>
            <div>
              <p className="font-semibold text-gray-700 dark:text-gray-300">
                {isDragging
                  ? "Drop your file here"
                  : "Drag & drop your file here"}
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                or{" "}
                <span className="text-primary font-medium">
                  click to browse
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
              <span className="px-2 py-1 bg-gray-100 dark:bg-slate-800 rounded-md font-mono">
                .csv
              </span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-slate-800 rounded-md font-mono">
                .xlsx
              </span>
              <span className="px-2 py-1 bg-gray-100 dark:bg-slate-800 rounded-md font-mono">
                .xls
              </span>
              <span>• Max {MAX_FILE_SIZE_MB}MB • Max 500 rows</span>
            </div>
          </div>
        </div>
      ) : (
        <FilePreviewCard file={file} onClear={onClear} />
      )}
    </div>
  );
}

// ── File Preview Card (after selection) ───────────────
function FilePreviewCard({ file, onClear }) {
  const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");
  const sizeKB = (file.size / 1024).toFixed(1);
  const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
  const displaySize = file.size > 1024 * 1024 ? `${sizeMB} MB` : `${sizeKB} KB`;

  return (
    <div className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-950/20 border-2 border-green-200 dark:border-green-900 rounded-2xl">
      <div className="text-4xl flex-shrink-0">{isExcel ? "📊" : "📄"}</div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{file.name}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {displaySize} • {isExcel ? "Excel Spreadsheet" : "CSV File"}
        </p>
        <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">
          ✅ File ready to upload
        </p>
      </div>
      <button
        onClick={onClear}
        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer flex-shrink-0"
        title="Remove file"
      >
        <svg
          className="h-5 w-5"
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
    </div>
  );
}

// ── Result Report ──────────────────────────────────────
function ResultReport({ result, activeTab, onTabChange, onDownloadErrors }) {
  const { summary, inserted, duplicates, errors } = result;
  const hasIssues = summary.duplicates > 0 || summary.errors > 0;
const isDryRun = result.dryRun;
const validCount = isDryRun
  ? (summary.valid ?? inserted.length)
  : summary.inserted;

  const tabs = [
    {
      key: "inserted",
      label: "Inserted",
      count: summary.inserted,
      color: "green",
      icon: "✅",
    },
    {
      key: "duplicates",
      label: "Duplicates",
      count: summary.duplicates,
      color: "yellow",
      icon: "⚠️",
    },
    {
      key: "errors",
      label: "Errors",
      count: summary.errors,
      color: "red",
      icon: "❌",
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Result header */}
      <div className="p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              {summary.errors === 0 && summary.duplicates === 0 ? (
                <span className="text-green-600">🎉</span>
              ) : summary.inserted > 0 ? (
                <span className="text-yellow-500">⚠️</span>
              ) : (
                <span className="text-red-500">❌</span>
              )}
              {isDryRun ? "Validation Complete" : "Upload Complete"}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {isDryRun
                ? `Validated ${summary.total} rows. No questions were inserted.`
                : `Processed ${summary.total} rows from your file`}
            </p>
          </div>

          {hasIssues && (
            <button
              onClick={onDownloadErrors}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span>📥</span>
              Download Error Report
            </button>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3 mt-5">
          <SummaryCard
            label={isDryRun ? "Valid" : "Inserted"}
            count={validCount}
            icon="✅"
            color="green"
          />
          <SummaryCard
            label="Duplicates"
            count={summary.duplicates}
            icon="⚠️"
            color="yellow"
          />
          <SummaryCard
            label="Errors"
            count={summary.errors}
            icon="❌"
            color="red"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            disabled={tab.count === 0}
            className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              activeTab === tab.key
                ? "border-b-2 border-primary text-primary"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {tab.icon} {tab.label}
            <span className="ml-1.5 text-xs bg-gray-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === "inserted" && (
          <ResultList
            items={inserted}
            emptyMessage="No questions were inserted"
            renderItem={(item) => (
              <ResultRow
                key={item.row}
                row={item.row}
                text={item.text}
                badge={item.type}
                badgeColor="green"
                detail={`ID: ${item.id}`}
              />
            )}
          />
        )}

        {activeTab === "duplicates" && (
          <ResultList
            items={duplicates}
            emptyMessage="No duplicates found"
            renderItem={(item) => (
              <ResultRow
                key={item.row}
                row={item.row}
                text={item.text}
                badgeColor="yellow"
                badge="DUPLICATE"
                detail={item.reasons?.join(" • ")}
                detailColor="yellow"
              />
            )}
          />
        )}

        {activeTab === "errors" && (
          <ResultList
            items={errors}
            emptyMessage="No errors found"
            renderItem={(item) => (
              <ResultRow
                key={item.row}
                row={item.row}
                text={item.text}
                badge="ERROR"
                badgeColor="red"
                detail={item.reasons?.join(" • ")}
                detailColor="red"
              />
            )}
          />
        )}
      </div>
    </div>
  );
}

// ── Summary Card ───────────────────────────────────────
function SummaryCard({ label, count, icon, color }) {
  const colorMap = {
    green:
      "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900 text-green-700 dark:text-green-400",
    yellow:
      "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900 text-yellow-700 dark:text-yellow-400",
    red: "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900 text-red-700 dark:text-red-400",
  };

  return (
    <div className={`border rounded-xl p-4 text-center ${colorMap[color]}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-extrabold">{count}</div>
      <div className="text-xs font-semibold mt-0.5 opacity-80">{label}</div>
    </div>
  );
}

// ── Result List ────────────────────────────────────────
function ResultList({ items, emptyMessage, renderItem }) {
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {items.map((item, i) => renderItem(item, i))}
    </div>
  );
}

// ── Result Row ─────────────────────────────────────────
function ResultRow({ row, text, badge, badgeColor, detail, detailColor }) {
  const badgeColorMap = {
    green:
      "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400",
    yellow:
      "bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400",
    red: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400",
  };

  const detailColorMap = {
    yellow: "text-yellow-600 dark:text-yellow-400",
    red: "text-red-600 dark:text-red-400",
    default: "text-gray-400 dark:text-gray-500",
  };

  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-800">
      <span className="text-xs font-mono text-gray-400 flex-shrink-0 mt-0.5 w-10 text-right">
        #{row}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{text || "—"}</p>
        {detail && (
          <p
            className={`text-xs mt-0.5 ${detailColorMap[detailColor] || detailColorMap.default}`}
          >
            {detail}
          </p>
        )}
      </div>
      {badge && (
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${badgeColorMap[badgeColor]}`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

// ── LaTeX Cheatsheet ───────────────────────────────────
function LaTeXCheatsheet() {
  const [open, setOpen] = useState(false);

  const examples = [
    { usage: "Inline math", syntax: "$...$", example: "$E = mc^2$" },
    {
      usage: "Block math",
      syntax: "$$...$$",
      example: "$$\\int_0^\\pi \\sin x \\, dx$$",
    },
    { usage: "Fraction", syntax: "\\frac{}{}", example: "$\\frac{1}{2}mv^2$" },
    {
      usage: "Superscript",
      syntax: "^",
      example: "$x^2 + y^2 = r^2$",
    },
    { usage: "Subscript", syntax: "_", example: "$H_2O$, $a_n$" },
    {
      usage: "Square root",
      syntax: "\\sqrt{}",
      example: "$\\sqrt{b^2 - 4ac}$",
    },
    {
      usage: "Greek letters",
      syntax: "\\alpha \\beta \\theta",
      example: "$\\alpha + \\beta = \\theta$",
    },
    {
      usage: "Chemical",
      syntax: "\\rightarrow",
      example: "$2H_2 + O_2 \\rightarrow 2H_2O$",
    },
    {
      usage: "Integral",
      syntax: "\\int_{}^{}",
      example: "$\\int_0^\\infty e^{-x} dx$",
    },
    {
      usage: "Sum",
      syntax: "\\sum_{}^{}",
      example: "$\\sum_{n=1}^{\\infty} \\frac{1}{n^2}$",
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">🔢</span>
          <div>
            <p className="font-semibold text-sm">LaTeX Math Cheatsheet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Reference for writing math formulas in your CSV/Excel file
            </p>
          </div>
        </div>
        <span
          className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-gray-100 dark:border-slate-800">
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800">
                  <th className="text-left py-2 pr-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Usage
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Syntax
                  </th>
                  <th className="text-left py-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Example in text
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                {examples.map((ex) => (
                  <tr key={ex.usage}>
                    <td className="py-2.5 pr-4 text-gray-600 dark:text-gray-400">
                      {ex.usage}
                    </td>
                    <td className="py-2.5 pr-4">
                      <code className="text-xs bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono text-primary">
                        {ex.syntax}
                      </code>
                    </td>
                    <td className="py-2.5 font-mono text-xs text-gray-600 dark:text-gray-400">
                      {ex.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-xl text-xs text-blue-700 dark:text-blue-400">
            💡 LaTeX is stored as-is in the database and rendered with KaTeX
            when students view questions. Images are not supported in bulk
            upload — use the single question editor for image-based questions.
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== ICON COMPONENTS ====================

function Spinner({ size = "default" }) {
  const sizeClass = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  return (
    <svg
      className={`${sizeClass} animate-spin`}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 12 0 12 12H4z"
      />
    </svg>
  );
}

function UploadIcon() {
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
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
      />
    </svg>
  );
}
