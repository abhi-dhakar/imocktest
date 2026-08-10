// components/dashboard/ChangeExamClient.jsx
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import CloudinaryImage from "../CloudinaryImage";

const categoryOrder = [
  "Engineering",
  "Medical",
  "Management",
  "Government",
  "Defence",
  "Law",
  "Railways",
  "Others",
];

export default function ChangeExamClient({ examCategories, currentExamId }) {
  const router = useRouter();
  const [selectedExam, setSelectedExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(
    () => categoryOrder.filter((cat) => examCategories[cat]),
    [examCategories],
  );

  // Filter exams by search + category
  const filteredCategories = useMemo(() => {
    const result = {};
    const cats = activeCategory === "All" ? categories : [activeCategory];

    cats.forEach((cat) => {
      const exams = examCategories[cat] || [];
      const filtered = exams.filter((exam) =>
        exam.name.toLowerCase().includes(search.toLowerCase()),
      );
      if (filtered.length > 0) result[cat] = filtered;
    });

    return result;
  }, [examCategories, activeCategory, categories, search]);

  const totalExams = Object.values(filteredCategories).reduce(
    (sum, exams) => sum + exams.length,
    0,
  );

  const isChanging = selectedExam && selectedExam.id !== currentExamId;

  const handleSave = async () => {
    if (!selectedExam) return;
    if (selectedExam.id === currentExamId) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/user/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetExamId: selectedExam.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-32">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            {currentExamId
              ? "Change your target exam"
              : "Pick your target exam"}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {currentExamId
              ? "Select a different exam to personalize your dashboard"
              : "Choose an exam to personalize your dashboard with relevant tests and analytics"}
          </p>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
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
            placeholder="Search exams (e.g., JEE, NEET, CAT...)"
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <svg
                className="h-4 w-4 text-gray-400"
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

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory("All")}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              activeCategory === "All"
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "bg-primary text-white"
                  : "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Showing{" "}
        <span className="font-semibold text-gray-900 dark:text-white">
          {totalExams}
        </span>{" "}
        {totalExams === 1 ? "exam" : "exams"}
      </div>

      {/* Exam Grid by Category */}
      {totalExams === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-bold text-lg mb-2">No exams found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Try a different search or category filter
          </p>
          <button
            onClick={() => {
              setSearch("");
              setActiveCategory("All");
            }}
            className="text-sm font-semibold text-primary hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(filteredCategories).map(([cat, exams]) => (
            <div key={cat}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                  {cat}
                </h2>
                <div className="h-px flex-1 bg-gray-200 dark:bg-slate-800" />
                <span className="text-xs text-gray-400">
                  {exams.length} {exams.length === 1 ? "exam" : "exams"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {exams.map((exam) => {
                  const isSelected = selectedExam?.id === exam.id;
                  const isCurrent = currentExamId === exam.id;

                  return (
                    <button
                      key={exam.id}
                      onClick={() => setSelectedExam(exam)}
                      className={`group relative p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-md shadow-primary/10"
                          : isCurrent
                            ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                            : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/50 hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-2xl flex-shrink-0">
                          <CloudinaryImage
                            src={exam.icon}
                            alt={exam.name}
                            width={32}
                            height={32}
                            type="exam"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm">{exam.name}</div>
                          {exam.description && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                              {exam.description}
                            </div>
                          )}
                          {isCurrent && !isSelected && (
                            <div className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-semibold mt-2">
                              <svg
                                className="h-3 w-3"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Current
                            </div>
                          )}
                        </div>
                        {isSelected && (
                          <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                            <svg
                              className="h-4 w-4 text-white"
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
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      {/* Sticky Save Bar */}
      {selectedExam && (
        <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 shadow-2xl z-40">
          <div className="max-w-6xl mx-auto p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="text-2xl flex-shrink-0">
                <CloudinaryImage
                  src={selectedExam.icon}
                  alt={selectedExam.name}
                  width={32}
                  height={32}
                  type="exam"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {isChanging
                    ? "Change to"
                    : currentExamId
                      ? "Currently selected"
                      : "Set as target exam"}
                </div>
                <div className="font-bold truncate">{selectedExam.name}</div>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => setSelectedExam(null)}
                disabled={loading}
                className="px-4 py-2.5 text-sm font-medium hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              {isChanging ? (
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading
                    ? "Saving..."
                    : currentExamId
                      ? "Change Exam"
                      : "Save"}
                </button>
              ) : (
                <button
                  disabled
                  className="bg-gray-200 dark:bg-slate-800 text-gray-500 font-semibold px-6 py-2.5 rounded-xl cursor-not-allowed"
                >
                  Already selected
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
