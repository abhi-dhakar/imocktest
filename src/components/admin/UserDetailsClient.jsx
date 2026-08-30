"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CloudinaryImage from "../CloudinaryImage";

export default function UserDetailsClient({ user }) {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [rollNoInput, setRollNoInput] = useState(user.rollNo || "");

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const handleAction = async (data) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed");
      if (result.user?.rollNo !== undefined) {
        setRollNoInput(result.user.rollNo || "");
      }
      router.refresh();
    } catch (err) {
      alert(err.message || "Failed to update");
    } finally {
      setProcessing(false);
    }
  };

  const handleDelete = async () => {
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
      router.push("/admin/users");
    } catch (err) {
      alert("Failed to delete");
      setProcessing(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    if (!confirm("Revoke this session? User will be logged out.")) return;

    setProcessing(true);
    try {
      const res = await fetch(
        `/api/admin/users/${user.id}/sessions/${sessionId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch (err) {
      alert("Failed to revoke");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-4 flex-wrap">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="h-20 w-20 rounded-full bg-primary text-white flex items-center justify-center font-bold text-2xl">
              {initials}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-heading text-2xl font-extrabold">
              {user.name}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  user.role === "SUPER_ADMIN"
                    ? "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                    : user.role === "ADMIN"
                      ? "bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400"
                      : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
                }`}
              >
                {user.role.replace("_", " ")}
              </span>
              {user.isPremium && (
                <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-1 rounded-full">
                  ⭐ PREMIUM
                </span>
              )}
              {user.emailVerified ? (
                <span className="text-xs font-semibold bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                  ✓ Verified
                </span>
              ) : (
                <span className="text-xs font-semibold bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 px-2 py-1 rounded-full">
                  Unverified
                </span>
              )}
              {user.isBanned && (
                <span className="text-xs font-semibold bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-2 py-1 rounded-full">
                  🚫 Banned
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid sm:grid-cols-2 gap-6">
        {/* Basic Info */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <h3 className="font-bold mb-4">Basic Information</h3>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-gray-500">User ID</dt>
              <dd className="font-mono text-xs mt-0.5 break-all">{user.id}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Name</dt>
              <dd className="font-semibold mt-0.5">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Roll Number</dt>
              <dd className="font-mono text-xs font-bold text-primary mt-0.5">
                {user.rollNo || "Not assigned"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Email</dt>
              <dd className="mt-0.5">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Target Exam</dt>
              <dd className="mt-0.5">
                {user.targetExam ? (
                  <>
                    <CloudinaryImage
                      src={user.targetExam.icon}
                      alt={user.targetExam.name}
                      width={20}
                      height={20}
                      type="exam"
                      className="inline-block mr-1"
                    />
                    {user.targetExam.name}
                  </>
                ) : (
                  <span className="text-gray-400 italic">Not selected</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Onboarded</dt>
              <dd className="mt-0.5">
                {user.hasOnboarded ? "✓ Yes" : "❌ No"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Joined</dt>
              <dd className="mt-0.5">
                {new Date(user.createdAt).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </dd>
            </div>
          </dl>
        </div>

        {/* Actions */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <h3 className="font-bold mb-4">Actions</h3>
          <div className="space-y-3">
            {/* Assign/Edit Roll Number */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Roll Number (IMT Format)
                </label>
                <span className="text-[10px] text-gray-400 font-mono">
                  IMT{new Date().getFullYear().toString().slice(-2)}-0000001
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rollNoInput}
                    onChange={(e) => setRollNoInput(e.target.value)}
                    placeholder="e.g. IMT26-0000001"
                    className="flex-1 px-3 py-1.5 text-xs font-mono border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 focus:outline-none focus:border-primary uppercase font-bold"
                  />
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => handleAction({ rollNo: rollNoInput.trim() || null })}
                    className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    Save
                  </button>
                </div>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleAction({ rollNo: "AUTO_GENERATE" })}
                  className="w-full text-center py-1 px-2 text-[11px] font-semibold text-primary hover:bg-primary/10 border border-primary/30 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                >
                  ⚡ Auto-Generate Standard Roll No
                </button>
              </div>
            </div>

            <button
              onClick={() => handleAction({ isPremium: !user.isPremium })}
              disabled={processing}
              className="w-full text-left px-4 py-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950/40 text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {user.isPremium ? "❌ Remove Premium" : "⭐ Make Premium"}
            </button>

            <button
              onClick={() => handleAction({ isBanned: !user.isBanned })}
              disabled={processing}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 cursor-pointer ${
                user.isBanned
                  ? "bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 hover:bg-green-100"
                  : "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 hover:bg-red-100"
              }`}
            >
              {user.isBanned ? "✓ Unban User" : "🚫 Ban User"}
            </button>

            <button
              onClick={() => {
                if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
                  alert("Cannot reset onboarding for admin users.");
                  return;
                }
                if (
                  confirm(
                    "Reset onboarding? User will need to pick their exam again.",
                  )
                ) {
                  handleAction({ hasOnboarded: false, targetExamId: null });
                }
              }}
              disabled={
                processing ||
                user.role === "ADMIN" ||
                user.role === "SUPER_ADMIN"
              }
              className="w-full text-left px-4 py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950/40 text-sm font-semibold disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              🔄 Reset Onboarding
              {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                <span className="block text-xs font-normal opacity-60 mt-0.5">
                  Not available for admins
                </span>
              )}
            </button>

            <div className="pt-2">
              <div className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wider">
                Change Role
              </div>
              <div className="grid grid-cols-3 gap-2">
                {["STUDENT", "ADMIN", "SUPER_ADMIN"].map((r) => (
                  <button
                    key={r}
                    onClick={() => handleAction({ role: r })}
                    disabled={processing || user.role === r}
                    className={`text-xs font-semibold px-2 py-2 rounded-lg cursor-pointer disabled:opacity-50 ${
                      user.role === r
                        ? "bg-primary text-white"
                        : "bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {r.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-slate-800">
              <button
                onClick={handleDelete}
                disabled={processing}
                className="w-full text-left px-4 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40 text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                🗑 Delete User Permanently
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Login Methods */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold mb-4">Login Methods</h3>
        {user.accounts.length === 0 ? (
          <p className="text-sm text-gray-500">No linked accounts</p>
        ) : (
          <div className="space-y-2">
            {user.accounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {account.providerId === "google"
                      ? "🌐"
                      : account.providerId === "credential"
                        ? "🔑"
                        : "🔗"}
                  </span>
                  <div>
                    <div className="font-semibold text-sm capitalize">
                      {account.providerId === "credential"
                        ? "Email & Password"
                        : account.providerId}
                    </div>
                    <div className="text-xs text-gray-500">
                      Linked {new Date(account.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Sessions */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold mb-4">
          Active Sessions ({user.sessions.length})
        </h3>
        {user.sessions.length === 0 ? (
          <p className="text-sm text-gray-500">No active sessions</p>
        ) : (
          <div className="space-y-2">
            {user.sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-start justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-800/50 gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 truncate">
                    {session.userAgent || "Unknown device"}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    IP: {session.ipAddress || "Unknown"} • Started{" "}
                    {new Date(session.createdAt).toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-gray-400">
                    Expires:{" "}
                    {new Date(session.expiresAt).toLocaleString("en-IN")}
                  </div>
                </div>
                <button
                  onClick={() => handleRevokeSession(session.id)}
                  disabled={processing}
                  className="text-xs bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-red-600 font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 cursor-pointer flex-shrink-0"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
