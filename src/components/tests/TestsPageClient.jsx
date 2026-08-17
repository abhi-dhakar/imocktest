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

  const remainingCount = Math.max(
    0,
    totalTests - attemptedCount,
  );

  const progressPercent =
    totalTests > 0
      ? Math.round((attemptedCount / totalTests) * 100)
      : 0;

  const filters = [
    {
      key: "all",
      label: "All",
      icon: "/staticIcons/all.webp",
    },
    {
      key: "attempted",
      label: "Attempted",
      icon: "/staticIcons/completed.webp",
    },
    {
      key: "unattempted",
      label: "Unattempted",
      icon: "/staticIcons/unattempted.webp",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* =====================================================
          HEADER
      ====================================================== */}
   <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
  <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">

    {/* =====================================================
        TITLE / EXAM
    ====================================================== */}
    <div className="min-w-0 lg:w-[220px] xl:w-[250px] shrink-0">
      <h1 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight">
        Mock Tests
      </h1>

      <div className="flex items-center gap-1.5 mt-1.5 min-w-0">
        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
          Preparing for
        </span>

        <CloudinaryImage
          src={user.targetExam.icon}
          type="exam"
          width={18}
          height={18}
          alt={user.targetExam.name}
          fallbackClassName="text-sm"
          className="h-5 w-5 object-contain shrink-0"
        />

        <span className="text-xs font-semibold truncate">
          {user.targetExam.name}
        </span>
      </div>
    </div>

    {/* =====================================================
        DESKTOP DIVIDER
    ====================================================== */}
    <div className="hidden lg:block h-10 w-px bg-gray-200 dark:bg-slate-800" />

    {/* =====================================================
        FILTERS
    ====================================================== */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
        {filters.map((f) => {
          const active = filter === f.key;

          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`
                flex items-center gap-1.5
                px-3 py-2.5
                rounded-xl
                text-xs
                font-semibold
                whitespace-nowrap
                shrink-0
                transition-all
                active:scale-95
                cursor-pointer
                ${
                  active
                    ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-sm"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700"
                }
              `}
            >
              <img
                src={f.icon}
                alt=""
                aria-hidden="true"
                className="w-4 h-4 object-contain"
              />

              <span>{f.label}</span>
            </button>
          );
        })}
      </div>
    </div>

    {/* =====================================================
        DESKTOP STATS
    ====================================================== */}
    <div className="hidden sm:flex items-center gap-2 shrink-0">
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
        value={remainingCount}
        color="text-orange-500"
      />
    </div>

    {/* =====================================================
        MOBILE STATS
    ====================================================== */}
    <div className="grid grid-cols-3 gap-2 sm:hidden">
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
        value={remainingCount}
        color="text-orange-500"
      />
    </div>
  </div>

  {/* =====================================================
      DESKTOP PROGRESS
  ====================================================== */}
  <div className="hidden lg:block mt-5 pt-4 border-t border-gray-100 dark:border-slate-800">

    {/* Progress Header */}
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
          Overall Progress
        </span>

        <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
          {attemptedCount} of {totalTests} tests completed
        </span>
      </div>

      <span className="text-xs font-extrabold text-primary">
        {totalTests > 0
          ? Math.round((attemptedCount / totalTests) * 100)
          : 0}
        %
      </span>
    </div>

    {/* Progress Bar */}
    <div className="h-2.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full transition-all duration-700 ease-out"
        style={{
          width: `${
            totalTests > 0
              ? Math.min((attemptedCount / totalTests) * 100, 100)
              : 0
          }%`,
        }}
      />
    </div>
  </div>
</div>

      {/* =====================================================
          MOBILE PROGRESS
      ====================================================== */}
      {totalTests > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:hidden">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-bold">
                Your Progress
              </p>

              <p className="text-[10px] text-gray-500 mt-0.5">
                {attemptedCount} of {totalTests} tests completed
              </p>
            </div>

            <span className="text-sm font-extrabold text-primary">
              {progressPercent}%
            </span>
          </div>

          <div className="h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* =====================================================
          TEST LIST
      ====================================================== */}
      <div className="min-w-0">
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
    </div>
  );
}

/* ============================================================
   QUICK STAT
============================================================ */

function QuickStat({
  label,
  value,
  color,
  small = false,
}) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-center ${
        small
          ? "px-2.5 py-2"
          : "px-4 py-2.5"
      }`}
    >
      <div
        className={`${
          small ? "text-base" : "text-lg"
        } font-extrabold ${color}`}
      >
        {value}
      </div>

      <div className="text-[9px] sm:text-[10px] uppercase tracking-wide text-gray-500 font-semibold">
        {label}
      </div>
    </div>
  );
}