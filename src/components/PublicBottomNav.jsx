"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import {
  Home,
  BookOpen,
  Trophy,
  BadgeDollarSign,
  LayoutDashboard,
  UserPlus,
} from "lucide-react";

export default function PublicBottomNav() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  // Don't render on dashboard/admin/auth pages
  const hiddenPaths = [
    "/dashboard",
    "/admin",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/onboarding",
    "/banned",
  ];

  const shouldHide = hiddenPaths.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  if (shouldHide) return null;

  const isActive = (href, exact = false) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const navItems = [
    {
      label: "Home",
      href: "/",
      exact: true,
      icon: Home,
    },
    {
      label: "Exams",
      href: "/exams",
      icon: BookOpen,
    },
    {
      label: "Leaderboard",
      href: "/leaderboard",
      icon: Trophy,
    },
    {
      label: "Pricing",
      href: "/pricing",
      icon: BadgeDollarSign,
    },

    // Dynamic last tab
    session
      ? {
          label: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
        }
      : {
          label: "Sign Up",
          href: "/signup",
          icon: UserPlus,
        },
  ];

  return (
    <>
      {/* Spacer to prevent content overlap */}
      <div className="md:hidden h-16" aria-hidden="true" />

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800"
        aria-label="Main navigation"
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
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
                  className={`text-[10px] font-medium leading-none ${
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