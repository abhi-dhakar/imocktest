"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import CloudinaryImage from "../CloudinaryImage";

const ROLES = [
  { value: "STUDENT", label: "Student", color: "gray" },
  { value: "ADMIN", label: "Admin", color: "orange" },
  { value: "SUPER_ADMIN", label: "Super Admin", color: "red" },
];

const STATUS_FILTERS = [
  { value: "premium", label: "Premium" },
  { value: "free", label: "Free" },
  { value: "banned", label: "Banned" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
];

export default function UsersTable({ users, total, page, perPage }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [role, setRole] = useState(searchParams.get("role") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [selectedIds, setSelectedIds] = useState([]);
  const [processing, setProcessing] = useState(false);

  const totalPages = Math.ceil(total / perPage);

  const updateFilters = (updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.set("page", "1");
    router.push(`/admin/users?${params.toString()}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilters({ search });
  };

  const goToPage = (p) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", p);
    router.push(`/admin/users?${params.toString()}`);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === users.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(users.map((u) => u.id));
    }
  };

  const handleAction = async (userId, action, value) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [action]: value }),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to update");
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async (user) => {
    if (
      !confirm(
        `Delete user "${user.name}"?\n\nEmail: ${user.email}\n\nThis will delete all their data. This cannot be undone.`,
      )
    )
      return;

    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to delete");
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkAction = async (action, value) => {
    if (selectedIds.length === 0) return;

    const confirmMsg =
      action === "delete"
        ? `Delete ${selectedIds.length} users? This cannot be undone.`
        : `Update ${selectedIds.length} users?`;

    if (!confirm(confirmMsg)) return;

    setProcessing(true);
    try {
      const res = await fetch("/api/admin/users/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userIds: selectedIds, action, value }),
      });
      if (!res.ok) throw new Error("Failed");
      setSelectedIds([]);
      router.refresh();
    } catch (err) {
      alert("Failed to update");
    } finally {
      setProcessing(false);
    }
  };

  const hasFilters = search || role || status;

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-800 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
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
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:border-primary text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              updateFilters({ role: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              updateFilters({ status: e.target.value });
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm cursor-pointer"
          >
            <option value="">All Status</option>
            {STATUS_FILTERS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setRole("");
                setStatus("");
                router.push("/admin/users");
              }}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}

          <div className="ml-auto">
            <a
              href={`/api/admin/users/export?${searchParams.toString()}`}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-xl text-sm font-semibold"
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export CSV
            </a>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="p-3 bg-primary/5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm font-semibold">
            {selectedIds.length} user{selectedIds.length > 1 ? "s" : ""}{" "}
            selected
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleBulkAction("isPremium", true)}
              disabled={processing}
              className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Make Premium
            </button>
            <button
              onClick={() => handleBulkAction("isPremium", false)}
              disabled={processing}
              className="text-xs bg-gray-600 hover:bg-gray-700 text-white font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Remove Premium
            </button>
            <button
              onClick={() => handleBulkAction("isBanned", true)}
              disabled={processing}
              className="text-xs bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Ban Users
            </button>
            <button
              onClick={() => handleBulkAction("isBanned", false)}
              disabled={processing}
              className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer"
            >
              Unban Users
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="text-xs px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      {users.length === 0 ? (
        <div className="p-16 text-center">
          <div className="text-4xl mb-3">👥</div>
          <h3 className="font-bold text-lg mb-2">
            {hasFilters ? "No users match filters" : "No users yet"}
          </h3>
          <p className="text-sm text-gray-500">
            {hasFilters
              ? "Try adjusting your filters"
              : "Users will appear here once they sign up"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
              <tr className="text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3 w-12">
                  <input
                    type="checkbox"
                    checked={
                      selectedIds.length === users.length && users.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Exam</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  isSelected={selectedIds.includes(user.id)}
                  onSelect={() => toggleSelect(user.id)}
                  onAction={handleAction}
                  onDelete={handleDelete}
                  processing={processing}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            Page {page} of {totalPages} · {total} total
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Previous
            </button>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== User Row Component ====================

function UserRow({
  user,
  isSelected,
  onSelect,
  onAction,
  onDelete,
  processing,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const roleClass = {
    STUDENT: "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400",
    ADMIN:
      "bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400",
    SUPER_ADMIN: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400",
  };

  return (
    <tr
      className={`hover:bg-gray-50 dark:hover:bg-slate-800/30 ${
        isSelected ? "bg-primary/5" : ""
      }`}
    >
      <td className="px-4 py-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onSelect}
          className="h-4 w-4 rounded cursor-pointer"
        />
      </td>
      <td className="px-4 py-3">
        <Link
          href={`/admin/users/${user.id}`}
          className="flex items-center gap-3 hover:opacity-80"
        >
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
              {initials}
            </div>
          )}
          <div>
            <div className="font-semibold text-sm">{user.name}</div>
            <div className="text-xs text-gray-500">{user.email}</div>
            {user.rollNo && (
              <div className="text-[11px] font-mono text-primary font-bold">
                Roll: {user.rollNo}
              </div>
            )}
          </div>
        </Link>
      </td>
      <td className="px-4 py-3">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleClass[user.role]}`}
        >
          {user.role.replace("_", " ")}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1 flex-wrap">
          {user.isBanned && (
            <span className="text-xs font-semibold bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full">
              🚫 Banned
            </span>
          )}
          {user.isPremium && (
            <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
              ⭐ PRO
            </span>
          )}
          {!user.emailVerified && (
            <span className="text-xs font-semibold bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 px-2 py-0.5 rounded-full">
              Unverified
            </span>
          )}
          {user.emailVerified && !user.isPremium && !user.isBanned && (
            <span className="text-xs text-green-600 dark:text-green-400">
              ✓ Active
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        {user.targetExam ? (
          <div className="text-xs">
            <span>
              <CloudinaryImage
                src={user.targetExam.icon}
                alt={user.targetExam.name}
                width={20}
                height={20}
                type="exam"
                className="inline-block mr-1"
              />
              </span> {user.targetExam.name}
          </div>
        ) : (
          <span className="text-xs text-gray-400 italic">Not selected</span>
        )}
      </td>
      <td className="px-4 py-3 text-xs text-gray-500">
        {new Date(user.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </td>
      <td className="px-4 py-3 text-right relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer"
        >
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-2 top-10 z-50 w-56 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
              <Link
                href={`/admin/users/${user.id}`}
                className="block px-4 py-2 text-sm text-left hover:bg-gray-50 dark:hover:bg-slate-800"
              >
                👁 View Details
              </Link>
              <div className="border-t border-gray-100 dark:border-slate-800" />

              <button
                onClick={() => {
                  setMenuOpen(false);
                  onAction(user.id, "isPremium", !user.isPremium);
                }}
                disabled={processing}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                {user.isPremium ? "❌ Remove Premium" : "⭐ Make Premium"}
              </button>

              <button
                onClick={() => {
                  setMenuOpen(false);
                  onAction(user.id, "isBanned", !user.isBanned);
                }}
                disabled={processing}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                {user.isBanned ? "✓ Unban User" : "🚫 Ban User"}
              </button>

              <div className="border-t border-gray-100 dark:border-slate-800" />

              <div className="px-4 py-2 text-xs text-gray-400 uppercase font-bold tracking-wider">
                Change Role
              </div>
              {["STUDENT", "ADMIN", "SUPER_ADMIN"].map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setMenuOpen(false);
                    onAction(user.id, "role", r);
                  }}
                  disabled={processing || user.role === r}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 ${
                    user.role === r ? "text-primary font-semibold" : ""
                  }`}
                >
                  {user.role === r ? "✓ " : ""}
                  {r.replace("_", " ")}
                </button>
              ))}

              <div className="border-t border-gray-100 dark:border-slate-800" />

              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(user);
                }}
                disabled={processing}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer disabled:opacity-50"
              >
                🗑 Delete User
              </button>
            </div>
          </>
        )}
      </td>
    </tr>
  );
}
