"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DEFAULT_LEVELS } from "@/lib/constants";
import CloudinaryImage from "../CloudinaryImage";

export default function LevelsManager({ exams }) {
  const router = useRouter();
  const [selectedExam, setSelectedExam] = useState(exams[0] || null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const [newLevel, setNewLevel] = useState({
    number: 1,
    name: "",
    badge: "🥉",
    isPremium: false,
    minScoreToUnlock: 60,
  });

  const handleCreateDefaults = async () => {
    if (
      !confirm(
        `Create 5 default levels for ${selectedExam.name}?\n\nLevels 1-2 will be FREE, 3-5 will be PREMIUM.`,
      )
    )
      return;

    setError("");
    try {
      const res = await fetch(
        `/api/admin/exams/${selectedExam.id}/levels/defaults`,
        { method: "POST" },
      );
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      setError("Failed to create defaults");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`/api/admin/exams/${selectedExam.id}/levels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLevel),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      setCreating(false);
      setNewLevel({
        number: (selectedExam.levels.length || 0) + 2,
        name: "",
        badge: "🥉",
        isPremium: false,
        minScoreToUnlock: 60,
      });
      router.refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (level) => {
    if (
      !confirm(
        `Delete "${level.name}" (Level ${level.number})?\n\n${level._count.tests} tests will lose their level assignment.`,
      )
    )
      return;

    try {
      const res = await fetch(`/api/admin/levels/${level.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to delete");
    }
  };

  const handleTogglePremium = async (level) => {
    try {
      const res = await fetch(`/api/admin/levels/${level.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPremium: !level.isPremium }),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to update");
    }
  };

  if (!selectedExam) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
        <p className="text-gray-500">No exams available</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-6">
      {/* Sidebar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden h-fit lg:sticky lg:top-24">
        <div className="p-4 border-b border-gray-100 dark:border-slate-800">
          <h3 className="font-bold text-sm">Select Exam</h3>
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
                className="h-8 w-8 rounded-full"
                width={32}
                height={32}
                type="exam"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">
                  {exam.name}
                </div>
                <div className="text-xs text-gray-500">
                  {exam.levels.length} levels
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Levels */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl">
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
              <div className="font-bold">{selectedExam.name} Levels</div>
              <div className="text-xs text-gray-500">
                {selectedExam.levels.length} levels created
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {selectedExam.levels.length === 0 && (
              <button
                onClick={handleCreateDefaults}
                className="text-sm bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:border-primary font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                ✨ Create Default Levels
              </button>
            )}
            <button
              onClick={() => setCreating(!creating)}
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
              Add Level
            </button>
          </div>
        </div>

        {/* Create Form */}
        {creating && (
          <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-primary/5">
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Level Number
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newLevel.number}
                    onChange={(e) =>
                      setNewLevel({
                        ...newLevel,
                        number: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newLevel.name}
                    onChange={(e) =>
                      setNewLevel({ ...newLevel, name: e.target.value })
                    }
                    placeholder="Beginner"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newLevel.badge}
                    onChange={(e) =>
                      setNewLevel({ ...newLevel, badge: e.target.value })
                    }
                    placeholder="🥉"
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-center text-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Min Score to Unlock (%)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={newLevel.minScoreToUnlock}
                    onChange={(e) =>
                      setNewLevel({
                        ...newLevel,
                        minScoreToUnlock: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newLevel.isPremium}
                  onChange={(e) =>
                    setNewLevel({ ...newLevel, isPremium: e.target.checked })
                  }
                  className="h-4 w-4 rounded cursor-pointer"
                />
                <span className="text-sm">This level requires Premium</span>
              </label>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Create Level
                </button>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-sm px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Levels List */}
        {selectedExam.levels.length === 0 ? (
          <div className="p-16 text-center">
            <div className="text-4xl mb-3">🏆</div>
            <h3 className="font-bold text-lg mb-2">No levels yet</h3>
            <p className="text-sm text-gray-500 mb-4">
              Create levels to organize tests progressively
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {selectedExam.levels.map((level) => (
              <div
                key={level.id}
                className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-slate-800/30"
              >
                <div className="text-3xl">{level.badge}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">Level {level.number}</span>
                    <span className="text-gray-400">•</span>
                    <span>{level.name}</span>
                    {level.isPremium && (
                      <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
                        ⭐ PREMIUM
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {level._count.tests} tests • Min {level.minScoreToUnlock}%
                    score to unlock next
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePremium(level)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                      level.isPremium
                        ? "bg-purple-100 dark:bg-purple-950/30 text-purple-700"
                        : "bg-green-100 dark:bg-green-950/30 text-green-700"
                    }`}
                  >
                    {level.isPremium ? "Make Free" : "Make Premium"}
                  </button>
                  <button
                    onClick={() => handleDelete(level)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 cursor-pointer"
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
