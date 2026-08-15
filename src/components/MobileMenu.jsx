// components/MobileMenu.jsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { useSession } from "@/lib/auth-client";
import NavbarSearch from "./NavbarSearch";

export default function MobileMenu({ exams = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  const closeMenu = () => {
    setIsOpen(false);
  };

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent background scrolling
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <>
      {/* ================================================== */}
      {/* HAMBURGER - stays inside navbar                    */}
      {/* ================================================== */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="
         md:hidden
    rounded-lg
    p-2
    transition-colors
    hover:bg-gray-100
    dark:hover:bg-slate-800
    cursor-pointer
        "
        aria-label="Open menu"
        aria-expanded={isOpen}
      >
        <svg
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* ================================================== */}
      {/* PORTAL - escapes navbar stacking context           */}
      {/* ================================================== */}
      {mounted &&
        createPortal(
          <>
            {/* ==================== BACKDROP ==================== */}
            {isOpen && (
              <div
                className="
                  fixed
                  inset-0
                  z-[9998]
                  bg-black/25
                  backdrop-blur-md
                  transition-opacity
                  duration-300
                "
                onClick={closeMenu}
                aria-hidden="true"
              />
            )}

            {/* ==================== DRAWER ==================== */}
            <aside
              className={`
                fixed
                inset-y-0
                left-0
                z-[9999]
                flex
                h-dvh
                w-[82%]
                max-w-sm
                flex-col
                overflow-hidden
                border-r
                border-gray-200
                bg-white
                shadow-2xl
                dark:border-slate-800
                dark:bg-slate-900
                transition-transform
                duration-300
                ease-out
                ${isOpen ? "translate-x-0" : "-translate-x-full"}
              `}
            >
              {/* ================================================== */}
              {/* DRAWER HEADER                                      */}
              {/* ================================================== */}
              <div
                className="
                  flex
                  h-16
                  flex-shrink-0
                  items-center
                  justify-between
                  border-b
                  border-gray-100
                  px-5
                  dark:border-slate-800
                "
              >
                {/* Logo */}
                <Link
                  href="/"
                  onClick={closeMenu}
                  className="flex items-center gap-1"
                >
                  <span
                    className="
                      font-heading
                      text-2xl
                      font-black
                      tracking-tight
                      text-primary
                    "
                  >
                    i
                  </span>

                  <span
                    className="
                      font-heading
                      text-xl
                      font-extrabold
                      tracking-tight
                      text-gray-900
                      dark:text-white
                    "
                  >
                    MockTest
                  </span>
                </Link>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={closeMenu}
                  className="
                    rounded-lg
                    p-2
                    text-gray-500
                    transition-colors
                    hover:bg-gray-100
                    hover:text-gray-900
                    dark:text-gray-400
                    dark:hover:bg-slate-800
                    dark:hover:text-white
                    cursor-pointer
                  "
                  aria-label="Close menu"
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* ================================================== */}
              {/* NAVIGATION                                         */}
              {/* ================================================== */}
              <nav className="flex-1 overflow-y-auto p-4">
                {/* Search */}
                <div className="mb-4">
                  <NavbarSearch exams={exams} />
                </div>

                {/* Exams */}
                <Link
                  href="/exams"
                  onClick={closeMenu}
                  className="
                    flex
                    items-center
                    justify-between
                    rounded-xl
                    px-4
                    py-3
                    font-semibold
                    text-gray-800
                    transition-colors
                    hover:bg-gray-50
                    dark:text-gray-200
                    dark:hover:bg-slate-800
                  "
                >
                  <span>Exams</span>
                </Link>

                {/* Leaderboard */}
                <Link
                  href="/leaderboard"
                  onClick={closeMenu}
                  className="
                    block
                    rounded-xl
                    px-4
                    py-3
                    font-semibold
                    text-gray-800
                    transition-colors
                    hover:bg-gray-50
                    dark:text-gray-200
                    dark:hover:bg-slate-800
                  "
                >
                  Leaderboard
                </Link>

                {/* Pricing */}
                <Link
                  href="/pricing"
                  onClick={closeMenu}
                  className="
                    block
                    rounded-xl
                    px-4
                    py-3
                    font-semibold
                    text-gray-800
                    transition-colors
                    hover:bg-gray-50
                    dark:text-gray-200
                    dark:hover:bg-slate-800
                  "
                >
                  Pricing
                </Link>
              </nav>

              {/* ================================================== */}
              {/* BOTTOM                                             */}
              {/* ================================================== */}
              <div
                className="
                  flex-shrink-0
                  space-y-3
                  border-t
                  border-gray-100
                  p-4
                  dark:border-slate-800
                "
              >
                {/* Theme */}
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    rounded-xl
                    bg-gray-50
                    px-4
                    py-3
                    dark:bg-slate-800
                  "
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                      Theme
                    </div>

                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Light / Dark mode
                    </div>
                  </div>

                  <ThemeToggle />
                </div>

                {/* Auth */}
                {isPending ? (
                  <div className="h-12 animate-pulse rounded-xl bg-gray-100 dark:bg-slate-800" />
                ) : session ? (
                  <div className="space-y-2">
                    <Link
                      href="/dashboard/profile"
                      onClick={closeMenu}
                      className="
                        block
                        rounded-xl
                        bg-primary
                        px-4
                        py-3
                        text-center
                        font-semibold
                        text-white
                        shadow-lg
                        shadow-primary/20
                      "
                    >
                      Profile
                    </Link>

                    <Link
                      href="/dashboard"
                      onClick={closeMenu}
                      className="
                        block
                        rounded-xl
                        border
                        border-gray-200
                        px-4
                        py-3
                        text-center
                        font-semibold
                        transition-colors
                        hover:bg-gray-50
                        dark:border-slate-700
                        dark:hover:bg-slate-800
                      "
                    >
                      Dashboard
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="
                        block
                        rounded-xl
                        bg-primary
                        px-4
                        py-3
                        text-center
                        font-semibold
                        text-white
                        shadow-lg
                        shadow-primary/20
                      "
                    >
                      Log in
                    </Link>

                    <Link
                      href="/signup"
                      onClick={closeMenu}
                      className="
                        block
                        rounded-xl
                        border
                        border-gray-200
                        px-4
                        py-3
                        text-center
                        font-semibold
                        transition-colors
                        hover:bg-gray-50
                        dark:border-slate-700
                        dark:hover:bg-slate-800
                      "
                    >
                      Start Free
                    </Link>
                  </div>
                )}
              </div>
            </aside>
          </>,
          document.body,
        )}
    </>
  );
}
