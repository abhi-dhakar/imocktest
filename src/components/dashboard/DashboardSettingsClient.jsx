"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function DashboardSettingsClient({ user }) {
  const router = useRouter();

  // Password Change
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  // Delete Account
  const [showDelete, setShowDelete] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });

    if (passwords.new !== passwords.confirm) {
      return setPwMsg({
        type: "error",
        text: "New passwords do not match",
      });
    }

    if (passwords.new.length < 8) {
      return setPwMsg({
        type: "error",
        text: "Password must be at least 8 characters",
      });
    }

    setPwLoading(true);
    try {
      const res = await authClient.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.new,
        revokeOtherSessions: true,
      });

      if (res.error) {
        setPwMsg({ type: "error", text: res.error.message });
      } else {
        setPwMsg({
          type: "success",
          text: "Password changed successfully!",
        });
        setPasswords({ current: "", new: "", confirm: "" });
      }
    } catch (err) {
      setPwMsg({ type: "error", text: "Something went wrong" });
    } finally {
      setPwLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user.email) return;
    setDeleteLoading(true);
    try {
      await authClient.deleteUser();
      router.push("/");
    } catch (err) {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Settings
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage your account settings
        </p>
      </div>

      {/* Account Info */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg mb-5">Account Info</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Name
            </label>
            <div className="text-sm font-semibold bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-3">
              {user.name}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Roll Number
            </label>
            <div className="text-sm font-semibold bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-3 text-primary">
              {user.rollNo || (user.id ? user.id.slice(-9).toUpperCase() : "Not Assigned")}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Email
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 text-sm font-semibold bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-3">
                {user.email}
              </div>
              {user.emailVerified ? (
                <span className="text-xs font-bold bg-green-100 dark:bg-green-950/30 text-green-700 px-2.5 py-1 rounded-full">
                  ✓ Verified
                </span>
              ) : (
                <span className="text-xs font-bold bg-red-100 dark:bg-red-950/30 text-red-700 px-2.5 py-1 rounded-full">
                  ✗ Unverified
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Account Type
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  user.isPremium
                    ? "bg-purple-100 dark:bg-purple-950/30 text-purple-700"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600"
                }`}
              >
                {user.isPremium ? "⭐ Premium" : "Free Plan"}
              </span>
              {!user.isPremium && (
                <a
                  href="/pricing"
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  Upgrade →
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg mb-5">Change Password</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.current}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, current: e.target.value }))
              }
              className="w-full border-2 border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:bg-slate-800 transition-colors"
              placeholder="Enter current password"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              value={passwords.new}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, new: e.target.value }))
              }
              className="w-full border-2 border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:bg-slate-800 transition-colors"
              placeholder="Min. 8 characters"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={passwords.confirm}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, confirm: e.target.value }))
              }
              className="w-full border-2 border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:bg-slate-800 transition-colors"
              placeholder="Repeat new password"
            />
          </div>

          {pwMsg.text && (
            <div
              className={`text-sm px-4 py-3 rounded-xl ${
                pwMsg.type === "error"
                  ? "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900"
                  : "bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-900"
              }`}
            >
              {pwMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={pwLoading}
            className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors disabled:opacity-50 cursor-pointer"
          >
            {pwLoading ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 rounded-2xl p-6">
        <h2 className="font-heading font-bold text-lg text-red-600 mb-2">
          Danger Zone
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Permanently delete your account and all your data. This action cannot
          be undone.
        </p>

        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="text-sm text-red-600 font-semibold border-2 border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/20 px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            Delete My Account
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Type your email{" "}
              <span className="text-red-600 font-bold">{user.email}</span> to
              confirm:
            </p>
            <input
              type="email"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder={user.email}
              className="w-full border-2 border-red-200 dark:border-red-900 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 dark:bg-slate-800"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDelete(false);
                  setDeleteConfirm("");
                }}
                className="px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== user.email || deleteLoading}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold disabled:opacity-50 cursor-pointer transition-colors"
              >
                {deleteLoading ? "Deleting..." : "Permanently Delete Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
