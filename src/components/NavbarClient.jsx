"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";
import UserMenu from "./UserMenu";
import CloudinaryImage from "@/components/CloudinaryImage";

const CATEGORY_ORDER = [
  "Engineering",
  "Medical",
  "Management",
  "Government",
  "Defence",
  "Law",
  "Railways",
  "Others",
];

export default function NavbarClient({ exams = [] }) {
  const [isExamsOpen, setIsExamsOpen] = useState(false);

  const grouped = exams.reduce((acc, exam) => {
    const category = exam.category || "Others";
    acc[category] = acc[category] || [];
    acc[category].push(exam);
    return acc;
  }, {});

  const closeExamsMenu = () => setIsExamsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-1">
          <span className="font-heading text-2xl font-black tracking-tight text-primary">
            i
          </span>
          <span className="font-heading text-xl font-extrabold tracking-tight">
            MockTest
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-gray-300">
          <div
            className="relative"
            onMouseEnter={() => setIsExamsOpen(true)}
            onMouseLeave={closeExamsMenu}
            onFocus={() => setIsExamsOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                closeExamsMenu();
              }
            }}
          >
            <Link
              href="/exams"
              onClick={closeExamsMenu}
              className="flex items-center gap-1 hover:text-primary transition-colors py-5"
            >
              Exams
              <svg
                className={`h-4 w-4 transition-transform duration-200 ${isExamsOpen ? "rotate-180" : ""}`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>

            <div
              className={`fixed left-1/2 top-12 z-50 -translate-x-1/2 pt-2 transition-all duration-200 ${isExamsOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"}`}
            >
              <div className="w-275 max-w-[96vw] rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-8">
                <div className="grid grid-cols-4 gap-x-10 gap-y-8">
                  {CATEGORY_ORDER.map((categoryName) => {
                    const categoryExams = grouped[categoryName] || [];

                    return (
                      <div key={categoryName}>
                        <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3 px-3">
                          {categoryName}
                        </h4>
                        <ul className="space-y-0.5">
                          {categoryExams.slice(0, 4).map((exam) => (
                            <li key={exam.id}>
                              <Link
                                href={`/exams/${exam.slug || exam.name.toLowerCase().replace(/\s+/g, "-")}`}
                                onClick={closeExamsMenu}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-primary/5 dark:hover:bg-primary/10 hover:text-primary transition-colors"
                              >
                                <CloudinaryImage
                                  src={exam.icon}
                                  alt={exam.name}
                                  width={20}
                                  height={20}
                                  type="exam"
                                  className="rounded-sm"
                                />
                                <span>{exam.name}</span>
                              </Link>
                            </li>
                          ))}
                          {categoryExams.length === 0 && (
                            <li>
                              <div className="text-sm text-gray-500 px-3 py-2">
                                No exams
                              </div>
                            </li>
                          )}
                          {categoryExams.length > 4 && (
                            <li>
                              <Link
                                href={`/exams?category=${encodeURIComponent(categoryName)}`}
                                onClick={closeExamsMenu}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:text-primary transition-colors"
                              >
                                More →
                              </Link>
                            </li>
                          )}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 pt-5 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    100+ exams available across all categories
                  </p>
                  <Link
                    href="/exams"
                    onClick={closeExamsMenu}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Browse all exams
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/leaderboard"
            className="hover:text-primary transition-colors"
          >
            Leaderboard
          </Link>

          <Link
            href="/pricing"
            className="hover:text-primary transition-colors"
          >
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <UserMenu />
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
