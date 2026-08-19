"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CloudinaryImage from "../CloudinaryImage";

export default function ExamCardClient({ exam, isLoggedIn }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSelect = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    setLoading(true);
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

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-primary/10 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all group">
      <div className="p-4 sm:p-5">
        {/* Row 1: Icon + Name + Category */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="shrink-0">
            <CloudinaryImage
              src={exam.icon}
              alt={exam.name}
              width={36}
              height={36}
              type="subject"
            />
          </div>

          <h3 className="flex-1 min-w-0 font-heading text-base sm:text-lg font-bold group-hover:text-primary transition-colors truncate">
            {exam.name}
          </h3>

          {exam.category && (
            <span className="shrink-0 text-[10px] font-semibold bg-primary/20 dark:text-white/80 px-2 py-0.5 rounded-full">
              {exam.category}
            </span>
          )}
        </div>

        {/* Description */}
        {exam.description && (
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2 sm:mt-3">
            {exam.description}
          </p>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 mt-3 sm:mt-4 text-[11px] sm:text-xs text-gray-500">
          <div className="flex flex-col items-center">
            <strong className="text-sm sm:text-base font-heading text-gray-700 dark:text-gray-300">
              {exam._count.tests}
            </strong>
            <span>Tests</span>
          </div>

          <div className="flex flex-col items-center">
            <strong className="text-sm sm:text-base font-heading text-gray-700 dark:text-gray-300">
              {exam._count.subjects}
            </strong>
            <span>Subjects</span>
          </div>

          <div className="flex flex-col items-center">
            <strong className="text-sm sm:text-base font-heading text-gray-700 dark:text-gray-300">
              {exam._count.users.toLocaleString("en-IN")}
            </strong>
            <span>Students</span>
          </div>
        </div>
      </div>

      {/* Footer Button */}
      <div className="border-t border-gray-100 dark:border-slate-800 p-3 sm:p-4 bg-gray-50/50 dark:bg-slate-800/30">
        <button
          onClick={handleSelect}
          disabled={loading}
          className="w-full block text-center bg-primary hover:bg-primary-hover text-white font-semibold py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm transition-colors disabled:opacity-50"
        >
          {loading ? "Selecting..." : "Select This Exam →"}
        </button>
      </div>
    </div>
  );
}
