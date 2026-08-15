"use client";

import { useState } from "react";
import Link from "next/link";
import { TEST_TYPES } from "@/lib/constants";
import CloudinaryImage from "../CloudinaryImage";

export default function TestsList({
  levels,
  allTests,
  subjects,
  userAttempts,
  unlockedLevels,
  user,
  filter,
}) {
  const [activeTab, setActiveTab] = useState("full_mock");

  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [selectedTopicId, setSelectedTopicId] = useState(null);

  const attemptedIds = new Set(userAttempts.map((a) => a.testId));

  const filterTests = (tests) => {
    if (filter === "attempted")
      return tests.filter((t) => attemptedIds.has(t.id));
    if (filter === "unattempted")
      return tests.filter((t) => !attemptedIds.has(t.id));
    return tests;
  };

  // Categorize tests by type
  const fullMockTests = allTests.filter((t) => t.testType === "FULL_MOCK");
  const pyqTests = allTests.filter((t) => t.testType === "PREVIOUS_YEAR");
  const sectionalTests = allTests.filter((t) => t.testType === "SECTIONAL");
  const chapterTests = allTests.filter((t) => t.testType === "CHAPTER");
  const topicTests = allTests.filter((t) => t.testType === "TOPIC");

  const tabs = [
    {
      key: "full_mock",
      label: "Full Test",
      icon: "/staticIcons/test.webp",
      count: fullMockTests.length,
    },
    {
      key: "pyq",
      label: "PYQ Test",
      icon: "/staticIcons/exam.webp",
      count: pyqTests.length,
    },
    {
      key: "subject",
      label: "Subject Test",
      icon: "/staticIcons/books.webp",
      count: sectionalTests.length,
    },
    {
      key: "chapter",
      label: "Chapter Test",
      icon: "/staticIcons/chapter.webp",
      count: chapterTests.length,
    },
    {
      key: "topic",
      label: "Topic Test",
      icon: "/staticIcons/topic.webp",
      count: topicTests.length,
    },
  ];

  const handleTabChange = (key) => {
    setActiveTab(key);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
    setSelectedTopicId(null);
  };

  const testsBySubjectId = (subjectId, pool) =>
    pool.filter((t) => t.subjectId === subjectId);
  const testsByChapterId = (chapterId, pool) =>
    pool.filter((t) => t.chapterId === chapterId);
  const testsByTopicId = (topicId, pool) =>
    pool.filter((t) => t.topicId === topicId);

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.key
                ? "bg-primary text-white shadow-lg shadow-primary/20"
                : "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 hover:border-primary/50"
            }`}
          >
            <span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tab.icon} alt={tab.label} className="w-5 h-5" />
            </span>
            <span>{tab.label}</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                activeTab === tab.key
                  ? "bg-white/20"
                  : "bg-gray-100 dark:bg-slate-800"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* FULL MOCK TAB — unified level-grouped structure */}
      {activeTab === "full_mock" && (
        <LevelGroupedTests
          tests={filterTests(fullMockTests)}
          levels={levels}
          unlockedLevels={unlockedLevels}
          attemptedIds={attemptedIds}
          userAttempts={userAttempts}
          user={user}
          emptyIcon="/staticIcons/test.webp"
          emptyTitle="No Full Mock Tests"
          emptyText="Full mock tests will appear here once added."
        />
      )}

      {/* PYQ TAB — grouped by level */}
      {activeTab === "pyq" && (
        <LevelGroupedTests
          tests={filterTests(pyqTests)}
          levels={levels}
          unlockedLevels={unlockedLevels}
          attemptedIds={attemptedIds}
          userAttempts={userAttempts}
          user={user}
          emptyIcon="/staticIcons/exam.webp"
          emptyTitle="No PYQ Tests"
          emptyText="Previous year tests will appear here once added."
        />
      )}

      {/* SUBJECT TAB */}
      {activeTab === "subject" && (
        <>
          {!selectedSubjectId ? (
            <div>
              <h2 className="font-heading text-lg font-bold mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/staticIcons/books.webp"
                  alt="Subjects"
                  className="w-6 h-6 inline-block mr-2"
                />
                Select a Subject
              </h2>

              {(() => {
                const subjectsWithTests = subjects.filter(
                  (s) => testsBySubjectId(s.id, sectionalTests).length > 0,
                );

                if (subjectsWithTests.length === 0) {
                  return (
                    <EmptyState
                      icon="/staticIcons/books.webp"
                      title="No Subject Tests"
                      text="Subject-wise tests will appear here once added."
                    />
                  );
                }

                return (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {subjectsWithTests.map((subject) => {
                      const subTests = testsBySubjectId(
                        subject.id,
                        sectionalTests,
                      );
                      const done = subTests.filter((t) =>
                        attemptedIds.has(t.id),
                      ).length;
                      const progress =
                        subTests.length > 0
                          ? Math.round((done / subTests.length) * 100)
                          : 0;

                      return (
                        <SelectionCard
                          key={subject.id}
                          icon="/staticIcons/books.webp"
                          title={subject.name}
                          subtitle={`${subTests.length} tests`}
                          done={done}
                          progress={progress}
                          color="primary"
                          onClick={() => setSelectedSubjectId(subject.id)}
                        />
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          ) : (
            <SelectedView
              backLabel="All Subjects"
              onBack={() => setSelectedSubjectId(null)}
              title={subjects.find((s) => s.id === selectedSubjectId)?.name}
              icon="/staticIcons/books.webp"
            >
              <LevelGroupedTests
                tests={filterTests(
                  testsBySubjectId(selectedSubjectId, sectionalTests),
                )}
                levels={levels}
                unlockedLevels={unlockedLevels}
                attemptedIds={attemptedIds}
                userAttempts={userAttempts}
                user={user}
                emptyIcon="/staticIcons/books.webp"
                emptyTitle="No Tests"
                emptyText={`No ${filter !== "all" ? filter : ""} tests for this subject.`}
              />
            </SelectedView>
          )}
        </>
      )}

      {/* CHAPTER TAB */}
      {activeTab === "chapter" && (
        <>
          {!selectedChapterId ? (
            <div className="space-y-6">
              {(() => {
                const subjectsWithChapterTests = subjects.filter((subject) =>
                  subject.chapters.some(
                    (ch) => testsByChapterId(ch.id, chapterTests).length > 0,
                  ),
                );

                if (subjectsWithChapterTests.length === 0) {
                  return (
                    <EmptyState
                      icon="/staticIcons/chapter.webp"
                      title="No Chapter Tests"
                      text="Chapter-wise tests will appear here once added."
                    />
                  );
                }

                return subjectsWithChapterTests.map((subject) => {
                  const chaptersWithTests = subject.chapters.filter(
                    (ch) => testsByChapterId(ch.id, chapterTests).length > 0,
                  );

                  return (
                    <div key={subject.id}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/staticIcons/books.webp"
                            alt={subject.name}
                            className="w-4 h-4"
                          />
                        </div>
                        <h3 className="font-heading font-bold text-base">
                          {subject.name}
                        </h3>
                        <span className="text-xs text-gray-400">
                          {chaptersWithTests.length} chapters
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 ml-0 sm:ml-10 mb-2">
                        {chaptersWithTests.map((chapter) => {
                          const chTests = testsByChapterId(
                            chapter.id,
                            chapterTests,
                          );
                          const done = chTests.filter((t) =>
                            attemptedIds.has(t.id),
                          ).length;
                          const progress =
                            chTests.length > 0
                              ? Math.round((done / chTests.length) * 100)
                              : 0;

                          return (
                            <SelectionCard
                              key={chapter.id}
                              icon="/staticIcons/chapter.webp"
                              title={chapter.name}
                              subtitle={`${chTests.length} tests`}
                              done={done}
                              progress={progress}
                              color="indigo"
                              onClick={() => setSelectedChapterId(chapter.id)}
                              small
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          ) : (
            (() => {
              const chapter = subjects
                .flatMap((s) => s.chapters)
                .find((c) => c.id === selectedChapterId);
              const parentSubject = subjects.find((s) =>
                s.chapters.some((c) => c.id === selectedChapterId),
              );

              return (
                <SelectedView
                  backLabel={`${parentSubject?.name || ""} Chapters`}
                  onBack={() => setSelectedChapterId(null)}
                  title={chapter?.name}
                  icon="/staticIcons/chapter.webp"
                >
                  <LevelGroupedTests
                    tests={filterTests(
                      testsByChapterId(selectedChapterId, chapterTests),
                    )}
                    levels={levels}
                    unlockedLevels={unlockedLevels}
                    attemptedIds={attemptedIds}
                    userAttempts={userAttempts}
                    user={user}
                    emptyIcon="/staticIcons/chapter.webp"
                    emptyTitle="No Tests"
                    emptyText={`No ${filter !== "all" ? filter : ""} tests for this chapter.`}
                  />
                </SelectedView>
              );
            })()
          )}
        </>
      )}

      {/* TOPIC TAB */}
      {activeTab === "topic" && (
        <>
          {!selectedTopicId ? (
            <div className="space-y-6">
              {(() => {
                const subjectsWithTopicTests = subjects.filter((subject) =>
                  subject.chapters.some((ch) =>
                    ch.topics.some(
                      (t) => testsByTopicId(t.id, topicTests).length > 0,
                    ),
                  ),
                );

                if (subjectsWithTopicTests.length === 0) {
                  return (
                    <EmptyState
                      icon="/staticIcons/topic.webp"
                      title="No Topic Tests"
                      text="Topic-wise tests will appear here once added."
                    />
                  );
                }

                return subjectsWithTopicTests.map((subject) => {
                  const chaptersWithTopicTests = subject.chapters.filter((ch) =>
                    ch.topics.some(
                      (t) => testsByTopicId(t.id, topicTests).length > 0,
                    ),
                  );

                  return (
                    <div key={subject.id}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/staticIcons/books.webp"
                            alt={subject.name}
                            className="w-4 h-4"
                          />
                        </div>
                        <h3 className="font-heading font-bold text-base">
                          {subject.name}
                        </h3>
                      </div>

                      <div className="space-y-4 ml-0 sm:ml-10">
                        {chaptersWithTopicTests.map((chapter) => {
                          const topicsWithTests = chapter.topics.filter(
                            (t) => testsByTopicId(t.id, topicTests).length > 0,
                          );

                          return (
                            <div key={chapter.id}>
                              <div className="flex items-center gap-2 mb-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src="/staticIcons/chapter.webp"
                                  alt={chapter.name}
                                  className="w-4 h-4"
                                />
                                <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400">
                                  {chapter.name}
                                </h4>
                                <span className="text-xs text-gray-400">
                                  {topicsWithTests.length} topics
                                </span>
                              </div>

                              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 ml-0 sm:ml-6">
                                {topicsWithTests.map((topic) => {
                                  const tTests = testsByTopicId(
                                    topic.id,
                                    topicTests,
                                  );
                                  const done = tTests.filter((t) =>
                                    attemptedIds.has(t.id),
                                  ).length;
                                  const progress =
                                    tTests.length > 0
                                      ? Math.round((done / tTests.length) * 100)
                                      : 0;

                                  return (
                                    <SelectionCard
                                      key={topic.id}
                                      icon="/staticIcons/topic.webp"
                                      title={topic.name}
                                      subtitle={`${tTests.length} tests`}
                                      done={done}
                                      progress={progress}
                                      color="teal"
                                      onClick={() =>
                                        setSelectedTopicId(topic.id)
                                      }
                                      small
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          ) : (
            (() => {
              const topic = subjects
                .flatMap((s) => s.chapters.flatMap((c) => c.topics))
                .find((t) => t.id === selectedTopicId);
              const parentChapter = subjects
                .flatMap((s) => s.chapters)
                .find((c) => c.topics.some((t) => t.id === selectedTopicId));
              const parentSubject = subjects.find((s) =>
                s.chapters.some((c) =>
                  c.topics.some((t) => t.id === selectedTopicId),
                ),
              );

              return (
                <SelectedView
                  backLabel="All Topics"
                  onBack={() => setSelectedTopicId(null)}
                  title={topic?.name}
                  icon="/staticIcons/topic.webp"
                  breadcrumbs={[
                    parentSubject?.name,
                    parentChapter?.name,
                  ].filter(Boolean)}
                >
                  <LevelGroupedTests
                    tests={filterTests(
                      testsByTopicId(selectedTopicId, topicTests),
                    )}
                    levels={levels}
                    unlockedLevels={unlockedLevels}
                    attemptedIds={attemptedIds}
                    userAttempts={userAttempts}
                    user={user}
                    emptyIcon="/staticIcons/topic.webp"
                    emptyTitle="No Tests"
                    emptyText={`No ${filter !== "all" ? filter : ""} tests for this topic.`}
                  />
                </SelectedView>
              );
            })()
          )}
        </>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// ✅ NEW: LevelGroupedTests
// Groups a list of tests by level, respecting lock status
// Used by Subject/Chapter/Topic/PYQ tabs
// ═════════════════════════════════════════════════════════════
function LevelGroupedTests({
  tests,
  levels,
  unlockedLevels,
  attemptedIds,
  userAttempts,
  user,
  emptyIcon,
  emptyTitle,
  emptyText,
}) {
  // ✅ Track which levels are expanded (default: all collapsed)
  const [expandedLevels, setExpandedLevels] = useState(new Set());
  const [practiceExpanded, setPracticeExpanded] = useState(false);

  const toggleLevel = (id) => {
    setExpandedLevels((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (!tests || tests.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} text={emptyText} />;
  }

  // Group tests by levelId
  const grouped = new Map();
  const noLevel = [];

  for (const test of tests) {
    if (test.levelId) {
      if (!grouped.has(test.levelId)) grouped.set(test.levelId, []);
      grouped.get(test.levelId).push(test);
    } else {
      noLevel.push(test);
    }
  }

  return (
    <div className="space-y-3">
      {/* Level sections */}
      {levels.map((level) => {
        const levelTests = grouped.get(level.id);
        if (!levelTests || levelTests.length === 0) return null;

        const isUnlocked = unlockedLevels.has(level.id);
        const isPremiumLocked = level.isPremium && !user.isPremium;
        const isLocked = !isUnlocked || isPremiumLocked;
        const isExpanded = expandedLevels.has(level.id);
        const doneCount = levelTests.filter((t) =>
          attemptedIds.has(t.id),
        ).length;
        const progress =
          levelTests.length > 0
            ? Math.round((doneCount / levelTests.length) * 100)
            : 0;

        return (
          <div
            key={level.id}
            className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all ${
              isLocked
                ? "border-gray-200 dark:border-slate-800 opacity-70"
                : isExpanded
                  ? "border-primary/40 shadow-sm shadow-primary/5"
                  : "border-gray-200 dark:border-slate-800"
            }`}
          >
            {/* Level header (clickable) */}
            <button
              onClick={() => !isLocked && toggleLevel(level.id)}
              disabled={isLocked}
              className={`w-full p-4 flex items-center gap-3 text-left transition-colors ${
                isLocked
                  ? "cursor-not-allowed"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800/40 cursor-pointer"
              }`}
            >
              {/* Badge (always shown) with lock overlay when locked */}
              <div className="relative flex-shrink-0">
                <div
                  className={`h-11 w-11 rounded-xl flex items-center justify-center overflow-hidden ${
                    isLocked
                      ? "bg-gray-100 dark:bg-slate-800 "
                      : "bg-primary/5"
                  }`}
                >
                  <CloudinaryImage
                    src={level.badge}
                    type="exam"
                    width={36}
                    height={36}
                    alt={level.name}
                  />
                </div>

                {/* Lock overlay at bottom-right corner */}
                {isLocked && (
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
                    <svg
                      className="h-3 w-3 text-gray-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-sm">
                    Level {level.number}: {level.name}
                  </h4>
                  {level.isPremium && (
                    <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded-full">
                      ⭐ PRO
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {levelTests.length} tests • {doneCount} done
                </div>
                {!isLocked && levelTests.length > 0 && (
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1 max-w-[180px] h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-primary">
                      {progress}%
                    </span>
                  </div>
                )}
                {isLocked && (
                  <div className="text-[11px] text-red-500 mt-1 font-medium">
                    {isPremiumLocked
                      ? "Upgrade to Premium to unlock"
                      : `Score ${level.minScoreToUnlock}%+ in previous level`}
                  </div>
                )}
              </div>

              {/* Right side: Upgrade button OR chevron */}
              {isPremiumLocked ? (
                <Link
                  href="/pricing"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-3 py-1.5 rounded-lg flex-shrink-0"
                >
                  Upgrade
                </Link>
              ) : !isLocked ? (
                <ChevronIcon isExpanded={isExpanded} />
              ) : null}
            </button>

            {/* Tests grid (only when expanded and unlocked) */}
            {isExpanded && !isLocked && (
              <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/40 dark:bg-slate-800/20 p-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {levelTests.map((test) => (
                    <TestCard
                      key={test.id}
                      test={test}
                      isAttempted={attemptedIds.has(test.id)}
                      userAttempt={userAttempts.find(
                        (a) => a.testId === test.id,
                      )}
                      user={user}
                      isLevelLocked={isLocked}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Practice (no-level) tests — also collapsible */}
      {noLevel.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => setPracticeExpanded((s) => !s)}
            className="w-full p-4 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
          >
            <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/staticIcons/test.webp"
                alt="Practice"
                className="w-6 h-6"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm">Practice Tests</h4>
              <p className="text-xs text-gray-500 mt-0.5">
                {noLevel.length} tests • No level requirement
              </p>
            </div>
            <ChevronIcon isExpanded={practiceExpanded} />
          </button>

          {practiceExpanded && (
            <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/40 dark:bg-slate-800/20 p-4">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {noLevel.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    isAttempted={attemptedIds.has(test.id)}
                    userAttempt={userAttempts.find((a) => a.testId === test.id)}
                    user={user}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// SELECTION CARD
// ═════════════════════════════════════════════════════════════
function SelectionCard({
  icon,
  title,
  subtitle,
  done,
  progress,
  color,
  onClick,
  small = false,
}) {
  const colors = {
    primary: {
      iconBg: "bg-primary/10 text-primary",
      progressBg: "bg-primary",
      doneTxt: "text-primary",
      hoverBorder: "hover:border-primary",
      hoverShadow: "hover:shadow-primary/5",
      arrow: "text-primary",
    },
    indigo: {
      iconBg: "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600",
      progressBg: "bg-indigo-500",
      doneTxt: "text-indigo-600",
      hoverBorder: "hover:border-indigo-400",
      hoverShadow: "hover:shadow-indigo-500/5",
      arrow: "text-indigo-600",
    },
    teal: {
      iconBg: "bg-teal-50 dark:bg-teal-950/30 text-teal-600",
      progressBg: "bg-teal-500",
      doneTxt: "text-teal-600",
      hoverBorder: "hover:border-teal-400",
      hoverShadow: "hover:shadow-teal-500/5",
      arrow: "text-teal-600",
    },
  };

  const c = colors[color] || colors.primary;

  return (
    <button
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl ${
        small ? "p-4" : "p-5"
      } text-left ${c.hoverBorder} hover:shadow-lg ${c.hoverShadow} transition-all cursor-pointer group`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`${small ? "h-10 w-10 text-lg" : "h-12 w-12 text-2xl"} rounded-xl ${c.iconBg} flex items-center justify-center`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} alt={title} className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h3
            className={`font-bold ${small ? "text-sm" : ""} group-hover:text-primary transition-colors`}
          >
            {title}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs mb-2">
        <span className="text-gray-500">{done} done</span>
        <span className={`font-semibold ${c.doneTxt}`}>{progress}%</span>
      </div>

      <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${c.progressBg} rounded-full transition-all`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className={`mt-3 text-right text-xs font-semibold ${c.arrow} opacity-0 group-hover:opacity-100 transition-opacity`}
      >
        View Tests →
      </div>
    </button>
  );
}

// ═════════════════════════════════════════════════════════════
// SELECTED VIEW
// ═════════════════════════════════════════════════════════════
function SelectedView({
  backLabel,
  onBack,
  title,
  icon,
  breadcrumbs = [],
  children,
}) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <button
          onClick={onBack}
          className="h-8 w-8 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer text-sm"
        >
          ←
        </button>
        <button
          onClick={onBack}
          className="text-sm text-primary font-semibold hover:underline cursor-pointer"
        >
          {backLabel}
        </button>
        {breadcrumbs.length > 0 && (
          <>
            {breadcrumbs.map((bc, i) => (
              <span key={i} className="flex items-center gap-2 text-sm">
                <span className="text-gray-300 dark:text-gray-600">/</span>
                <span className="text-gray-500">{bc}</span>
              </span>
            ))}
          </>
        )}
        <span className="text-gray-300 dark:text-gray-600">/</span>
        <span className="font-semibold text-sm text-gray-700 dark:text-gray-300">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} alt={title} className="w-4 h-4 inline-block mr-1" />
          {title}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 mb-4 flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} alt={title} className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold">{title}</h2>
          <p className="text-xs text-gray-500 mt-0.5">Tests available below</p>
        </div>
      </div>

      {children}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// TEST CARD (now supports isLevelLocked prop)
// ═════════════════════════════════════════════════════════════
function TestCard({
  test,
  isAttempted,
  userAttempt,
  user,
  isLevelLocked = false,
}) {
  const testType = TEST_TYPES.find((t) => t.value === test.testType);

  const isPremiumLocked = test.accessType === "PREMIUM" && !user?.isPremium;

  const isFullyLocked = isLevelLocked || isPremiumLocked;

  const scorePercent = userAttempt
    ? Math.min(100, Math.round((userAttempt.score / test.totalMarks) * 100))
    : null;

  const getScoreStyles = () => {
    if (scorePercent >= 80) {
      return {
        text: "text-green-600 dark:text-green-400",
        bar: "bg-green-500",
        bg: "bg-green-50 dark:bg-green-950/20",
        border: "border-green-100 dark:border-green-900/30",
      };
    }

    if (scorePercent >= 60) {
      return {
        text: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
        bg: "bg-amber-50 dark:bg-amber-950/20",
        border: "border-amber-100 dark:border-amber-900/30",
      };
    }

    return {
      text: "text-red-600 dark:text-red-400",
      bar: "bg-red-500",
      bg: "bg-red-50 dark:bg-red-950/20",
      border: "border-red-100 dark:border-red-900/30",
    };
  };

  const scoreStyles = scorePercent !== null ? getScoreStyles() : null;

  const categoryPath = [
    test.subject?.name,
    test.chapter?.name,
    test.topic?.name,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div
      className={`
    group relative flex h-full flex-col overflow-hidden
    rounded-2xl border
    bg-white dark:bg-slate-900
    transition-all duration-300
    ${
      isFullyLocked
        ? "border-gray-200 dark:border-slate-800"
        : isAttempted
          ? "border-green-200 dark:border-green-900/40"
          : "border-gray-200 dark:border-slate-700"
    }
    ${
      !isFullyLocked
        ? "hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
        : "opacity-85"
    }
  `}
    >
      <div className="flex flex-1 flex-col p-5">
        {/* ================= HEADER ================= */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Type + Status */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="
                  inline-flex items-center
                  rounded-md
                  bg-primary/10
                  px-2 py-1
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-wide
                  text-primary
                "
              >
                {testType?.label || test.testType}
              </span>

              {test.accessType === "PREMIUM" && (
                <span
                  className="
                    inline-flex items-center gap-1
                    rounded-md
                    bg-purple-100
                    px-2 py-1
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-wide
                    text-purple-700
                    dark:bg-purple-950/40
                    dark:text-purple-400
                  "
                >
                  <span>✦</span>
                  PRO
                </span>
              )}

              {isAttempted && (
                <span
                  className="
                    inline-flex items-center gap-1
                    rounded-md
                    bg-green-100
                    px-2 py-1
                    text-[10px]
                    font-bold
                    text-green-700
                    dark:bg-green-950/30
                    dark:text-green-400
                  "
                >
                  <span>✓</span>
                  Attempted
                </span>
              )}

              {isLevelLocked && !isPremiumLocked && (
                <span
                  className="
                    inline-flex items-center gap-1
                    rounded-md
                    bg-gray-100
                    px-2 py-1
                    text-[10px]
                    font-bold
                    text-gray-500
                    dark:bg-slate-800
                    dark:text-gray-400
                  "
                >
                  <span>🔒</span>
                  Locked
                </span>
              )}
            </div>

            {/* Title */}
            <h3
              className="
                line-clamp-2
                text-base
                font-bold
                leading-6
                text-gray-900
                transition-colors
                group-hover:text-primary
                dark:text-white
              "
            >
              {test.title}
            </h3>

            {/* Subject / Chapter / Topic */}
            {categoryPath && (
              <p
                className="
                  mt-2
                  line-clamp-1
                  text-xs
                  font-medium
                  text-gray-400
                  dark:text-gray-500
                "
              >
                {categoryPath}
              </p>
            )}
          </div>

          {/* Test Icon */}
          <div
            className="
              flex h-11 w-11
              flex-shrink-0
              items-center justify-center
              overflow-hidden
              rounded-xl
              bg-primary/10
              ring-1 ring-primary/10
              transition-transform
              duration-300
              group-hover:scale-105
            "
          >
            {testType?.icon ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/staticIcons/test.webp"
                alt={testType.label}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl">📝</span>
            )}
          </div>
        </div>

        {/* ================= STATS ================= */}
        <div
          className="
            mt-5
            grid
            grid-cols-3
            divide-x
            divide-gray-200
            overflow-hidden
            rounded-xl
            border
            border-gray-100
            bg-gray-50
            dark:divide-slate-700
            dark:border-slate-800
            dark:bg-slate-800/40
          "
        >
          <TestStat value={test._count.testQuestions} label="Questions" />

          <TestStat value={`${test.duration}`} label="Minutes" />

          <TestStat value={test.totalMarks} label="Marks" />
        </div>

        {/* ================= SCORE ================= */}
        {userAttempt && scoreStyles && (
          <div
            className={`
              mt-4
              rounded-xl
              border
              p-3
              ${scoreStyles.bg}
              ${scoreStyles.border}
            `}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Your Score
                </p>

                <p
                  className={`
                    mt-0.5
                    text-lg
                    font-extrabold
                    ${scoreStyles.text}
                  `}
                >
                  {userAttempt.score}
                  <span className="mx-1 text-sm font-medium text-gray-400">
                    /
                  </span>
                  {test.totalMarks}
                </p>
              </div>

              <div
                className={`
                  flex h-10 w-10
                  items-center justify-center
                  rounded-full
                  border-4
                  border-white
                  bg-white
                  text-xs
                  font-extrabold
                  shadow-sm
                  dark:border-slate-800
                  dark:bg-slate-900
                  ${scoreStyles.text}
                `}
              >
                {scorePercent}%
              </div>
            </div>

            {/* Progress */}
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full ${scoreStyles.bar} transition-all duration-500`}
                style={{
                  width: `${scorePercent}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* ================= ATTEMPTS ================= */}
        {test._count.testAttempts > 0 && (
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-gray-400 dark:text-gray-500">
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            {test._count.testAttempts.toLocaleString()} students attempted
          </div>
        )}

        {/* ================= CTA ================= */}
        <div className="mt-auto pt-5">
          {isPremiumLocked ? (
            <Link
              href="/pricing"
              className="
                flex w-full
                items-center justify-center gap-2
                rounded-xl
                bg-purple-600
                px-4 py-3
                text-xs
                font-bold
                text-white
                shadow-sm
                transition-all
                hover:bg-purple-700
                hover:shadow-md
              "
            >
              <span>✦</span>
              Unlock with Premium
            </Link>
          ) : isLevelLocked ? (
            <button
              disabled
              className="
                flex w-full
                cursor-not-allowed
                items-center justify-center gap-2
                rounded-xl
                bg-gray-100
                px-4 py-3
                text-xs
                font-bold
                text-gray-400
                dark:bg-slate-800
                dark:text-gray-500
              "
            >
              <span>🔒</span>
              Complete Previous Level
            </button>
          ) : (
            <Link
              href={`/dashboard/tests/${test.id}`}
              className={`
                flex w-full
                items-center justify-center gap-2
                rounded-xl
                px-4 py-3
                text-xs
                font-bold
                transition-all
                ${
                  isAttempted
                    ? `
                      border
                      border-gray-200
                      bg-gray-50
                      text-gray-700
                      hover:border-primary
                      hover:bg-primary
                      hover:text-white
                      dark:border-slate-700
                      dark:bg-slate-800
                      dark:text-gray-300
                      dark:hover:border-primary
                      dark:hover:bg-primary
                      dark:hover:text-white
                    `
                    : `
                      bg-primary
                      text-white
                      shadow-md
                      shadow-primary/20
                      hover:-translate-y-0.5
                      hover:bg-primary-hover
                      hover:shadow-lg
                    `
                }
              `}
            >
              {isAttempted ? (
                <>
                  Retake Test
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </>
              ) : (
                <>
                  Start Test
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== STAT COMPONENT ==================== */

function TestStat({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center px-2 py-3">
      <span className="text-sm font-extrabold text-gray-900 dark:text-white">
        {value}
      </span>

      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {label}
      </span>
    </div>
  );
}

function StatPill({ label, value }) {
  return (
    <div className="bg-gray-50 dark:bg-slate-800/50 rounded-lg py-1.5 px-2 text-center">
      <div className="text-xs font-extrabold text-gray-800 dark:text-gray-200">
        {value}
      </div>
      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-semibold">
        {label}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
      <div className="text-4xl mb-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon} alt={title} className="w-10 h-10 mx-auto" />
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}

function ChevronIcon({ isExpanded }) {
  return (
    <svg
      className={`h-5 w-5 text-gray-400 transition-transform flex-shrink-0 ${
        isExpanded ? "rotate-180" : ""
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}