// components/MobileMenu.jsx
"use client";

import { useState } from "react";
import Link from "next/link";

const examCategories = [
  {
    category: "Engineering",
    exams: [
      { name: "JEE Main", href: "/exams/jee-main" },
      { name: "JEE Advanced", href: "/exams/jee-advanced" },
      { name: "BITSAT", href: "/exams/bitsat" },
      { name: "VITEEE", href: "/exams/viteee" },
      { name: "WBJEE", href: "/exams/wbjee" },
      { name: "MHT CET", href: "/exams/mht-cet" },
    ],
  },
  {
    category: "Medical",
    exams: [
      { name: "NEET UG", href: "/exams/neet-ug" },
      { name: "NEET PG", href: "/exams/neet-pg" },
      { name: "AIIMS", href: "/exams/aiims" },
      { name: "JIPMER", href: "/exams/jipmer" },
    ],
  },
  {
    category: "Management",
    exams: [
      { name: "CAT", href: "/exams/cat" },
      { name: "XAT", href: "/exams/xat" },
      { name: "MAT", href: "/exams/mat" },
      { name: "SNAP", href: "/exams/snap" },
      { name: "CMAT", href: "/exams/cmat" },
    ],
  },
  {
    category: "Government",
    exams: [
      { name: "UPSC CSE", href: "/exams/upsc" },
      { name: "SSC CGL", href: "/exams/ssc-cgl" },
      { name: "SSC CHSL", href: "/exams/ssc-chsl" },
      { name: "SSC MTS", href: "/exams/ssc-mts" },
      { name: "Banking PO", href: "/exams/banking-po" },
      { name: "Banking Clerk", href: "/exams/banking-clerk" },
    ],
  },
  {
    category: "Defence",
    exams: [
      { name: "NDA", href: "/exams/nda" },
      { name: "CDS", href: "/exams/cds" },
      { name: "AFCAT", href: "/exams/afcat" },
      { name: "Indian Navy", href: "/exams/indian-navy" },
    ],
  },
  {
    category: "Law",
    exams: [
      { name: "CLAT", href: "/exams/clat" },
      { name: "AILET", href: "/exams/ailet" },
      { name: "LSAT India", href: "/exams/lsat" },
      { name: "MH CET Law", href: "/exams/mh-cet-law" },
    ],
  },
  {
    category: "Railways",
    exams: [
      { name: "RRB NTPC", href: "/exams/rrb-ntpc" },
      { name: "RRB Group D", href: "/exams/rrb-group-d" },
      { name: "RRB ALP", href: "/exams/rrb-alp" },
      { name: "RRB JE", href: "/exams/rrb-je" },
    ],
  },
  {
    category: "Others",
    exams: [
      { name: "GATE", href: "/exams/gate" },
      { name: "CUET", href: "/exams/cuet" },
      { name: "UGC NET", href: "/exams/ugc-net" },
      { name: "CSIR NET", href: "/exams/csir-net" },
      { name: "CTET", href: "/exams/ctet" },
    ],
  },
];

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExamsOpen, setIsExamsOpen] = useState(false);

  const closeMenu = () => {
    setIsOpen(false);
    setIsExamsOpen(false);
  };

  return (
    <div className="md:hidden">
      {/* Hamburger Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (isOpen) setIsExamsOpen(false);
        }}
        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Toggle Menu"
      >
        {isOpen ? (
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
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
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 top-16 z-40 bg-black/40 backdrop-blur-sm"
          onClick={closeMenu}
        />
      )}

      {/* Slide Panel */}
      <div
        className={`fixed top-16 right-0 z-50 h-[calc(100dvh-4rem)] w-[85vw] max-w-sm bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Nav Links */}
          <nav className="flex-1 p-4">
            {/* Exams Accordion */}
            <div>
              <button
                onClick={() => setIsExamsOpen(!isExamsOpen)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Exams
                <svg
                  className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                    isExamsOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* Exams Accordion Content */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isExamsOpen
                    ? "max-h-[2000px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="pl-2 pr-2 pb-2 space-y-4 mt-2">
                  {examCategories.map((cat) => (
                    <div key={cat.category}>
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 px-4 mb-2">
                        {cat.category}
                      </h4>
                      <ul className="space-y-0.5">
                        {cat.exams.map((exam) => (
                          <li key={exam.name}>
                            <Link
                              href={exam.href}
                              onClick={closeMenu}
                              className="block px-4 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-primary/5 dark:hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              {exam.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {/* Browse All
                  <Link
                    href="/exams"
                    onClick={closeMenu}
                    className="flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-primary"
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
                  </Link> */}
                </div>
              </div>
            </div>

            {/* Other Links */}
            <Link
              href="/leaderboard"
              onClick={closeMenu}
              className="block px-4 py-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Leaderboard
            </Link>

            <Link
              href="/pricing"
              onClick={closeMenu}
              className="block px-4 py-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Pricing
            </Link>

            <Link
              href="/login"
              onClick={closeMenu}
              className="block px-4 py-3 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Log in
            </Link>
          </nav>

          {/* Bottom CTA */}
          <div className="p-4 border-t border-gray-100 dark:border-slate-800">
            <Link
              href="/signup"
              onClick={closeMenu}
              className="block w-full text-center bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl transition-colors shadow-lg shadow-primary/20"
            >
              Start Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
