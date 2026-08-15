"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import CloudinaryImage from "./CloudinaryImage";

export default function NavbarSearch({ exams = [] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const containerRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredExams = query.trim()
    ? exams.filter(
        (exam) =>
          exam.name?.toLowerCase().includes(query.toLowerCase()) ||
          exam.category?.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  const handleSelectExam = async (exam) => {
    setLoadingId(exam.id);
    try {
      const res = await fetch("/api/user/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetExamId: exam.id }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to select exam");

      setIsOpen(false);
      setQuery("");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsOpen(false);
    router.push(`/exams?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div
      className="relative w-full max-w-xs sm:max-w-sm lg:max-w-md"
      ref={containerRef}
    >
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search exams..."
            className="
    w-full
    pl-9
    pr-8
    py-3
    md:py-2
    md:text-xs
    text-sm
    rounded-full
    border
    border-gray-300
    dark:border-slate-700
    bg-gray-50
    dark:bg-slate-800/80
    text-gray-900
    dark:text-gray-100
    placeholder-gray-400
    focus:outline-none
    focus:border-primary
    focus:bg-white
    dark:focus:bg-slate-900
    transition-all
  "
          />

          {/* Search Icon */}
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Clear Button */}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setIsOpen(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </form>

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 max-h-72 overflow-y-auto">
          {filteredExams.length > 0 ? (
            <ul className="py-1 divide-y divide-gray-100 dark:divide-slate-800/50">
              {filteredExams.slice(0, 8).map((exam) => (
                <li key={exam.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectExam(exam)}
                    disabled={loadingId === exam.id}
                    className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CloudinaryImage
                        src={exam.icon}
                        alt={exam.name}
                        width={22}
                        height={22}
                        type="exam"
                        className="rounded-sm shrink-0"
                      />
                      <span className="text-xs sm:text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {exam.name}
                      </span>
                    </div>

                    {exam.category && (
                      <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full shrink-0">
                        {exam.category}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-3 text-center text-xs text-gray-500">
              No exams found for &quot;{query}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
