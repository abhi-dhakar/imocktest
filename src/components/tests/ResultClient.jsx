"use client";

import { useState } from "react";
import Link from "next/link";
import TimeAnalysis from "./TimeAnalysis";
import RankPercentileCard from "./analytics/RankPercentileCard";
import ScoreDistributionChart from "./analytics/ScoreDistributionChart";
import PerformanceRadar from "./analytics/PerformanceRadar";
import CircularProgress from "./analytics/CircularProgress";
import AnswerPieChart from "./analytics/AnswerPieChart";
import ComparisonBarChart from "./analytics/ComparisonBarChart";
import AttemptTrendChart from "./analytics/AttemptTrendChart";
import SectionBreakdownChart from "./analytics/SectionBreakdownChart";

export default function ResultClient({
  attempt,
  test,
  testQuestions = [],
  questionAttemptMap = {},
  previousAttempts = [],
  percent = 0,
  user = {},
  sections = [],
  sectionStats = [],
  unassignedStats = null,
  rankData = {},
  distribution = [],
  topperStats = null,
}) {
  const [activeTab, setActiveTab] = useState("overview");

  const score = attempt.score || 0;
  const totalMarks = test.totalMarks || 1;
  const timeTakenSec = attempt.totalTimeTaken || 0;
  const activeTimeMs = attempt.activeTime || null;
  const hasSections = sections.length > 0 && sectionStats.length > 0;

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const formatMs = (ms) => {
    if (!ms) return null;
    return formatTime(Math.round(ms / 1000));
  };

  const responses = attempt.responses || {};
  const tabSwitchCount = responses.tabSwitchCount || 0;

  const totalAttempted = (attempt.totalCorrect || 0) + (attempt.totalWrong || 0);
  const accuracy =
    totalAttempted > 0
      ? Math.round(((attempt.totalCorrect || 0) / totalAttempted) * 100)
      : 0;

  const gradeLabel =
    percent >= 90 ? "Outstanding" :
      percent >= 80 ? "Excellent" :
        percent >= 70 ? "Very Good" :
          percent >= 60 ? "Good" :
            percent >= 40 ? "Average" : "Needs Improvement";

  const submissionDate = attempt.submittedAt || attempt.createdAt;
  const formattedDate = submissionDate
    ? new Date(submissionDate).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    : "—";

  const handlePrint = () => {
    window.print();
  };

  const tabs = [
    { key: "overview", label: "Overview & Scorecard", icon: "📊" },
    { key: "rank", label: "Rank & Percentile", icon: "🏆" },
    { key: "sections", label: "Sectional Breakdown", icon: "📚", hidden: !hasSections },
    { key: "time", label: "Speed & Timing", icon: "⏱" },
    { key: "solutions", label: "Detailed Solutions", icon: "📖" },
  ];

  return (
    <div className="space-y-6 font-sans select-none">
      {/* ═══════════════════════════════════════════════════
          1. TOP HEADER / MASTHEAD BAR
      ═══════════════════════════════════════════════════ */}
      <div className="bg-[#1c2e4a] text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/30 text-blue-300 px-2.5 py-0.5 rounded border border-blue-400/30">
              Official Assessment Scorecard
            </span>
            <span className="text-xs text-slate-300">
              Exam ID: <span className="font-mono text-slate-200">{test.id.slice(-8).toUpperCase()}</span>
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-amber-400">
            {test.title}
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Conducted via iMockTest Secure Examination Environment
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handlePrint}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>🖨️</span>
            <span>Print Scorecard</span>
          </button>

          <Link
            href={`/dashboard/tests/${test.id}/result/${attempt.id}/solutions`}
            className="bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <span>📖</span>
            <span>Open Solution Engine</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          2. CANDIDATE IDENTITY & EXAM PARTICULARS ( Box)
      ═══════════════════════════════════════════════════ */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-[#e2e8f0] dark:bg-slate-800/80 px-5 py-2.5 border-b border-gray-300 dark:border-slate-700 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Candidate Particulars & Test Attendance Summary
          </span>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
            ✓ Evaluated
          </span>
        </div>

        <div className="p-5 flex flex-col md:flex-row items-center md:items-start gap-5">
          {/* Candidate Photo Box */}
          <div className="h-28 w-24 flex-shrink-0 border-2 border-gray-300 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 rounded-lg flex flex-col items-center justify-center overflow-hidden shadow-inner">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt="Candidate"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 tracking-wider">
                PHOTO
              </span>
            )}
          </div>

          {/* Candidate Details Grid */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3.5 text-xs sm:text-sm w-full">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Candidate Name
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                {user?.name || "Student"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Candidate Roll Number
              </span>
              <span className="font-mono font-extrabold text-blue-700 dark:text-blue-400 text-sm sm:text-base">
                {user?.rollNo || "Not Assigned"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Candidate Email ID
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-300 truncate block">
                {user?.email || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Test Date & Submission Time
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {formattedDate}
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Duration Allowed vs Time Taken
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {test.duration} mins / <strong className="text-primary">{formatTime(timeTakenSec)}</strong>
              </span>
            </div>

            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px] uppercase tracking-wide">
                Active Solving Time
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {activeTimeMs ? formatMs(activeTimeMs) : formatTime(timeTakenSec)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          3. SCORECARD HERO METRIC & STATUS MATRIX
      ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Main Score & Performance */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#1c2e4a] via-[#1e3a5f] to-[#0f172a] rounded-2xl p-6 text-white relative overflow-hidden shadow-lg border border-slate-700 flex flex-col justify-between">
          <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300 bg-white/10 px-3 py-1 rounded-md">
                Cumulative Result
              </span>
              <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-3 py-1 rounded-md border border-amber-400/20">
                Grade: {gradeLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div>
                <div className="text-xs text-slate-300 font-medium">Marks Obtained</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl sm:text-6xl font-black text-white font-mono">
                    {score}
                  </span>
                  <span className="text-xl font-bold text-slate-400">
                    / {totalMarks}
                  </span>
                </div>
                <div className="text-sm font-semibold text-emerald-400 mt-1">
                  Score: {Math.round(percent)}%
                </div>
              </div>

              {/* Circular Meter */}
              <div className="flex justify-center sm:justify-end">
                <CircularProgress
                  percent={percent}
                  size={150}
                  strokeWidth={12}
                  trackColor="rgba(255,255,255,0.15)"
                  progressColor="#38bdf8"
                  label={`${Math.round(percent)}%`}
                  sublabel="Score"
                />
              </div>
            </div>
          </div>

          {/* Quick Rank & Percentile Bar */}
          <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 block">All-India Rank</span>
              <span className="text-lg font-black text-white font-mono">
                {rankData.rank ? `#${rankData.rank}` : "—"}
              </span>
              {rankData.totalAttempts > 0 && (
                <span className="text-[10px] text-slate-400 block">of {rankData.totalAttempts}</span>
              )}
            </div>

            <div className="bg-white/10 rounded-xl p-2.5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Percentile</span>
              <span className="text-lg font-black text-amber-300 font-mono">
                {rankData.percentile != null ? `${rankData.percentile.toFixed(1)}%` : "—"}
              </span>
              <span className="text-[10px] text-slate-400 block">among test takers</span>
            </div>

            <div className="bg-white/10 rounded-xl p-2.5 text-center col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Net Accuracy</span>
              <span className="text-lg font-black text-emerald-400 font-mono">
                {accuracy}%
              </span>
              <span className="text-[10px] text-slate-400 block">{totalAttempted} attempted</span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: 5-Status Polygon Card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="border-b border-gray-100 dark:border-slate-800 pb-2.5 mb-3 flex items-center justify-between">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Response Breakdown
            </h3>
            <span className="text-xs text-slate-400 font-medium font-mono">
              Total: {testQuestions.length} Qs
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* 1. Correct */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-6 w-6 flex-shrink-0 bg-[#28a745] text-white font-bold flex items-center justify-center text-[11px] shadow-sm"
                  style={{
                    clipPath: "polygon(50% 0%, 100% 25%, 100% 100%, 0% 100%, 0% 25%)",
                  }}
                >
                  ✓
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Answered Correct
                </span>
              </div>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                {attempt.totalCorrect || 0}
              </span>
            </div>

            {/* 2. Incorrect / Wrong */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-6 w-6 flex-shrink-0 bg-[#dc3545] text-white font-bold flex items-center justify-center text-[11px] shadow-sm"
                  style={{
                    clipPath: "polygon(0% 0%, 100% 0%, 100% 75%, 50% 100%, 0% 75%)",
                  }}
                >
                  ✗
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Answered Incorrect
                </span>
              </div>
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-sm">
                {attempt.totalWrong || 0}
              </span>
            </div>

            {/* 3. Skipped */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <div className="h-6 w-6 flex-shrink-0 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center text-[11px] rounded-sm shadow-sm">
                  ○
                </div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Unattempted / Skipped
                </span>
              </div>
              <span className="font-mono font-bold text-slate-600 dark:text-slate-400 text-sm">
                {attempt.totalSkipped || 0}
              </span>
            </div>

            {/* 4. Violations */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2.5">
                <span className="text-base">
                  {tabSwitchCount > 0 ? "⚠️" : "🛡️"}
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Proctoring Alerts
                </span>
              </div>
              <span
                className={`font-mono font-bold text-xs ${tabSwitchCount > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
                  }`}
              >
                {tabSwitchCount > 0 ? `${tabSwitchCount} tab switch(es)` : "Clean Attempt"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          4.SECTIONAL PERFORMANCE MATRIX TABLE
      ═══════════════════════════════════════════════════ */}
      {hasSections && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-[#e2e8f0] dark:bg-slate-800/90 px-5 py-2.5 border-b border-gray-300 dark:border-slate-700 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Section-wise Performance & Mark Matrix
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {sections.length} Sections Evaluated
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-800 font-bold">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Section Name</th>
                  <th className="py-3 px-4 text-center">Total Qs</th>
                  <th className="py-3 px-4 text-center text-emerald-600 dark:text-emerald-400">Correct</th>
                  <th className="py-3 px-4 text-center text-rose-600 dark:text-rose-400">Incorrect</th>
                  <th className="py-3 px-4 text-center text-slate-500">Skipped</th>
                  <th className="py-3 px-4 text-right">Marks Scored</th>
                  <th className="py-3 px-4 text-center">Accuracy</th>
                  <th className="py-3 px-4 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 font-medium">
                {sectionStats.map(
                  ({ section, totalQuestions, correct, wrong, skipped, earnedMarks, maxMarks, accuracy }, idx) => {
                    const secPercent = maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 0;
                    return (
                      <tr
                        key={section.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 text-slate-400 font-mono font-bold">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                          {section.name}
                          {section.subject?.name && (
                            <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-primary/10 text-primary font-normal">
                              {section.subject.name}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-mono">{totalQuestions}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {correct}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-rose-600 dark:text-rose-400">
                          {wrong}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-slate-500">{skipped}</td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold text-blue-700 dark:text-blue-400">
                          {earnedMarks} <span className="text-slate-400 font-normal">/ {maxMarks}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-xs ${accuracy >= 75
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                : accuracy >= 50
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                  : "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                              }`}
                          >
                            {accuracy}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="w-24 ml-auto h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${secPercent >= 75
                                  ? "bg-emerald-500"
                                  : secPercent >= 50
                                    ? "bg-blue-500"
                                    : "bg-amber-500"
                                }`}
                              style={{ width: `${Math.min(secPercent, 100)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
              <tfoot>
                <tr className="bg-[#1c2e4a] text-white font-bold text-xs sm:text-sm">
                  <td className="py-3 px-4" colSpan={2}>
                    TOTAL / CUMULATIVE
                  </td>
                  <td className="py-3 px-4 text-center font-mono">{testQuestions.length}</td>
                  <td className="py-3 px-4 text-center font-mono text-emerald-400">
                    {attempt.totalCorrect || 0}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-rose-400">
                    {attempt.totalWrong || 0}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-slate-300">
                    {attempt.totalSkipped || 0}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-amber-400">
                    {score} / {totalMarks}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-emerald-300">
                    {accuracy}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-amber-300">
                    {Math.round(percent)}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          5. DETAILED ANALYTICS NAVIGATION TABS
      ═══════════════════════════════════════════════════ */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-1.5 flex gap-1.5 overflow-x-auto scrollbar-hide shadow-sm sticky top-4 z-30">
        {tabs
          .filter((t) => !t.hidden)
          .map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${activeTab === tab.key
                  ? "bg-[#1c2e4a] text-white shadow-md"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
      </div>

      {/* ═══════════════════════════════════════════════════
          6. TAB CONTENT SECTIONS
      ═══════════════════════════════════════════════════ */}

      {/* ─── TAB: OVERVIEW & SCORECARD ─── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <AnswerPieChart
              correct={attempt.totalCorrect || 0}
              wrong={attempt.totalWrong || 0}
              skipped={attempt.totalSkipped || 0}
              total={testQuestions.length}
            />

            <ComparisonBarChart percent={percent} topperStats={topperStats} />
          </div>

          <AttemptTrendChart
            previousAttempts={previousAttempts}
            currentPercent={percent}
            totalMarks={totalMarks}
          />
        </div>
      )}

      {/* ─── TAB: RANK & PERCENTILE ─── */}
      {activeTab === "rank" && (
        <div className="space-y-6">
          <RankPercentileCard
            rank={rankData.rank}
            percentile={rankData.percentile}
            totalAttempts={rankData.totalAttempts}
            userScore={score}
            topperStats={topperStats}
            totalMarks={totalMarks}
          />

          <ScoreDistributionChart
            distribution={distribution}
            userPercent={percent}
          />
        </div>
      )}

      {/* ─── TAB: SECTIONS ─── */}
      {activeTab === "sections" && hasSections && (
        <div className="space-y-6">
          <PerformanceRadar sectionStats={sectionStats} />
          <SectionBreakdownChart sectionStats={sectionStats} />
        </div>
      )}

      {/* ─── TAB: TIME ANALYSIS ─── */}
      {activeTab === "time" && (
        <TimeAnalysis attemptId={attempt.id} testId={test.id} />
      )}

      {/* ─── TAB: DETAILED SOLUTIONS CTA BANNER ─── */}
      {activeTab === "solutions" && (
        <div className="bg-gradient-to-br from-[#1c2e4a] to-[#0f172a] rounded-2xl p-8 text-center text-white border border-slate-700 shadow-xl">
          <div className="text-5xl mb-3">📖</div>
          <h3 className="font-heading text-2xl font-bold text-amber-400 mb-2">
            iMockTest Solution & Answer Key Engine
          </h3>
          <p className="text-sm text-slate-300 mb-6 max-w-lg mx-auto leading-relaxed">
            Review the full question paper with question-by-question explanations,
            detailed steps, peer benchmark stats, and iMockTest question palette navigation.
          </p>

          <Link
            href={`/dashboard/tests/${test.id}/result/${attempt.id}/solutions`}
            className="inline-flex items-center gap-2 bg-[#0284c7] hover:bg-[#0369a1] text-white font-extrabold px-6 py-3.5 rounded-xl transition-all shadow-lg text-sm sm:text-base cursor-pointer"
          >
            <span>Launch Solution Engine</span>
            <span>→</span>
          </Link>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          7. BOTTOM ACTION BUTTONS
      ═══════════════════════════════════════════════════ */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-200 dark:border-slate-800">
        <Link
          href="/dashboard/tests"
          className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          ← Back to All Tests
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/tests/${test.id}`}
            className="px-4 py-2 rounded-xl border border-gray-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Test Information
          </Link>

          <Link
            href={`/dashboard/tests/${test.id}/result/${attempt.id}/solutions`}
            className="bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold px-5 py-2 rounded-xl transition-colors shadow-sm"
          >
            View Solutions →
          </Link>
        </div>
      </div>
    </div>
  );
}