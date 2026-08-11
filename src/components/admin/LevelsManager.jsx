"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LEVELS } from "@/lib/constants";
import CloudinaryImage from "../CloudinaryImage";
import ImageUpload from "./ImageUpload";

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

  const [editForm, setEditForm] = useState({
    number: 1,
    name: "",
    badge: "",
    isPremium: false,
    minScoreToUnlock: 60,
  });

  const BADGE_EMOJIS = [
    "🥉",
    "🥈",
    "🥇",
    "💎",
    "👑",
    "🏆",
    "⭐",
    "🔥",
    "🚀",
    "💪",
    "🎯",
    "🏅",
    "🎖️",
    "💫",
    "🌟",
    "⚡",
  ];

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

  const handleStartEdit = (level) => {
    setEditingId(level.id);
    setEditForm({
      number: level.number,
      name: level.name,
      badge: level.badge || "",
      isPremium: level.isPremium,
      minScoreToUnlock: level.minScoreToUnlock,
    });
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setError("");
  };

  const handleSaveEdit = async (levelId) => {
    setError("");
    try {
      const res = await fetch(`/api/admin/levels/${levelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      setEditingId(null);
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
              onClick={() => {
                setSelectedExam(exam);
                setEditingId(null);
                setCreating(false);
              }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors cursor-pointer ${
                selectedExam?.id === exam.id
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                <CloudinaryImage
                  src={exam.icon}
                  alt={exam.name}
                  width={24}
                  height={24}
                  type="exam"
                />
              </div>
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
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
              <CloudinaryImage
                src={selectedExam.icon}
                alt={selectedExam.name}
                width={28}
                height={28}
                type="exam"
              />
            </div>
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
              onClick={() => {
                setCreating(!creating);
                setEditingId(null);
                setNewLevel((f) => ({
                  ...f,
                  number: (selectedExam.levels.length || 0) + 1,
                }));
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
              Add Level
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 mt-4 text-sm text-red-600 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {/* ═══ CREATE FORM ═══ */}
        {creating && (
          <div className="p-5 border-b border-gray-100 dark:border-slate-800 bg-primary/5 dark:bg-primary/5">
            <h4 className="font-bold text-sm mb-4">Create New Level</h4>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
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
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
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
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    Min Score (%)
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
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Badge Picker */}
              <BadgePicker
                value={newLevel.badge}
                onChange={(badge) => setNewLevel({ ...newLevel, badge })}
                emojis={BADGE_EMOJIS}
              />

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newLevel.isPremium}
                  onChange={(e) =>
                    setNewLevel({
                      ...newLevel,
                      isPremium: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded cursor-pointer"
                />
                <span className="text-sm font-semibold">⭐ Premium Level</span>
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  Create Level
                </button>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-sm px-5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ═══ LEVELS LIST ═══ */}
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
            {selectedExam.levels.map((level) =>
              editingId === level.id ? (
                /* ═══ EDIT MODE ═══ */
                <div
                  key={level.id}
                  className="p-5 bg-blue-50/50 dark:bg-blue-950/10"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-sm">
                      Editing Level {level.number}
                    </h4>
                    <button
                      onClick={handleCancelEdit}
                      className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                    >
                      ✕ Cancel
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">
                          Level Number
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={editForm.number}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              number: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              name: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">
                          Min Score (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={editForm.minScoreToUnlock}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              minScoreToUnlock: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    {/* Badge Picker */}
                    <BadgePicker
                      value={editForm.badge}
                      onChange={(badge) => setEditForm({ ...editForm, badge })}
                      emojis={BADGE_EMOJIS}
                    />

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.isPremium}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            isPremium: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded cursor-pointer"
                      />
                      <span className="text-sm font-semibold">
                        ⭐ Premium Level
                      </span>
                    </label>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveEdit(level.id)}
                        className="bg-primary hover:bg-primary-hover text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-sm px-5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* ═══ VIEW MODE ═══ */
                <div
                  key={level.id}
                  className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {/* Badge */}
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                    <CloudinaryImage
                      src={level.badge}
                      type="exam"
                      width={32}
                      height={32}
                      alt={level.name}
                    />
                  </div>

                  {/* Info */}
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

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleStartEdit(level)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleTogglePremium(level)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                        level.isPremium
                          ? "bg-purple-100 dark:bg-purple-950/30 text-purple-700 hover:bg-purple-200"
                          : "bg-green-100 dark:bg-green-950/30 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {level.isPremium ? "Make Free" : "Make Premium"}
                    </button>
                    <button
                      onClick={() => handleDelete(level)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-600 cursor-pointer transition-colors"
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
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// BADGE PICKER (Emoji + Image Upload)
// ═════════════════════════════════════════════════════════════
function BadgePicker({ value, onChange, emojis }) {
  const isImageUrl =
    value &&
    !isEmoji(value) &&
    (value.startsWith("http") || value.startsWith("/"));

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-2">
        Badge / Icon
      </label>

      {/* Current Preview */}
      {value && (
        <div className="flex items-center gap-3 mb-3">
          <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/30">
            <CloudinaryImage
              src={value}
              type="exam"
              width={36}
              height={36}
              alt="Badge preview"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-green-600">✓ Badge set</p>
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-xs text-red-500 hover:underline cursor-pointer"
            >
              Remove badge
            </button>
          </div>
        </div>
      )}

      {/* Emoji Grid */}
      <p className="text-xs text-gray-500 mb-1.5">Choose an emoji:</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onChange(emoji)}
            className={`h-9 w-9 rounded-lg text-lg flex items-center justify-center cursor-pointer transition-all ${
              value === emoji
                ? "bg-primary/20 border-2 border-primary scale-110"
                : "bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-transparent"
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Or Upload Image */}
      <div className="border-t border-gray-200 dark:border-slate-700 pt-3">
        <p className="text-xs text-gray-500 mb-2">
          Or upload a custom badge image:
        </p>
        <ImageUpload
          value={isImageUrl ? value : ""}
          onChange={(url) => {
            if (url) onChange(url);
          }}
          folder="icons/levels"
          label=""
          helpText="Square PNG, max 2MB. Recommended: 200×200px"
          aspectRatio="square"
          maxSizeMB={2}
        />
      </div>
    </div>
  );
}

function isEmoji(str) {
  if (!str || typeof str !== "string") return false;
  const emojiRegex = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u;
  return emojiRegex.test(str) && str.length <= 4;
}
