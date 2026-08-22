"use client";

import { useState } from "react";
import Link from "next/link";
import TimeAnalysis from "./TimeAnalysis";
import RankPercentileCard from "./analytics/RankPercentileCard";
import ScoreDistributionChart from "./analytics/ScoreDistributionChart";
import PerformanceRadar from "./analytics/PerformanceRadar";
import CircularProgress from "./analytics/CircularProgress";
import SolutionsViewer from "./SolutionsViewer";

export default function ResultClient({
  attempt,
  test,
  testQuestions,
  questionAttemptMap = {},
  previousAttempts,
  percent,
  user,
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
  const answers = responses.answers || {};
  const tabSwitchCount = responses.tabSwitchCount || 0;

  const accuracy =
    attempt.totalCorrect + attempt.totalWrong > 0
      ? Math.round(
          (attempt.totalCorrect / (attempt.totalCorrect + attempt.totalWrong)) *
            100,
        )
      : 0;

  const gradeLabel =
    percent >= 90 ? "Outstanding" :
    percent >= 80 ? "Excellent" :
    percent >= 70 ? "Very Good" :
    percent >= 60 ? "Good" :
    percent >= 40 ? "Average" : "Needs Improvement";

  const gradeGradient =
    percent >= 80 ? "from-emerald-500 to-green-700" :
    percent >= 60 ? "from-blue-500 to-primary" :
    percent >= 40 ? "from-amber-500 to-orange-600" :
    "from-red-500 to-red-700";

  const tabs = [
    { key: "overview", label: "Overview", icon: "📊" },
    { key: "rank", label: "Rank & Percentile", icon: "🏆" },
    { key: "sections", label: "Sections", icon: "📚", hidden: !hasSections },
    { key: "time", label: "Time Analysis", icon: "⏱" },
    { key: "solutions", label: "Solutions", icon: "📖" },
  ];

  return (
    <div className="space-y-6">
      {/* ═══════════════════════════════════════════════════
          HERO SCORE CARD
      ═══════════════════════════════════════════════════ */}
      <div
        className={`bg-gradient-to-br ${gradeGradient} rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl`}
      >
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />

        <div className="relative z-10 grid md:grid-cols-2 gap-6 items-center">
          {/* Left: Score */}
          <div>
            <div className="text-xs uppercase tracking-widest text-white/70 font-bold mb-2">
              Your Result
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-7xl sm:text-8xl font-extrabold leading-none">
                {Math.round(percent)}
              </span>
              <span className="text-3xl font-bold text-white/80">%</span>
            </div>
            <div className="font-heading text-2xl font-bold mt-2">
              {gradeLabel}
            </div>
            <p className="text-white/80 text-sm mt-1">{test.title}</p>

            {rankData.rank && (
              <div className="mt-4 flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                  <span className="text-xs text-white/80">Rank</span>
                  <div className="text-lg font-extrabold">
                    #{rankData.rank}
                    <span className="text-xs text-white/70 ml-1">
                      /{rankData.totalAttempts}
                    </span>
                  </div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                  <span className="text-xs text-white/80">Percentile</span>
                  <div className="text-lg font-extrabold">
                    {rankData.percentile?.toFixed(1)}%
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Circular Progress */}
          <div className="flex justify-center md:justify-end">
            <CircularProgress
              percent={percent}
              size={200}
              strokeWidth={14}
              trackColor="rgba(255,255,255,0.2)"
              progressColor="white"
              label={`${score}/${totalMarks}`}
              sublabel="Marks"
            />
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <HeroStat icon="✓" label="Correct" value={attempt.totalCorrect || 0} />
          <HeroStat icon="✗" label="Wrong" value={attempt.totalWrong || 0} />
          <HeroStat icon="○" label="Skipped" value={attempt.totalSkipped || 0} />
          <HeroStat icon="🎯" label="Accuracy" value={`${accuracy}%`} />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          TABS NAVIGATION
      ═══════════════════════════════════════════════════ */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-1.5 flex gap-1 overflow-x-auto scrollbar-hide sticky top-4 z-30 shadow-sm">
        {tabs
          .filter((t) => !t.hidden)
          .map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.key
                  ? "bg-primary text-white shadow-md shadow-primary/30"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
      </div>

      {/* ═══════════════════════════════════════════════════
          TAB CONTENT
      ═══════════════════════════════════════════════════ */}

      {/* ─── OVERVIEW TAB ─── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon="⏱"
              label="Time Taken"
              value={formatTime(timeTakenSec)}
              subvalue={`of ${test.duration}m allowed`}
            />
            <MetricCard
              icon="📝"
              label="Questions"
              value={testQuestions.length}
              subvalue={`${attempt.totalCorrect || 0} correct`}
            />
            <MetricCard
              icon="🎯"
              label="Accuracy"
              value={`${accuracy}%`}
              subvalue="of attempted"
              color={accuracy >= 70 ? "green" : accuracy >= 50 ? "yellow" : "red"}
            />
            <MetricCard
              icon={tabSwitchCount > 0 ? "⚠️" : "✅"}
              label="Violations"
              value={tabSwitchCount}
              subvalue={tabSwitchCount > 0 ? "detected" : "clean attempt"}
              color={tabSwitchCount > 0 ? "red" : "green"}
            />
          </div>

          {/* Active Time */}
          {activeTimeMs && (
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
                  🎯
                </div>
                <div>
                  <div className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    Active Solving Time
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Excludes idle time and tab-away periods
                  </p>
                </div>
              </div>
              <span className="text-2xl font-extrabold text-primary">
                {formatMs(activeTimeMs)}
              </span>
            </div>
          )}

          {/* Performance Breakdown Chart */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold mb-4">
                Answer Breakdown
              </h3>
              <div className="space-y-3">
                <ProgressBar
                  label="Correct"
                  value={attempt.totalCorrect || 0}
                  total={testQuestions.length}
                  color="bg-green-500"
                />
                <ProgressBar
                  label="Wrong"
                  value={attempt.totalWrong || 0}
                  total={testQuestions.length}
                  color="bg-red-500"
                />
                <ProgressBar
                  label="Skipped"
                  value={attempt.totalSkipped || 0}
                  total={testQuestions.length}
                  color="bg-gray-400"
                />
              </div>
            </div>

            {/* Comparison with Toppers */}
            {topperStats && (
              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold mb-4">
                  You vs Others
                </h3>
                <div className="space-y-4">
                  <ComparisonBar
                    label="Your Score"
                    value={percent}
                    color="bg-primary"
                    isYou
                  />
                  <ComparisonBar
                    label="Average"
                    value={topperStats.avgPercent}
                    color="bg-gray-400"
                  />
                  <ComparisonBar
                    label="Topper"
                    value={topperStats.topPercent}
                    color="bg-yellow-500"
                  />
                  <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
                    Based on {topperStats.totalUsers} student attempts
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Tab Switch Warning */}
          {tabSwitchCount > 0 && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl p-5 flex items-start gap-4">
              <div className="text-3xl">⚠️</div>
              <div>
                <h3 className="font-bold text-red-800 dark:text-red-200">
                  Tab Switch Detected
                </h3>
                <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                  You switched tabs {tabSwitchCount} time
                  {tabSwitchCount > 1 ? "s" : ""} during the test.
                </p>
              </div>
            </div>
          )}

          {/* Previous Attempts */}
          {previousAttempts.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold mb-4">
                Previous Attempts
              </h3>
              <div className="space-y-2">
                {previousAttempts.map((prev, i) => {
                  const prevPercent = (prev.score / test.totalMarks) * 100;
                  const diff = percent - prevPercent;
                  return (
                    <div
                      key={prev.id}
                      className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50"
                    >
                      <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                        #{previousAttempts.length - i}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm">
                          {prev.score}/{test.totalMarks} ({Math.round(prevPercent)}%)
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(prev.submittedAt).toLocaleString("en-IN")}
                        </div>
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          diff > 0
                            ? "text-green-600"
                            : diff < 0
                              ? "text-red-600"
                              : "text-gray-500"
                        }`}
                      >
                        {diff > 0 ? `📈 +${diff.toFixed(1)}%` :
                         diff < 0 ? `📉 ${diff.toFixed(1)}%` : "➖ Same"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── RANK TAB ─── */}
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

      {/* ─── SECTIONS TAB ─── */}
      {activeTab === "sections" && hasSections && (
        <div className="space-y-6">
          <PerformanceRadar sectionStats={sectionStats} />

          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800">
              <h3 className="font-heading text-lg font-bold">Section Breakdown</h3>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {sectionStats.map(
                ({ section, totalQuestions, correct, wrong, skipped, earnedMarks, maxMarks, accuracy }) => {
                  const sectionPercent =
                    maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 0;
                  const barColor =
                    sectionPercent >= 80 ? "bg-green-500" :
                    sectionPercent >= 60 ? "bg-yellow-500" :
                    sectionPercent >= 30 ? "bg-orange-500" : "bg-red-500";

                  return (
                    <div key={section.id} className="p-5">
                      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-400 w-5">
                            {section.order}
                          </span>
                          <div>
                            <span className="font-semibold text-sm">
                              {section.name}
                            </span>
                            {section.subject && (
                              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                                {section.subject.name}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-extrabold ${
                            sectionPercent >= 60 ? "text-green-600" : "text-red-600"
                          }`}>
                            {earnedMarks}/{maxMarks}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({sectionPercent}%)
                          </span>
                        </div>
                      </div>

                      <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${Math.min(sectionPercent, 100)}%` }}
                        />
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <StatPill label="Correct" value={correct} total={totalQuestions}
                          color="bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400" />
                        <StatPill label="Wrong" value={wrong} total={totalQuestions}
                          color="bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400" />
                        <StatPill label="Skipped" value={skipped} total={totalQuestions}
                          color="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400" />
                        {correct + wrong > 0 && (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 ml-auto">
                            {accuracy}% accuracy
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TIME ANALYSIS TAB ─── */}
      {activeTab === "time" && (
        <TimeAnalysis attemptId={attempt.id} testId={test.id} />
      )}

   

{/* ─── SOLUTIONS TAB ─── */}
{activeTab === "solutions" && (
  <div className="bg-gradient-to-br from-primary/5 to-blue-500/5 border-2 border-dashed border-primary/30 rounded-2xl p-8 text-center">
    <div className="text-6xl mb-4">📖</div>
    <h3 className="font-heading text-2xl font-extrabold text-gray-900 dark:text-gray-100 mb-2">
      View Full Solutions
    </h3>
    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
      Open the full-screen solutions viewer with question-by-question explanations,
      peer benchmarks, timing analysis, and filters.
    </p>
    <Link
      href={`/dashboard/tests/${test.id}/result/${attempt.id}/solutions`}
      className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl transition-colors shadow-lg shadow-primary/30"
    >
      <span>Open Solutions Viewer</span>
      <span>→</span>
    </Link>

    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
      <FeaturePill icon="✓" label="Correct answers" />
      <FeaturePill icon="💡" label="Explanations" />
      <FeaturePill icon="⏱" label="Your timing" />
      <FeaturePill icon="📊" label="Peer benchmark" />
    </div>
  </div>
)}

      {/* ═══════════════════════════════════════════════════
          ACTIONS
      ═══════════════════════════════════════════════════ */}
      <div className="flex flex-wrap gap-3 justify-center sm:justify-start pt-4">
        <Link
          href="/dashboard/tests"
          className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl transition-colors"
        >
          Browse More Tests
        </Link>
        <Link
          href={`/dashboard/tests/${test.id}`}
          className="border-2 border-gray-200 dark:border-slate-700 hover:border-primary text-gray-700 dark:text-gray-200 font-bold px-6 py-3 rounded-xl transition-colors"
        >
          Test Details
        </Link>
      </div>
    </div>
  );
}

// ── Sub-components ──

function HeroStat({ icon, label, value }) {
  return (
    <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
      <div className="text-xl mb-0.5">{icon}</div>
      <div className="text-xl font-extrabold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-white/80 font-semibold">
        {label}
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, subvalue, color = "default" }) {
  const colorClasses = {
    green: "text-green-600 dark:text-green-400",
    yellow: "text-yellow-600 dark:text-yellow-400",
    red: "text-red-600 dark:text-red-400",
    default: "text-gray-900 dark:text-gray-100",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-2xl font-extrabold ${colorClasses[color]}`}>
        {value}
      </div>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-1">
        {label}
      </div>
      {subvalue && (
        <div className="text-[10px] text-gray-400 mt-0.5">{subvalue}</div>
      )}
    </div>
  );
}

function ProgressBar({ label, value, total, color }) {
  const percent = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </span>
        <span className="text-gray-500">
          {value} / {total}
        </span>
      </div>
      <div className="h-3 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function ComparisonBar({ label, value, color, isYou }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className={`font-semibold ${
          isYou ? "text-primary" : "text-gray-700 dark:text-gray-300"
        }`}>
          {label} {isYou && "(You)"}
        </span>
        <span className="text-gray-700 dark:text-gray-300 font-bold">
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-3 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}

function StatPill({ label, value, total, color }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${color}`}
    >
      <span className="font-extrabold">{value}</span>
      <span className="opacity-70">/ {total}</span>
      <span className="opacity-60">{label}</span>
    </span>
  );
}

function FeaturePill({ icon, label }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-3 text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">
        {label}
      </div>
    </div>
  );
}