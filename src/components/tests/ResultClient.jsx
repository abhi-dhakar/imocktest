"use client";

import Link from "next/link";
import { getDifficultyClass } from "@/lib/constants";

export default function ResultClient({
  attempt,
  test,
  testQuestions,
  previousAttempts,
  percent,
  user,
  sections = [],
  sectionStats = [],
  unassignedStats = null,
}) {
  const score = attempt.score || 0;
  const totalMarks = test.totalMarks || 1;
  const timeTakenSec = attempt.totalTimeTaken || 0;
  const hasSections = sections.length > 0 && sectionStats.length > 0;

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const responses = attempt.responses || {};
  const answers = responses.answers || {};
  const tabSwitchCount = responses.tabSwitchCount || 0;

  // Grade
  const gradeColor =
    percent >= 80
      ? "bg-green-500"
      : percent >= 60
        ? "bg-yellow-500"
        : "bg-red-500";
  const gradeLabel =
    percent >= 80 ? "Excellent" : percent >= 60 ? "Pass" : "Needs Work";

  return (
    <div className="space-y-6">
      {/* ── Score Card ── */}
      <div className="bg-gradient-to-br from-primary to-blue-800 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 text-9xl opacity-10 rotate-12">
          🏆
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row gap-8 items-start sm:items-center">
          <div>
            <div className="text-6xl font-extrabold">
              {Math.round(percent)}%
            </div>
            <div className="font-heading text-xl font-bold mt-1">
              {gradeLabel}
            </div>
            <p className="text-blue-100 text-sm mt-2">{test.title}</p>
          </div>
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Score" value={`${score}/${totalMarks}`} />
            <StatCard label="Correct" value={attempt.totalCorrect || 0} />
            <StatCard label="Wrong" value={attempt.totalWrong || 0} />
            <StatCard label="Skipped" value={attempt.totalSkipped || 0} />
          </div>
        </div>
        <div className="mt-6 h-3 bg-white/20 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${gradeColor} transition-all`}
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-blue-100 mt-2">
          <span>0%</span>
          <span>Passing: 60%</span>
          <span>100%</span>
        </div>
      </div>

      {/* ── Details Grid ── */}
      <div className="grid md:grid-cols-3 gap-4">
        <InfoCard
          label="Time Taken"
          value={formatTime(timeTakenSec)}
          icon="⏱"
        />
        <InfoCard label="Questions" value={testQuestions.length} icon="📝" />
        <InfoCard
          label="Tab Switches"
          value={tabSwitchCount}
          icon={tabSwitchCount > 0 ? "⚠️" : "✅"}
          highlight={tabSwitchCount > 0 ? "text-red-600" : "text-green-600"}
        />
      </div>

      {/* ── Tab Switch Warning ── */}
      {tabSwitchCount > 0 && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl p-5 flex items-start gap-4">
          <div className="text-3xl">⚠️</div>
          <div>
            <h3 className="font-bold text-red-800 dark:text-red-200">
              Tab Switch Detected
            </h3>
            <p className="text-sm text-red-700 dark:text-red-400 mt-1">
              You switched tabs {tabSwitchCount} time
              {tabSwitchCount > 1 ? "s" : ""} during the test. This has been
              recorded for integrity review.
            </p>
          </div>
        </div>
      )}

      {/* ── Section Breakdown ── */}
      {hasSections && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-bold">
                Section Breakdown
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Performance across each section
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              {sections.length} sections
            </span>
          </div>

          {/* Section rows */}
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {sectionStats.map(
              ({
                section,
                totalQuestions,
                correct,
                wrong,
                skipped,
                earnedMarks,
                maxMarks,
                accuracy,
              }) => {
                const sectionPercent =
                  maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 0;
                const barColor =
                  sectionPercent >= 80
                    ? "bg-green-500"
                    : sectionPercent >= 60
                      ? "bg-yellow-500"
                      : sectionPercent >= 30
                        ? "bg-orange-500"
                        : "bg-red-500";

                return (
                  <div key={section.id} className="p-5">
                    {/* Section name + score */}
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
                        <span
                          className={`text-sm font-extrabold ${
                            sectionPercent >= 60
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {earnedMarks}/{maxMarks}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({sectionPercent}%)
                        </span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${Math.min(sectionPercent, 100)}%` }}
                      />
                    </div>

                    {/* Stats pills */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatPill
                        label="Correct"
                        value={correct}
                        total={totalQuestions}
                        color="bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                      />
                      <StatPill
                        label="Wrong"
                        value={wrong}
                        total={totalQuestions}
                        color="bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                      />
                      <StatPill
                        label="Skipped"
                        value={skipped}
                        total={totalQuestions}
                        color="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400"
                      />
                      {correct + wrong > 0 && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 ml-auto">
                          {accuracy}% accuracy
                        </span>
                      )}
                    </div>

                    {/* Advisory duration hint */}
                    {section.duration && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                        ⏱ Advisory time: {section.duration} min
                      </p>
                    )}
                  </div>
                );
              },
            )}

            {/* Unassigned questions row (if any) */}
            {unassignedStats && (
              <div className="p-5 bg-gray-50 dark:bg-slate-800/50">
                <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                    Other Questions (unassigned)
                  </span>
                  <span className="text-sm font-extrabold text-gray-600 dark:text-gray-300">
                    {unassignedStats.earnedMarks}/{unassignedStats.maxMarks}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <StatPill
                    label="Correct"
                    value={unassignedStats.correct}
                    total={unassignedStats.totalQuestions}
                    color="bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                  />
                  <StatPill
                    label="Wrong"
                    value={unassignedStats.wrong}
                    total={unassignedStats.totalQuestions}
                    color="bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                  />
                  <StatPill
                    label="Skipped"
                    value={unassignedStats.skipped}
                    total={unassignedStats.totalQuestions}
                    color="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary footer */}
          <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-100 dark:border-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-lg font-extrabold text-green-600 dark:text-green-400">
                  {sectionStats.reduce((s, x) => s + x.correct, 0)}
                </div>
                <div className="text-xs text-gray-500">Total Correct</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-red-600 dark:text-red-400">
                  {sectionStats.reduce((s, x) => s + x.wrong, 0)}
                </div>
                <div className="text-xs text-gray-500">Total Wrong</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-gray-500">
                  {sectionStats.reduce((s, x) => s + x.skipped, 0)}
                </div>
                <div className="text-xs text-gray-500">Total Skipped</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-primary">
                  {(() => {
                    const totalCorrect = sectionStats.reduce(
                      (s, x) => s + x.correct,
                      0,
                    );
                    const totalAttempted = sectionStats.reduce(
                      (s, x) => s + x.correct + x.wrong,
                      0,
                    );
                    return totalAttempted > 0
                      ? `${Math.round((totalCorrect / totalAttempted) * 100)}%`
                      : "—";
                  })()}
                </div>
                <div className="text-xs text-gray-500">Overall Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Previous Attempts ── */}
      {previousAttempts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="font-heading text-lg font-bold mb-4">
            Previous Attempts
          </h3>
          <div className="space-y-2">
            {previousAttempts.map((prev, i) => {
              const prevPercent = (prev.score / test.totalMarks) * 100;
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
                      Score: {prev.score}/{test.totalMarks} (
                      {Math.round(prevPercent)}%)
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(prev.submittedAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-green-600">
                    {prev.score > score
                      ? "📈 Better"
                      : prev.score < score
                        ? "📉 Lower"
                        : "➖ Same"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Actions ── */}
      <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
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

// ── Sub-components ────────────────────────────────────────

function StatCard({ label, value }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 text-center backdrop-blur-sm">
      <div className="text-xs text-blue-100">{label}</div>
      <div className="text-xl font-extrabold">{value}</div>
    </div>
  );
}

function InfoCard({
  label,
  value,
  icon,
  highlight = "text-gray-700 dark:text-gray-300",
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-2xl font-extrabold ${highlight}`}>{value}</div>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-1">
        {label}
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
