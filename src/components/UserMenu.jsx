"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";

export default function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="h-9 w-9 rounded-full bg-gray-200 dark:bg-slate-800 animate-pulse" />
    );
  }

  if (!session) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="hidden md:inline-block text-sm font-medium hover:text-primary transition-colors"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="hidden md:inline-block bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
        >
          Start Free
        </Link>
      </div>
    );
  }

  const user = session.user;
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 hover:dark:bg-slate-700 p-1 pr-3 transition-colors cursor-pointer"
      >
        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
            {initials}
          </div>
        )}
        <span className="hidden sm:inline text-sm font-medium">
          {user.name?.split(" ")[0]}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          {/* User Info */}
          <div className="p-4 border-b border-gray-100 dark:border-slate-800">
            <div className="font-semibold text-sm">{user.name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user.email}
            </div>
            {user.isPremium && (
              <span className="inline-block mt-2 text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                PRO
              </span>
            )}
          </div>

          {/* Menu Links */}
          <div className="py-2">
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/profile"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              My Profile
            </Link>
            <Link
              href="/dashboard/attempts"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Test History
            </Link>
            {!user.isPremium && (
              <Link
                href="/pricing"
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5 transition-colors"
              >
                ⚡ Upgrade to Pro
              </Link>
            )}
          </div>

          {/* Logout */}
          <div className="border-t border-gray-100 dark:border-slate-800 py-2">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
