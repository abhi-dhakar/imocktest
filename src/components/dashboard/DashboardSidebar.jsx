"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CloudinaryImage from "../CloudinaryImage";

const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: (
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    ),
  },
  {
    label: "Mock Tests",
    href: "/dashboard/tests",
    icon: (
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    ),
  },
  {
    label: "My Attempts",
    href: "/dashboard/attempts",
    icon: (
      <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    ),
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: (
      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    ),
  },
  {
    label: "Leaderboard",
    href: "/dashboard/leaderboard",
    icon: (
      <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    ),
  },
  {
  label: "Billing",
  href: "/dashboard/billing",
  exact: false,
  icon: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 21z"
    />
  ),
},
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: (
      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    ),
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: (
      <>
        <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </>
    ),
  },
];

export default function DashboardSidebar({ user }) {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <aside className="hidden lg:flex fixed top-0 left-0 z-40 h-screen w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex-col">
      {/* Logo */}
      <div className="h-14 flex items-center px-6 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
        <Link href="/" className="flex items-center gap-1">
          <span className="font-heading text-2xl font-black text-primary">
            i
          </span>
          <span className="font-heading text-xl font-extrabold">MockTest</span>
        </Link>
      </div>

      {/* Current Exam or Pick Exam CTA */}
      <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800">
        {user?.targetExam ? (
          <>
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-2 font-semibold">
              Preparing for
            </div>
            <Link
              href="/dashboard/change-exam"
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CloudinaryImage
                  src={user.targetExam.icon}
                  alt={user.targetExam.name}
                  width={32}
                  height={32}
                  type="exam"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">
                    {user.targetExam.name}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {user.targetExam.category}
                  </div>
                </div>
              </div>
              <svg
                className="h-4 w-4 text-gray-400 group-hover:text-primary flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 9l4-4 4 4m0 6l-4 4-4-4"
                />
              </svg>
            </Link>
          </>
        ) : (
          <Link
            href="/dashboard/change-exam"
            className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-primary/40 hover:border-primary hover:bg-primary/5 transition-colors group"
          >
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm text-primary">
                Pick your exam
              </div>
              <div className="text-xs text-gray-500">Personalize dashboard</div>
            </div>
          </Link>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive(item.href)
                ? "bg-primary text-white"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
            }`}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {item.icon}
            </svg>
            {item.label}
          </Link>
        ))}

        {/* Admin Link (only for admins) */}
        {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
          <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-800">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Admin Panel
            </Link>
          </div>
        )}
      </nav>

      {/* Upgrade Card */}
      {!user?.isPremium && (
        <div className="p-4 border-t border-gray-100 dark:border-slate-800">
          <Link
            href="/pricing"
            className="block bg-gradient-to-r from-primary to-blue-700 text-white p-4 rounded-xl hover:shadow-lg transition-shadow"
          >
            <div className="font-bold text-sm">⚡ Upgrade to Pro</div>
            <div className="text-xs text-blue-100 mt-1">
              Unlock AI analytics & unlimited tests
            </div>
          </Link>
        </div>
      )}
    </aside>
  );
}
