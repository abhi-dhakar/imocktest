"use client";

import { useState } from "react";

const CONFIG = {
  subject: {
    icon: "📘",
    childLabel: "chapter",
    childType: "chapter",
    color: "text-blue-600 dark:text-blue-400",
    endpoint: (id) => `/api/admin/subjects/${id}/chapters`,
    updateEndpoint: (id) => `/api/admin/subjects/${id}`,
  },
  chapter: {
    icon: "📗",
    childLabel: "topic",
    childType: "topic",
    color: "text-green-600 dark:text-green-400",
    endpoint: (id) => `/api/admin/chapters/${id}/topics`,
    updateEndpoint: (id) => `/api/admin/chapters/${id}`,
  },
  topic: {
    icon: "📄",
    childLabel: null,
    childType: null,
    color: "text-purple-600 dark:text-purple-400",
    endpoint: null,
    updateEndpoint: (id) => `/api/admin/topics/${id}`,
  },
};

export default function TreeNode({ node, type, onUpdate, examId }) {
  const config = CONFIG[type];
  const [expanded, setExpanded] = useState(false);
  const [children, setChildren] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(node.name);
  const [savingEdit, setSavingEdit] = useState(false);

  const canHaveChildren = config.childType !== null;

  async function toggleExpand() {
    if (!canHaveChildren) return;

    if (!expanded && !children) {
      setLoading(true);
      try {
        const res = await fetch(config.endpoint(node.id));
        const data = await res.json();
        setChildren(data[`${config.childType}s`] || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    setExpanded(!expanded);
  }

  async function refetchChildren() {
    if (!canHaveChildren) return;
    try {
      const res = await fetch(config.endpoint(node.id));
      const data = await res.json();
      setChildren(data[`${config.childType}s`] || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;

    setAdding(true);
    try {
      const res = await fetch(config.endpoint(node.id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });

      if (!res.ok) throw new Error("Failed");
      setNewName("");
      setShowAdd(false);
      setExpanded(true);
      await refetchChildren();
    } catch (err) {
      alert(`Failed to add ${config.childLabel}`);
    } finally {
      setAdding(false);
    }
  }

  async function handleEdit() {
    if (!editName.trim() || editName === node.name) {
      setIsEditing(false);
      setEditName(node.name);
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(config.updateEndpoint(node.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName }),
      });

      if (!res.ok) throw new Error("Failed");
      setIsEditing(false);
      onUpdate?.();
    } catch (err) {
      alert("Failed to update");
      setEditName(node.name);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    const confirmMsg =
      type === "topic"
        ? `Delete topic "${node.name}"?`
        : `Delete "${node.name}"?\n\nThis will also delete all its ${config.childLabel}s${type === "subject" ? " and topics" : ""}. This cannot be undone.`;

    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch(config.updateEndpoint(node.id), {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      onUpdate?.();
    } catch (err) {
      alert("Failed to delete");
    }
  }

  return (
    <div className="group/node">
      {/* Node Row */}
      <div
        className={`flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors ${
          expanded ? "bg-gray-50 dark:bg-slate-800/30" : ""
        }`}
      >
        {/* Expand Arrow */}
        {canHaveChildren ? (
          <button
            onClick={toggleExpand}
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-700 cursor-pointer flex-shrink-0"
          >
            <svg
              className={`h-4 w-4 text-gray-400 transition-transform ${
                expanded ? "rotate-90" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        ) : (
          <div className="w-6 flex-shrink-0" />
        )}

        {/* Icon */}
        <span className="text-base flex-shrink-0">{config.icon}</span>

        {/* Name */}
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleEdit();
                if (e.key === "Escape") {
                  setIsEditing(false);
                  setEditName(node.name);
                }
              }}
              className="flex-1 px-2 py-1 rounded border border-primary bg-white dark:bg-slate-800 focus:outline-none text-sm"
            />
            <button
              onClick={handleEdit}
              disabled={savingEdit}
              className="text-xs bg-primary text-white px-2 py-1 rounded font-semibold disabled:opacity-50 cursor-pointer"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditName(node.name);
              }}
              className="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <span className={`text-sm font-medium ${config.color} truncate`}>
                {node.name}
              </span>
              {node._count && canHaveChildren && (
                <span className="text-xs text-gray-400 flex-shrink-0">
                  ({node._count[`${config.childType}s`]}{" "}
                  {node._count[`${config.childType}s`] === 1
                    ? config.childLabel
                    : `${config.childLabel}s`}
                  )
                </span>
              )}
              {type === "topic" && node._count?.questions !== undefined && (
                <span className="text-xs text-gray-400 flex-shrink-0">
                  ({node._count.questions} questions)
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover/node:opacity-100 transition-opacity">
              {canHaveChildren && (
                <button
                  onClick={() => {
                    setShowAdd(true);
                    if (!expanded) toggleExpand();
                  }}
                  className="p-1.5 rounded hover:bg-primary/10 text-gray-500 hover:text-primary cursor-pointer"
                  title={`Add ${config.childLabel}`}
                >
                  <svg
                    className="h-3.5 w-3.5"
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
                </button>
              )}
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 hover:text-primary cursor-pointer"
                title="Edit"
              >
                <svg
                  className="h-3.5 w-3.5"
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
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 cursor-pointer"
                title="Delete"
              >
                <svg
                  className="h-3.5 w-3.5"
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
          </>
        )}
      </div>

      {/* Children */}
      {expanded && canHaveChildren && (
        <div className="ml-6 pl-3 border-l-2 border-gray-100 dark:border-slate-800">
          {/* Add Form */}
          {showAdd && (
            <form
              onSubmit={handleAdd}
              className="p-2 flex gap-2 items-center bg-primary/5 rounded-lg my-1"
            >
              <span className="text-base">{CONFIG[config.childType].icon}</span>
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={`New ${config.childLabel} name`}
                className="flex-1 px-3 py-1.5 rounded border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary text-sm"
              />
              <button
                type="submit"
                disabled={adding || !newName.trim()}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-3 py-1.5 rounded disabled:opacity-50 cursor-pointer"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAdd(false);
                  setNewName("");
                }}
                className="text-xs px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}

          {loading ? (
            <div className="p-3 text-xs text-gray-500">Loading...</div>
          ) : children && children.length === 0 ? (
            <div className="p-3 text-xs text-gray-500 italic">
              No {config.childLabel}s yet.{" "}
              <button
                onClick={() => setShowAdd(true)}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Add one
              </button>
            </div>
          ) : (
            children?.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                type={config.childType}
                onUpdate={refetchChildren}
                examId={examId}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
