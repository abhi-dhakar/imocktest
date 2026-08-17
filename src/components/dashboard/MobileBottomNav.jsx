"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  History,
  BarChart3,
  Trophy,
  UserCircle,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    exact: true,
    icon: LayoutDashboard,
  },
  {
    label: "Exams",
    href: "/dashboard/change-exam",
    icon: BookOpen,
  },
  {
    label: "Tests",
    href: "/dashboard/tests",
    icon: FileText,
  },
  {
    label: "Attempts",
    href: "/dashboard/attempts",
    icon: History,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    label: "Leaderboard",
    href: "/dashboard/leaderboard",
    icon: Trophy,
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: UserCircle,
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isActive = (item) => {
    if (item.exact) return pathname === item.href;

    return (
      pathname === item.href ||
      pathname.startsWith(item.href + "/")
    );
  };

  return (
    <>
      {/* Spacer to prevent content being hidden behind fixed bottom nav */}
      <div className="md:hidden h-16" aria-hidden="true" />

      {/* Fixed bottom nav — mobile only */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800"
        aria-label="Dashboard navigation"
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {/* Horizontal scroll container */}
        <div
          className="flex h-16 overflow-x-auto overscroll-x-contain scrollbar-hide"
          style={{
            WebkitOverflowScrolling: "touch",
          }}
        >
          {navItems.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 min-w-[76px] px-2 shrink-0 transition-colors ${
                  active
                    ? "text-primary"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <div
                  className={`transition-transform duration-200 ${
                    active ? "scale-110" : "scale-100"
                  }`}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={active ? 2.5 : 2}
                  />
                </div>

                <span
                  className={`text-[10px] font-medium leading-none whitespace-nowrap ${
                    active ? "font-bold" : ""
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}