"use client";

import { useState } from "react";
import TestsList from "./TestsList";
import CloudinaryImage from "../CloudinaryImage";

export default function TestsPageClient({
  levels,
  allTests,
  subjects,
  userAttempts,
  unlockedLevels,
  user,
  totalTests,
  attemptedCount,
}) {
  const [filter, setFilter] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Mock Tests
          </h1>

          <span className="font-semibold inline-flex items-center gap-1.5">
            <p className="text-sm text-gray-500 dark:text-gray-400 ] mt-0">
              Preparing for{" "}
            </p>
            <CloudinaryImage
              src={user.targetExam.icon}
              type="exam"
              width={18}
              height={18}
              alt={user.targetExam.name}
              fallbackClassName="text-sm"
            />
            {user.targetExam.name}
          </span>
        </div>

        <div className="w-full sm:w-auto">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 overflow-x-auto scrollbar-hide pb-1">
              <div className="inline-flex items-center gap-2">
                {[
                  { key: "all", label: "All", icon: "/staticIcons/all.webp" },
                  { key: "attempted", label: "Attempted", icon: "/staticIcons/completed.webp" },
                  { key: "unattempted", label: "Unattempted", icon: "/staticIcons/unattempted.webp" },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-3 py-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      filter === f.key
                        ? "bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900"
                        : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>
                      <img src={f.icon} alt={f.label} className="w-4 h-4 inline-block mr-1" />
                    </span> {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3">
              <QuickStat
                label="Total"
                value={totalTests}
                color="text-primary"
              />
              <QuickStat
                label="Done"
                value={attemptedCount}
                color="text-green-600"
              />
              <QuickStat
                label="Left"
                value={totalTests - attemptedCount}
                color="text-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 sm:hidden gap-2 mt-3">
            <QuickStat
              small
              label="Total"
              value={totalTests}
              color="text-primary"
            />
            <QuickStat
              small
              label="Done"
              value={attemptedCount}
              color="text-green-600"
            />
            <QuickStat
              small
              label="Left"
              value={totalTests - attemptedCount}
              color="text-orange-500"
            />
          </div>
        </div>
      </div>

      <TestsList
        levels={levels}
        allTests={allTests}
        subjects={subjects}
        userAttempts={userAttempts}
        unlockedLevels={unlockedLevels}
        user={user}
        filter={filter}
        onFilterChange={setFilter}
      />
    </div>
  );
}

function QuickStat({ label, value, color, small = false }) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-center ${small ? "px-3 py-1.5" : "px-4 py-2.5"}`}
    >
      <div
        className={`${small ? "text-base" : "text-lg"} font-extrabold ${color}`}
      >
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
        {label}
      </div>
    </div>
  );
}
