"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import TreeNode from "./TreeNode";
import CloudinaryImage from "../CloudinaryImage";

export default function SubjectsManager({ exams }) {
  const [selectedExam, setSelectedExam] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [adding, setAdding] = useState(false);

  // Auto-select first exam with subjects
  useEffect(() => {
    if (!selectedExam && exams.length > 0) {
      const firstWithSubjects = exams.find((e) => e._count.subjects > 0);
      setSelectedExam(firstWithSubjects || exams[0]);
    }
  }, [exams, selectedExam]);

  // Fetch subjects when exam changes
  useEffect(() => {
    if (!selectedExam) return;
    fetchSubjects();
  }, [selectedExam]);

  async function fetchSubjects() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/exams/${selectedExam.id}/subjects`);
      const data = await res.json();
      setSubjects(data.subjects || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddSubject(e) {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    setAdding(true);
    try {
      const res = await fetch(`/api/admin/exams/${selectedExam.id}/subjects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSubjectName }),
      });

      if (!res.ok) throw new Error("Failed");
      setNewSubjectName("");
      setShowAddSubject(false);
      await fetchSubjects();
    } catch (err) {
      alert("Failed to add subject");
    } finally {
      setAdding(false);
    }
  }

  if (exams.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <div className="text-4xl mb-3">📚</div>
        <h3 className="font-bold text-lg mb-2">No exams yet</h3>
        <p className="text-sm text-gray-500 mb-4">
          Create an exam first before adding subjects
        </p>
        <Link
          href="/admin/exams/new"
          className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl"
        >
          Create Exam
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-6">
      {/* Exam Selector Sidebar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden h-fit lg:sticky lg:top-24">
        <div className="p-4 border-b border-gray-100 dark:border-slate-800">
          <h3 className="font-bold text-sm">Select Exam</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {exams.length} exams available
          </p>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-2">
          {exams.map((exam) => (
            <button
              key={exam.id}
              onClick={() => setSelectedExam(exam)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors cursor-pointer ${
                selectedExam?.id === exam.id
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <CloudinaryImage
                src={exam.icon}
                alt={exam.name}
                width={40}
                height={40}
                type="exam"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">
                  {exam.name}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {exam._count.subjects}{" "}
                  {exam._count.subjects === 1 ? "subject" : "subjects"}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tree View */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl">
        {selectedExam && (
          <>
            {/* Header */}
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <CloudinaryImage
                  src={selectedExam.icon}
                  alt={selectedExam.name}
                  width={40}
                  height={40}
                  type="exam"
                />
                <div>
                  <div className="font-bold">{selectedExam.name}</div>
                  <div className="text-xs text-gray-500">
                    {selectedExam.category}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowAddSubject(!showAddSubject)}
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
                Add Subject
              </button>
            </div>

            {/* Add Subject Form */}
            {showAddSubject && (
              <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-primary/5">
                <form onSubmit={handleAddSubject} className="flex gap-2">
                  <input
                    type="text"
                    autoFocus
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="e.g., Physics, Chemistry, Mathematics"
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-sm"
                  />
                  <button
                    type="submit"
                    disabled={adding || !newSubjectName.trim()}
                    className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50 cursor-pointer"
                  >
                    {adding ? "Adding..." : "Add"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddSubject(false);
                      setNewSubjectName("");
                    }}
                    className="px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}

            {/* Tree */}
            {loading ? (
              <div className="p-12 text-center text-sm text-gray-500">
                Loading...
              </div>
            ) : subjects.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">📖</div>
                <h3 className="font-bold text-lg mb-2">No subjects yet</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Add your first subject for {selectedExam.name}
                </p>
                <button
                  onClick={() => setShowAddSubject(true)}
                  className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2 rounded-lg text-sm cursor-pointer"
                >
                  Add Subject
                </button>
              </div>
            ) : (
              <div className="p-3">
                {subjects.map((subject) => (
                  <TreeNode
                    key={subject.id}
                    node={subject}
                    type="subject"
                    onUpdate={fetchSubjects}
                    examId={selectedExam.id}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
