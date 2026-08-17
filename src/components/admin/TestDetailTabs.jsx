"use client";

import { useState } from "react";

export default function TestDetailTabs({
  questionsSlot,
  sectionsSlot,
  hasSections,
}) {
  const [activeTab, setActiveTab] = useState("questions");

  return (
    <>
      {/* Tab bar */}
      <div className="border-b border-gray-200 dark:border-slate-800">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab("questions")}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm cursor-pointer transition-colors ${
              activeTab === "questions"
                ? "border-primary text-primary"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-slate-700"
            }`}
          >
            Questions
          </button>

          {hasSections && (
            <button
              onClick={() => setActiveTab("sections")}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm cursor-pointer transition-colors ${
                activeTab === "sections"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-slate-700"
              }`}
            >
              Sections
            </button>
          )}
        </nav>
      </div>

      {/* Tab content — render only the active one */}
      <div className="mt-6">
        {activeTab === "questions" ? questionsSlot : null}
        {activeTab === "sections" && hasSections ? sectionsSlot : null}
      </div>
    </>
  );
}
