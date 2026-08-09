"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all group">
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="text-4xl flex-shrink-0">{exam.icon || "📝"}</div>
          <div className="flex-1 min-w-0">
            <h3 className="font-heading text-lg font-bold group-hover:text-primary transition-colors">
              {exam.name}
            </h3>
            {exam.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                {exam.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="text-primary">📝</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.tests}
              </strong>{" "}
              Tests
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-primary">📚</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.subjects}
              </strong>{" "}
              Subjects
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-primary">👥</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.users.toLocaleString("en-IN")}
              </strong>{" "}
              Students
            </span>
          </div>
        </div>

        {exam.category && (
          <div className="mt-3">
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">
              {exam.category}
            </span>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 dark:border-slate-800 p-4 bg-gray-50/50 dark:bg-slate-800/30">
        <button
          onClick={handleSelect}
          disabled={loading}
          className="w-full block text-center bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
        >
          {loading ? "Selecting..." : "Select This Exam →"}
        </button>
      </div>
    </div>
  );
}
