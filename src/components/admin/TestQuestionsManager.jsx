"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDifficultyClass, getTypeIcon } from "@/lib/constants";
import LatexRenderer from "@/components/LatexRenderer";

export default function TestQuestionsManager({ test }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const currentIds = test.testQuestions.map((tq) => tq.question.id);

async function loadAvailable() {
  setLoading(true);
  try {
    const params = new URLSearchParams({ examId: test.examId });
    if (search) params.set("search", search);

    const res = await fetch(`/api/admin/questions/available?${params}`);

    if (!res.ok) {
      console.error("Response not OK:", res.status, res.statusText);
      setAvailable([]);
      return;
    }

    const data = await res.json();
    setAvailable(data.questions || []);
  } catch (err) {
    console.error("Failed to load questions:", err);
    setAvailable([]);
  } finally {
    setLoading(false);
  }
}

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
      {/* Header */}
      <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold">Questions in this test</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {test.testQuestions.length} of {test.totalQuestions} added
          </p>
        </div>
        <button
          onClick={() => {
            setShowAdd(!showAdd);
            if (!showAdd) loadAvailable();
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

      {/* Add Questions Panel */}
      {showAdd && (
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-primary/5">
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadAvailable()}
              placeholder="Search questions..."
              className="flex-1 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <button
              onClick={loadAvailable}
              className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Search
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Loading...
            </div>
          ) : filteredAvailable.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-2">🔍</div>
              <p className="text-sm text-gray-500">
                No available questions.{" "}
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
              <div className="text-xs text-gray-500 mb-2">
                {filteredAvailable.length} questions available •{" "}
                {selectedIds.length} selected
              </div>
              <div className="max-h-96 overflow-y-auto space-y-2 mb-3">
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
                      {/* ✅ Available question text with LaTeX */}
                      <div className="text-sm font-medium line-clamp-2">
                        <LatexRenderer text={q.text} />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full ${getDifficultyClass(q.difficulty)}`}
                        >
                          {q.difficulty}
                        </span>
                        <span>
                          {q.topic.chapter.subject.name} ›{" "}
                          {q.topic.chapter.name} › {q.topic.name}
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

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

      {/* Current Questions */}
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
              loadAvailable();
            }}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Add Questions
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {test.testQuestions.map((tq, index) => {
            const q = tq.question;
            return (
              <div
                key={tq.id}
                className="p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-slate-800/30"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {index + 1}
                </div>
                <span className="text-lg flex-shrink-0 mt-0.5">
                  {getTypeIcon(q.type)}
                </span>
                <div className="flex-1 min-w-0">
                  {/* ✅ Current question text with LaTeX */}
                  <div className="text-sm font-medium line-clamp-2">
                    <LatexRenderer text={q.text} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">
                    <span
                      className={`px-2 py-0.5 rounded-full ${getDifficultyClass(q.difficulty)}`}
                    >
                      {q.difficulty}
                    </span>
                    <span>
                      +{q.positiveMarks} / -{q.negativeMarks}
                    </span>
                    <span>•</span>
                    <span>
                      {q.topic.chapter.subject.name} › {q.topic.name}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleRemove(q.id)}
                  disabled={removingId === q.id}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 disabled:opacity-50 cursor-pointer"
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
