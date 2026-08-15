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
  onFilterChange,
}) {
  const [activeTab, setActiveTab] = useState("full_mock");
  const [expandedLevels, setExpandedLevels] = useState(
    new Set(levels.slice(0, 2).map((l) => l.id)),
  );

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

  // Categorize tests by testType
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

  const toggleLevel = (id) => {
    const s = new Set(expandedLevels);
    s.has(id) ? s.delete(id) : s.add(id);
    setExpandedLevels(s);
  };

  // ✅ FIXED: Use scope IDs directly instead of title matching
  const testsBySubjectId = (subjectId, testPool) =>
    testPool.filter((t) => t.subjectId === subjectId);

  const testsByChapterId = (chapterId, testPool) =>
    testPool.filter((t) => t.chapterId === chapterId);

  const testsByTopicId = (topicId, testPool) =>
    testPool.filter((t) => t.topicId === topicId);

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

      {/* FULL MOCK TAB */}
      {activeTab === "full_mock" && (
        <FullMockSection
          levels={levels}
          fullMockTests={fullMockTests}
          userAttempts={userAttempts}
          unlockedLevels={unlockedLevels}
          attemptedIds={attemptedIds}
          expandedLevels={expandedLevels}
          toggleLevel={toggleLevel}
          filterTests={filterTests}
          filter={filter}
          user={user}
        />
      )}

      {/* PYQ TAB */}
      {activeTab === "pyq" && (
        <>
          {filterTests(pyqTests).length === 0 ? (
            <EmptyState
              icon="/staticIcons/exam.webp"
              title="No PYQ Tests"
              text="Previous year tests will appear here once added."
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterTests(pyqTests).map((test) => (
                <TestCard
                  key={test.id}
                  test={test}
                  isAttempted={attemptedIds.has(test.id)}
                  userAttempt={userAttempts.find((a) => a.testId === test.id)}
                  user={user}
                />
              ))}
            </div>
          )}
        </>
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

              {/* Only show subjects that have SECTIONAL tests */}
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
              {(() => {
                const tests = filterTests(
                  testsBySubjectId(selectedSubjectId, sectionalTests),
                );
                return tests.length === 0 ? (
                  <EmptyState
                    icon="/staticIcons/books.webp"
                    title="No Tests"
                    text={`No ${filter !== "all" ? filter : ""} tests for this subject.`}
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tests.map((test) => (
                      <TestCard
                        key={test.id}
                        test={test}
                        isAttempted={attemptedIds.has(test.id)}
                        userAttempt={userAttempts.find(
                          (a) => a.testId === test.id,
                        )}
                        user={user}
                      />
                    ))}
                  </div>
                );
              })()}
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
                // Only show subjects that have chapters with CHAPTER tests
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
                  {(() => {
                    const tests = filterTests(
                      testsByChapterId(selectedChapterId, chapterTests),
                    );
                    return tests.length === 0 ? (
                      <EmptyState
                        icon="/staticIcons/chapter.webp"
                        title="No Tests"
                        text={`No ${filter !== "all" ? filter : ""} tests for this chapter.`}
                      />
                    ) : (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {tests.map((test) => (
                          <TestCard
                            key={test.id}
                            test={test}
                            isAttempted={attemptedIds.has(test.id)}
                            userAttempt={userAttempts.find(
                              (a) => a.testId === test.id,
                            )}
                            user={user}
                          />
                        ))}
                      </div>
                    );
                  })()}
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
                // Only show subjects that have topics with TOPIC tests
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
                  {(() => {
                    const tests = filterTests(
                      testsByTopicId(selectedTopicId, topicTests),
                    );
                    return tests.length === 0 ? (
                      <EmptyState
                        icon="/staticIcons/topic.webp"
                        title="No Tests"
                        text={`No ${filter !== "all" ? filter : ""} tests for this topic.`}
                      />
                    ) : (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {tests.map((test) => (
                          <TestCard
                            key={test.id}
                            test={test}
                            isAttempted={attemptedIds.has(test.id)}
                            userAttempt={userAttempts.find(
                              (a) => a.testId === test.id,
                            )}
                            user={user}
                          />
                        ))}
                      </div>
                    );
                  })()}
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
// FULL MOCK SECTION (unchanged)
// ═════════════════════════════════════════════════════════════
function FullMockSection({
  levels,
  fullMockTests,
  userAttempts,
  unlockedLevels,
  attemptedIds,
  expandedLevels,
  toggleLevel,
  filterTests,
  filter,
  user,
}) {
  const levelTestIds = new Set(levels.flatMap((l) => l.tests.map((t) => t.id)));
  const noLevelTests = fullMockTests.filter((t) => !levelTestIds.has(t.id));

  if (levels.length === 0 && noLevelTests.length === 0) {
    return (
      <EmptyState
        icon="/staticIcons/test.webp"
        title="No Full Mock Tests"
        text="Full mock tests will appear here once added."
      />
    );
  }

  return (
    <div className="space-y-4">
      {levels.map((level) => {
        const isUnlocked = unlockedLevels.has(level.id);
        const isPremiumLocked = level.isPremium && !user.isPremium;
        const isLocked = !isUnlocked || isPremiumLocked;
        const isExpanded = expandedLevels.has(level.id);
        const levelFullMocks = level.tests.filter(
          (t) => t.testType === "FULL_MOCK",
        );
        const filteredTests = filterTests(levelFullMocks);
        const levelAttempts = userAttempts.filter((a) =>
          levelFullMocks.some((t) => t.id === a.testId),
        );
        const levelProgress =
          levelFullMocks.length > 0
            ? Math.round((levelAttempts.length / levelFullMocks.length) * 100)
            : 0;

        if (levelFullMocks.length === 0) return null;

        return (
          <div
            key={level.id}
            className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all ${
              isLocked
                ? "border-gray-200 dark:border-slate-800 opacity-60"
                : isExpanded
                  ? "border-primary/50 shadow-lg shadow-primary/5"
                  : "border-gray-200 dark:border-slate-800"
            }`}
          >
            <button
              onClick={() => !isLocked && toggleLevel(level.id)}
              disabled={isLocked}
              className={`w-full p-5 flex items-center gap-4 text-left transition-colors ${
                isLocked
                  ? "cursor-not-allowed"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer"
              }`}
            >
              <div
                className={`h-14 w-14 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden ${
                  isLocked ? "bg-gray-100 dark:bg-slate-800" : "bg-primary/5"
                }`}
              >
                {isLocked ? (
                  <span className="text-3xl">🔒</span>
                ) : (
                  <CloudinaryImage
                    src={level.badge}
                    type="exam"
                    width={48}
                    height={48}
                    alt={level.name}
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-heading text-lg font-bold">
                    Level {level.number}: {level.name}
                  </h3>
                  {level.isPremium && (
                    <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
                      ⭐ PREMIUM
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {levelFullMocks.length} tests • {levelAttempts.length} done
                </div>
                {!isLocked && levelFullMocks.length > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 max-w-[200px] h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${levelProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-primary">
                      {levelProgress}%
                    </span>
                  </div>
                )}
                {isLocked && (
                  <div className="text-xs text-red-500 mt-1 font-medium">
                    {isPremiumLocked
                      ? "Upgrade to Premium to unlock"
                      : `Score ${level.minScoreToUnlock}%+ in previous level`}
                  </div>
                )}
              </div>
              {isLocked && isPremiumLocked ? (
                <Link
                  href="/pricing"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-3 py-1.5 rounded-lg"
                >
                  Upgrade
                </Link>
              ) : !isLocked ? (
                <ChevronIcon isExpanded={isExpanded} />
              ) : null}
            </button>

            {isExpanded && !isLocked && (
              <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20 p-4 sm:p-5">
                {filteredTests.length === 0 ? (
                  <div className="text-center py-6 text-sm text-gray-500">
                    {filter === "all"
                      ? "No tests in this level"
                      : `No ${filter} tests`}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTests.map((test) => (
                      <TestCard
                        key={test.id}
                        test={test}
                        isAttempted={attemptedIds.has(test.id)}
                        userAttempt={userAttempts.find(
                          (a) => a.testId === test.id,
                        )}
                        user={user}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {noLevelTests.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/staticIcons/test.webp"
                alt="Practice Mocks"
                className="w-6 h-6"
              />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold">Practice Mocks</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {noLevelTests.length} tests
              </p>
            </div>
          </div>
          <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/20 p-4 sm:p-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterTests(noLevelTests).map((test) => (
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
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// SELECTION CARD (unchanged)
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
// SELECTED VIEW (unchanged)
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
// TEST CARD (unchanged)
// ═════════════════════════════════════════════════════════════
function TestCard({ test, isAttempted, userAttempt, user }) {
  const testType = TEST_TYPES.find((t) => t.value === test.testType);
  const isPremiumLocked = test.accessType === "PREMIUM" && !user.isPremium;
  const scorePercent = userAttempt
    ? Math.round((userAttempt.score / test.totalMarks) * 100)
    : null;
  const scoreBg =
    scorePercent >= 80
      ? "bg-green-500"
      : scorePercent >= 60
        ? "bg-yellow-500"
        : "bg-red-500";
  const scoreColor =
    scorePercent >= 80
      ? "text-green-600 dark:text-green-400"
      : scorePercent >= 60
        ? "text-yellow-600 dark:text-yellow-400"
        : "text-red-600 dark:text-red-400";

  return (
    <div
      className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden transition-all hover:shadow-md group ${
        isAttempted
          ? "border-green-200 dark:border-green-900/50"
          : isPremiumLocked
            ? "border-purple-200 dark:border-purple-900/50 opacity-80"
            : "border-gray-200 dark:border-slate-700 hover:border-primary/50"
      }`}
    >
      <div
        className={`h-1 ${isAttempted ? scoreBg : isPremiumLocked ? "bg-purple-500" : "bg-primary"}`}
      />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              {test.accessType === "PREMIUM" && (
                <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded-full">
                  ⭐ PRO
                </span>
              )}
              {isAttempted && (
                <span className="text-[10px] font-bold bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-full">
                  ✓ Done
                </span>
              )}
            </div>
            <h4 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
              {test.title}
            </h4>
            {/* Show scope path if available */}
            {(test.subject || test.chapter || test.topic) && (
              <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">
                {[test.subject?.name, test.chapter?.name, test.topic?.name]
                  .filter(Boolean)
                  .join(" › ")}
              </p>
            )}
          </div>
          <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-lg flex-shrink-0">
            {testType?.icon ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={testType.icon}
                alt={testType.label}
                className="h-full w-full object-cover"
              />
            ) : (
              "📝"
            )}
          </div>
        </div>

        <div className="text-[11px] text-gray-500 mb-3">
          {testType?.label || test.testType}
        </div>

        <div className="grid grid-cols-3 gap-1.5 mb-3">
          <StatPill label="Qs" value={test._count.testQuestions} />
          <StatPill label="Min" value={test.duration} />
          <StatPill label="Marks" value={test.totalMarks} />
        </div>

        {userAttempt && (
          <div className="mb-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">
                Your Score
              </span>
              <span className={`text-xs font-extrabold ${scoreColor}`}>
                {userAttempt.score}/{test.totalMarks} ({scorePercent}%)
              </span>
            </div>
            <div className="h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${scoreBg} rounded-full transition-all`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          </div>
        )}

        {test._count.testAttempts > 0 && (
          <div className="flex items-center gap-1 text-[11px] text-gray-400 mb-3">
            👥 {test._count.testAttempts} attempted
          </div>
        )}

        {isPremiumLocked ? (
          <Link
            href="/pricing"
            className="w-full block text-center bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
          >
            🔒 Upgrade to Premium
          </Link>
        ) : (
          <Link
            href={`/dashboard/tests/${test.id}`}
            className={`w-full block text-center font-bold py-2 rounded-xl text-xs transition-all ${
              isAttempted
                ? "bg-gray-100 dark:bg-slate-800 hover:bg-primary hover:text-white text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700"
                : "bg-primary hover:bg-primary-hover text-white shadow-md shadow-primary/20"
            }`}
          >
            {isAttempted ? "Retake Test →" : "Start Test →"}
          </Link>
        )}
      </div>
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
      className={`h-5 w-5 text-gray-400 transition-transform flex-shrink-0 ${isExpanded ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}
