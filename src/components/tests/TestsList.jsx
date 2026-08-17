"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, Lock, ChevronDown, ArrowRight, ArrowLeft } from "lucide-react";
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
    if (filter === "attempted") {
      return tests.filter((t) => attemptedIds.has(t.id));
    }

    if (filter === "unattempted") {
      return tests.filter((t) => !attemptedIds.has(t.id));
    }

    return tests;
  };

  // Categorize tests by type
  const fullMockTests = allTests.filter(
    (t) => t.testType === "FULL_MOCK",
  );

  const pyqTests = allTests.filter(
    (t) => t.testType === "PREVIOUS_YEAR",
  );

  const sectionalTests = allTests.filter(
    (t) => t.testType === "SECTIONAL",
  );

  const chapterTests = allTests.filter(
    (t) => t.testType === "CHAPTER",
  );

  const topicTests = allTests.filter(
    (t) => t.testType === "TOPIC",
  );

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
      label: "Subject",
      icon: "/staticIcons/books.webp",
      count: sectionalTests.length,
    },
    {
      key: "chapter",
      label: "Chapter",
      icon: "/staticIcons/chapter.webp",
      count: chapterTests.length,
    },
    {
      key: "topic",
      label: "Topic",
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
    <div className="space-y-4 sm:space-y-5">
      {/* =====================================================
          TEST TYPE TABS
      ====================================================== */}

      <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`
                flex items-center gap-1.5
                shrink-0
                px-3 sm:px-4
                py-2.5
                rounded-xl
                text-xs sm:text-sm
                font-semibold
                whitespace-nowrap
                transition-all
                active:scale-95
                cursor-pointer
                ${
                  active
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 hover:border-primary/50"
                }
              `}
            >
              <img
                src={tab.icon}
                alt=""
                aria-hidden="true"
                className="w-4 h-4 sm:w-5 sm:h-5 object-contain"
              />

              <span>{tab.label}</span>

              <span
                className={`
                  text-[10px] sm:text-xs
                  px-1.5
                  py-0.5
                  rounded-full
                  ${
                    active
                      ? "bg-white/20"
                      : "bg-gray-100 dark:bg-slate-800"
                  }
                `}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* =====================================================
          FULL MOCK
      ====================================================== */}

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

      {/* =====================================================
          PYQ
      ====================================================== */}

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

      {/* =====================================================
          SUBJECT
      ====================================================== */}

      {activeTab === "subject" && (
        <>
          {!selectedSubjectId ? (
            <div>
              <SectionHeading
                icon="/staticIcons/books.webp"
                title="Select a Subject"
              />

              {(() => {
                const subjectsWithTests = subjects.filter(
                  (s) =>
                    testsBySubjectId(
                      s.id,
                      sectionalTests,
                    ).length > 0,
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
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
                          ? Math.round(
                              (done / subTests.length) * 100,
                            )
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
                          onClick={() =>
                            setSelectedSubjectId(subject.id)
                          }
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
              title={
                subjects.find(
                  (s) => s.id === selectedSubjectId,
                )?.name
              }
              icon="/staticIcons/books.webp"
            >
              <LevelGroupedTests
                tests={filterTests(
                  testsBySubjectId(
                    selectedSubjectId,
                    sectionalTests,
                  ),
                )}
                levels={levels}
                unlockedLevels={unlockedLevels}
                attemptedIds={attemptedIds}
                userAttempts={userAttempts}
                user={user}
                emptyIcon="/staticIcons/books.webp"
                emptyTitle="No Tests"
                emptyText={`No ${
                  filter !== "all" ? filter : ""
                } tests for this subject.`}
              />
            </SelectedView>
          )}
        </>
      )}

      {/* =====================================================
          CHAPTER
      ====================================================== */}

      {activeTab === "chapter" && (
        <>
          {!selectedChapterId ? (
            <div className="space-y-5 sm:space-y-6">
              {(() => {
                const subjectsWithChapterTests =
                  subjects.filter((subject) =>
                    subject.chapters.some(
                      (ch) =>
                        testsByChapterId(
                          ch.id,
                          chapterTests,
                        ).length > 0,
                    ),
                  );

                if (
                  subjectsWithChapterTests.length === 0
                ) {
                  return (
                    <EmptyState
                      icon="/staticIcons/chapter.webp"
                      title="No Chapter Tests"
                      text="Chapter-wise tests will appear here once added."
                    />
                  );
                }

                return subjectsWithChapterTests.map(
                  (subject) => {
                    const chaptersWithTests =
                      subject.chapters.filter(
                        (ch) =>
                          testsByChapterId(
                            ch.id,
                            chapterTests,
                          ).length > 0,
                      );

                    return (
                      <div key={subject.id}>
                        <SectionHeading
                          icon="/staticIcons/books.webp"
                          title={subject.name}
                          count={`${chaptersWithTests.length} chapters`}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 sm:ml-10">
                          {chaptersWithTests.map(
                            (chapter) => {
                              const chTests =
                                testsByChapterId(
                                  chapter.id,
                                  chapterTests,
                                );

                              const done =
                                chTests.filter((t) =>
                                  attemptedIds.has(
                                    t.id,
                                  ),
                                ).length;

                              const progress =
                                chTests.length > 0
                                  ? Math.round(
                                      (done /
                                        chTests.length) *
                                        100,
                                    )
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
                                  onClick={() =>
                                    setSelectedChapterId(
                                      chapter.id,
                                    )
                                  }
                                  small
                                />
                              );
                            },
                          )}
                        </div>
                      </div>
                    );
                  },
                );
              })()}
            </div>
          ) : (
            (() => {
              const chapter = subjects
                .flatMap((s) => s.chapters)
                .find(
                  (c) => c.id === selectedChapterId,
                );

              const parentSubject = subjects.find(
                (s) =>
                  s.chapters.some(
                    (c) => c.id === selectedChapterId,
                  ),
              );

              return (
                <SelectedView
                  backLabel={`${parentSubject?.name || ""} Chapters`}
                  onBack={() =>
                    setSelectedChapterId(null)
                  }
                  title={chapter?.name}
                  icon="/staticIcons/chapter.webp"
                >
                  <LevelGroupedTests
                    tests={filterTests(
                      testsByChapterId(
                        selectedChapterId,
                        chapterTests,
                      ),
                    )}
                    levels={levels}
                    unlockedLevels={unlockedLevels}
                    attemptedIds={attemptedIds}
                    userAttempts={userAttempts}
                    user={user}
                    emptyIcon="/staticIcons/chapter.webp"
                    emptyTitle="No Tests"
                    emptyText={`No ${
                      filter !== "all" ? filter : ""
                    } tests for this chapter.`}
                  />
                </SelectedView>
              );
            })()
          )}
        </>
      )}

      {/* =====================================================
          TOPIC
      ====================================================== */}

      {activeTab === "topic" && (
        <>
          {!selectedTopicId ? (
            <div className="space-y-5 sm:space-y-6">
              {(() => {
                const subjectsWithTopicTests =
                  subjects.filter((subject) =>
                    subject.chapters.some((ch) =>
                      ch.topics.some(
                        (t) =>
                          testsByTopicId(
                            t.id,
                            topicTests,
                          ).length > 0,
                      ),
                    ),
                  );

                if (
                  subjectsWithTopicTests.length === 0
                ) {
                  return (
                    <EmptyState
                      icon="/staticIcons/topic.webp"
                      title="No Topic Tests"
                      text="Topic-wise tests will appear here once added."
                    />
                  );
                }

                return subjectsWithTopicTests.map(
                  (subject) => {
                    const chaptersWithTopicTests =
                      subject.chapters.filter((ch) =>
                        ch.topics.some(
                          (t) =>
                            testsByTopicId(
                              t.id,
                              topicTests,
                            ).length > 0,
                        ),
                      );

                    return (
                      <div key={subject.id}>
                        <SectionHeading
                          icon="/staticIcons/books.webp"
                          title={subject.name}
                        />

                        <div className="space-y-4 sm:ml-10">
                          {chaptersWithTopicTests.map(
                            (chapter) => {
                              const topicsWithTests =
                                chapter.topics.filter(
                                  (t) =>
                                    testsByTopicId(
                                      t.id,
                                      topicTests,
                                    ).length > 0,
                                );

                              return (
                                <div
                                  key={chapter.id}
                                >
                                  <div className="flex items-center gap-2 mb-2">
                                    <img
                                      src="/staticIcons/chapter.webp"
                                      alt=""
                                      aria-hidden="true"
                                      className="w-4 h-4"
                                    />

                                    <h4 className="font-semibold text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                                      {chapter.name}
                                    </h4>

                                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                      {topicsWithTests.length}{" "}
                                      topics
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:ml-6">
                                    {topicsWithTests.map(
                                      (topic) => {
                                        const tTests =
                                          testsByTopicId(
                                            topic.id,
                                            topicTests,
                                          );

                                        const done =
                                          tTests.filter(
                                            (t) =>
                                              attemptedIds.has(
                                                t.id,
                                              ),
                                          ).length;

                                        const progress =
                                          tTests.length >
                                          0
                                            ? Math.round(
                                                (done /
                                                  tTests.length) *
                                                  100,
                                              )
                                            : 0;

                                        return (
                                          <SelectionCard
                                            key={topic.id}
                                            icon="/staticIcons/topic.webp"
                                            title={
                                              topic.name
                                            }
                                            subtitle={`${tTests.length} tests`}
                                            done={done}
                                            progress={
                                              progress
                                            }
                                            color="teal"
                                            onClick={() =>
                                              setSelectedTopicId(
                                                topic.id,
                                              )
                                            }
                                            small
                                          />
                                        );
                                      },
                                    )}
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </div>
                    );
                  },
                );
              })()}
            </div>
          ) : (
            (() => {
              const topic = subjects
                .flatMap((s) =>
                  s.chapters.flatMap(
                    (c) => c.topics,
                  ),
                )
                .find(
                  (t) => t.id === selectedTopicId,
                );

              const parentChapter = subjects
                .flatMap((s) => s.chapters)
                .find((c) =>
                  c.topics.some(
                    (t) => t.id === selectedTopicId,
                  ),
                );

              const parentSubject = subjects.find(
                (s) =>
                  s.chapters.some((c) =>
                    c.topics.some(
                      (t) =>
                        t.id === selectedTopicId,
                    ),
                  ),
              );

              return (
                <SelectedView
                  backLabel="All Topics"
                  onBack={() =>
                    setSelectedTopicId(null)
                  }
                  title={topic?.name}
                  icon="/staticIcons/topic.webp"
                  breadcrumbs={[
                    parentSubject?.name,
                    parentChapter?.name,
                  ].filter(Boolean)}
                >
                  <LevelGroupedTests
                    tests={filterTests(
                      testsByTopicId(
                        selectedTopicId,
                        topicTests,
                      ),
                    )}
                    levels={levels}
                    unlockedLevels={unlockedLevels}
                    attemptedIds={attemptedIds}
                    userAttempts={userAttempts}
                    user={user}
                    emptyIcon="/staticIcons/topic.webp"
                    emptyTitle="No Tests"
                    emptyText={`No ${
                      filter !== "all" ? filter : ""
                    } tests for this topic.`}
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

/* ============================================================
   SECTION HEADING
============================================================ */

function SectionHeading({
  icon,
  title,
  count,
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <img
          src={icon}
          alt=""
          aria-hidden="true"
          className="w-4 h-4 object-contain"
        />
      </div>

      <h2 className="font-heading font-bold text-sm sm:text-base truncate">
        {title}
      </h2>

      {count && (
        <span className="text-[10px] sm:text-xs text-gray-400 whitespace-nowrap">
          {count}
        </span>
      )}
    </div>
  );
}

/* ============================================================
   LEVEL GROUPED TESTS
============================================================ */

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
  const [expandedLevels, setExpandedLevels] =
    useState(new Set());

  const [practiceExpanded, setPracticeExpanded] =
    useState(false);

  const toggleLevel = (id) => {
    setExpandedLevels((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  if (!tests || tests.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        text={emptyText}
      />
    );
  }

  const grouped = new Map();
  const noLevel = [];

  for (const test of tests) {
    if (test.levelId) {
      if (!grouped.has(test.levelId)) {
        grouped.set(test.levelId, []);
      }

      grouped.get(test.levelId).push(test);
    } else {
      noLevel.push(test);
    }
  }

  return (
    <div className="space-y-3">
      {levels.map((level) => {
        const levelTests = grouped.get(level.id);

        if (!levelTests || levelTests.length === 0) {
          return null;
        }

        const isUnlocked = unlockedLevels.has(
          level.id,
        );

        const isPremiumLocked =
          level.isPremium && !user.isPremium;

        const isLocked =
          !isUnlocked || isPremiumLocked;

        const isExpanded =
          expandedLevels.has(level.id);

        const doneCount = levelTests.filter((t) =>
          attemptedIds.has(t.id),
        ).length;

        const progress =
          levelTests.length > 0
            ? Math.round(
                (doneCount / levelTests.length) *
                  100,
              )
            : 0;

        return (
          <div
            key={level.id}
            className={`
              bg-white dark:bg-slate-900
              border
              rounded-2xl
              overflow-hidden
              transition-all
              ${
                isLocked
                  ? "border-gray-200 dark:border-slate-800 opacity-75"
                  : isExpanded
                    ? "border-primary/40 shadow-sm"
                    : "border-gray-200 dark:border-slate-800"
              }
            `}
          >
            {/* LEVEL HEADER */}
            <button
              onClick={() =>
                !isLocked &&
                toggleLevel(level.id)
              }
              disabled={isLocked}
              className={`
                w-full
                p-3.5 sm:p-4
                flex
                items-center
                gap-3
                text-left
                transition-colors
                ${
                  isLocked
                    ? "cursor-not-allowed"
                    : "hover:bg-gray-50 dark:hover:bg-slate-800/40 cursor-pointer"
                }
              `}
            >
              {/* Badge */}
              <div className="relative shrink-0">
                <div
                  className={`
                    h-10 w-10 sm:h-11 sm:w-11
                    rounded-xl
                    flex items-center justify-center
                    overflow-hidden
                    ${
                      isLocked
                        ? "bg-gray-100 dark:bg-slate-800"
                        : "bg-primary/5"
                    }
                  `}
                >
                  <CloudinaryImage
                    src={level.badge}
                    type="level"
                    width={36}
                    height={36}
                    alt={level.name}
                    className="h-8 w-8 object-contain"
                  />
                </div>

                {isLocked && (
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
                    <Lock
                      className="h-2.5 w-2.5 text-gray-500"
                      strokeWidth={2.5}
                    />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-bold text-xs sm:text-sm truncate">
                    Level {level.number}: {level.name}
                  </h4>

                  {level.isPremium && (
                    <span className="text-[9px] font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded-full shrink-0">
                      ⭐ PRO
                    </span>
                  )}
                </div>

                <div className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
                  {levelTests.length} tests • {doneCount} done
                </div>

                {!isLocked &&
                  levelTests.length > 0 && (
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 max-w-[160px] h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>

                      <span className="text-[10px] font-semibold text-primary">
                        {progress}%
                      </span>
                    </div>
                  )}

                {isLocked && (
                  <div className="text-[10px] sm:text-[11px] text-red-500 mt-1 font-medium line-clamp-1">
                    {isPremiumLocked
                      ? "Upgrade to Premium"
                      : `Score ${level.minScoreToUnlock}%+ in previous level`}
                  </div>
                )}
              </div>

              {/* Action */}
              {isPremiumLocked ? (
                <Link
                  href="/pricing"
                  onClick={(e) =>
                    e.stopPropagation()
                  }
                  className="text-[10px] sm:text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg shrink-0"
                >
                  Upgrade
                </Link>
              ) : !isLocked ? (
                <ChevronDown
                  className={`
                    h-5 w-5
                    text-gray-400
                    shrink-0
                    transition-transform
                    ${
                      isExpanded
                        ? "rotate-180"
                        : ""
                    }
                  `}
                />
              ) : null}
            </button>

            {/* TESTS */}
            {isExpanded && !isLocked && (
              <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/40 dark:bg-slate-800/20 p-3 sm:p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {levelTests.map((test) => (
                    <TestCard
                      key={test.id}
                      test={test}
                      isAttempted={attemptedIds.has(
                        test.id,
                      )}
                      userAttempt={userAttempts.find(
                        (a) =>
                          a.testId === test.id,
                      )}
                      user={user}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* PRACTICE */}
      {noLevel.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() =>
              setPracticeExpanded(
                (state) => !state,
              )
            }
            className="w-full p-3.5 sm:p-4 flex items-center gap-3 text-left hover:bg-gray-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
          >
            <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center shrink-0">
              <img
                src="/staticIcons/test.webp"
                alt=""
                aria-hidden="true"
                className="w-6 h-6"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-xs sm:text-sm">
                Practice Tests
              </h4>

              <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
                {noLevel.length} tests • No level
                requirement
              </p>
            </div>

            <ChevronDown
              className={`
                h-5 w-5
                text-gray-400
                shrink-0
                transition-transform
                ${
                  practiceExpanded
                    ? "rotate-180"
                    : ""
                }
              `}
            />
          </button>

          {practiceExpanded && (
            <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/40 dark:bg-slate-800/20 p-3 sm:p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {noLevel.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    isAttempted={attemptedIds.has(
                      test.id,
                    )}
                    userAttempt={userAttempts.find(
                      (a) =>
                        a.testId === test.id,
                    )}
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

/* ============================================================
   SELECTION CARD
============================================================ */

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
      iconBg:
        "bg-primary/10 text-primary",
      progressBg: "bg-primary",
      doneTxt: "text-primary",
      hoverBorder:
        "hover:border-primary",
    },

    indigo: {
      iconBg:
        "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600",
      progressBg: "bg-indigo-500",
      doneTxt: "text-indigo-600",
      hoverBorder:
        "hover:border-indigo-400",
    },

    teal: {
      iconBg:
        "bg-teal-50 dark:bg-teal-950/30 text-teal-600",
      progressBg: "bg-teal-500",
      doneTxt: "text-teal-600",
      hoverBorder:
        "hover:border-teal-400",
    },
  };

  const c =
    colors[color] || colors.primary;

  return (
    <button
      onClick={onClick}
      className={`
        w-full
        bg-white dark:bg-slate-900
        border border-gray-200 dark:border-slate-800
        rounded-2xl
        ${small ? "p-4" : "p-4 sm:p-5"}
        text-left
        ${c.hoverBorder}
        hover:shadow-lg
        active:scale-[0.99]
        transition-all
        cursor-pointer
        group
      `}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`
            ${
              small
                ? "h-10 w-10"
                : "h-11 w-11 sm:h-12 sm:w-12"
            }
            rounded-xl
            ${c.iconBg}
            flex items-center justify-center
            shrink-0
          `}
        >
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            className="w-6 h-6 object-contain"
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3
            className={`
              font-bold
              ${small ? "text-sm" : "text-sm sm:text-base"}
              group-hover:text-primary
              transition-colors
              truncate
            `}
          >
            {title}
          </h3>

          <p className="text-xs text-gray-500 mt-0.5">
            {subtitle}
          </p>
        </div>

        <ArrowRight
          className="h-4 w-4 text-gray-300 group-hover:text-primary transition-colors shrink-0"
        />
      </div>

      <div className="flex items-center justify-between text-xs mb-2">
        <span className="text-gray-500">
          {done} done
        </span>

        <span
          className={`font-semibold ${c.doneTxt}`}
        >
          {progress}%
        </span>
      </div>

      <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${c.progressBg} rounded-full transition-all`}
          style={{
            width: `${progress}%`,
          }}
        />
      </div>
    </button>
  );
}

/* ============================================================
   SELECTED VIEW
============================================================ */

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
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-hide">
        <button
          onClick={onBack}
          className="h-8 w-8 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-primary hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <button
          onClick={onBack}
          className="text-xs sm:text-sm text-primary font-semibold hover:underline cursor-pointer whitespace-nowrap"
        >
          {backLabel}
        </button>

        {breadcrumbs.map((bc, i) => (
          <div
            key={i}
            className="flex items-center gap-2 shrink-0"
          >
            <span className="text-gray-300 dark:text-gray-600">
              /
            </span>

            <span className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">
              {bc}
            </span>
          </div>
        ))}

        <span className="text-gray-300 dark:text-gray-600">
          /
        </span>

        <span className="font-semibold text-xs sm:text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1 whitespace-nowrap">
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            className="w-4 h-4"
          />
          {title}
        </span>
      </div>

      {/* Selected Header */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 mb-4 flex items-center gap-3 sm:gap-4">
        <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
          />
        </div>

        <div className="min-w-0">
          <h2 className="font-heading text-base sm:text-xl font-bold truncate">
            {title}
          </h2>

          <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
            Tests available below
          </p>
        </div>
      </div>

      {children}
    </div>
  );
}

/* ============================================================
   TEST CARD
============================================================ */

function TestCard({
  test,
  isAttempted,
  userAttempt,
  user,
  isLevelLocked = false,
}) {
  const testType = TEST_TYPES.find(
    (t) => t.value === test.testType,
  );

  const isPremiumLocked =
    test.accessType === "PREMIUM" &&
    !user?.isPremium;

  const isFullyLocked =
    isLevelLocked || isPremiumLocked;

  const scorePercent = userAttempt
    ? Math.min(
        100,
        Math.round(
          (userAttempt.score /
            test.totalMarks) *
            100,
        ),
      )
    : null;

  const getScoreStyles = () => {
    if (scorePercent >= 80) {
      return {
        text:
          "text-green-600 dark:text-green-400",
        bar: "bg-green-500",
        bg:
          "bg-green-50 dark:bg-green-950/20",
        border:
          "border-green-100 dark:border-green-900/30",
      };
    }

    if (scorePercent >= 60) {
      return {
        text:
          "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
        bg:
          "bg-amber-50 dark:bg-amber-950/20",
        border:
          "border-amber-100 dark:border-amber-900/30",
      };
    }

    return {
      text:
        "text-red-600 dark:text-red-400",
      bar: "bg-red-500",
      bg:
        "bg-red-50 dark:bg-red-950/20",
      border:
        "border-red-100 dark:border-red-900/30",
    };
  };

  const scoreStyles =
    scorePercent !== null
      ? getScoreStyles()
      : null;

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
        group
        relative
        flex
        h-full
        flex-col
        overflow-hidden
        rounded-2xl
        border
        bg-white dark:bg-slate-900
        transition-all
        duration-200

        ${
          isFullyLocked
            ? "border-gray-200 dark:border-slate-800"
            : isAttempted
              ? "border-green-200 dark:border-green-900/40"
              : "border-gray-200 dark:border-slate-700"
        }

        ${
          !isFullyLocked
            ? "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
            : "opacity-85"
        }
      `}
    >
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {/* Badges */}
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide text-primary">
                {testType?.label ||
                  test.testType}
              </span>

              {test.accessType ===
                "PREMIUM" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-purple-100 px-2 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:bg-purple-950/40 dark:text-purple-400">
                  ✦ PRO
                </span>
              )}

              {isAttempted && (
                <span className="inline-flex items-center gap-1 rounded-md bg-green-100 px-2 py-1 text-[9px] sm:text-[10px] font-bold text-green-700 dark:bg-green-950/30 dark:text-green-400">
                  ✓ Done
                </span>
              )}

              {isLevelLocked &&
                !isPremiumLocked && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[9px] sm:text-[10px] font-bold text-gray-500 dark:bg-slate-800 dark:text-gray-400">
                    <Lock className="h-2.5 w-2.5" />
                    Locked
                  </span>
                )}
            </div>

            {/* Title */}
            <h3 className="line-clamp-2 text-sm sm:text-base font-bold leading-5 sm:leading-6 text-gray-900 transition-colors group-hover:text-primary dark:text-white">
              {test.title}
            </h3>

            {/* Category */}
            {categoryPath && (
              <p className="mt-1.5 line-clamp-1 text-[10px] sm:text-xs font-medium text-gray-400 dark:text-gray-500">
                {categoryPath}
              </p>
            )}
          </div>

          {/* Icon */}
          <div className="flex h-9 w-9 sm:h-11 sm:w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 ring-1 ring-primary/10">
            <img
              src="/staticIcons/test.webp"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* STATS */}
        <div className="mt-4 grid grid-cols-3 divide-x divide-gray-200 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:divide-slate-700 dark:border-slate-800 dark:bg-slate-800/40">
          <TestStat
            value={test._count.testQuestions}
            label="Questions"
          />

          <TestStat
            value={test.duration}
            label="Minutes"
          />

          <TestStat
            value={test.totalMarks}
            label="Marks"
          />
        </div>

        {/* SCORE */}
        {userAttempt &&
          scoreStyles && (
            <div
              className={`
                mt-3
                rounded-xl
                border
                p-3
                ${scoreStyles.bg}
                ${scoreStyles.border}
              `}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Your Score
                  </p>

                  <p
                    className={`mt-0.5 text-base font-extrabold ${scoreStyles.text}`}
                  >
                    {userAttempt.score}
                    <span className="mx-1 text-xs font-medium text-gray-400">
                      /
                    </span>
                    {test.totalMarks}
                  </p>
                </div>

                <div
                  className={`
                    flex h-9 w-9
                    items-center justify-center
                    rounded-full
                    bg-white
                    text-[10px]
                    font-extrabold
                    shadow-sm
                    dark:bg-slate-900
                    ${scoreStyles.text}
                  `}
                >
                  {scorePercent}%
                </div>
              </div>

              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full ${scoreStyles.bar}`}
                  style={{
                    width: `${scorePercent}%`,
                  }}
                />
              </div>
            </div>
          )}

        {/* STUDENTS ATTEMPTED */}
        {test._count.testAttempts >
          0 && (
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-gray-400 dark:text-gray-500">
            <Users className="h-3.5 w-3.5 shrink-0" />

            <span>
              {test._count.testAttempts.toLocaleString()}{" "}
              students attempted
            </span>
          </div>
        )}

        {/* CTA */}
        <div className="mt-auto pt-4">
          {isPremiumLocked ? (
            <Link
              href="/pricing"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-bold text-white transition-all hover:bg-purple-700 active:scale-[0.98]"
            >
              <span>✦</span>
              Unlock with Premium
            </Link>
          ) : isLevelLocked ? (
            <button
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-xs font-bold text-gray-400 dark:bg-slate-800 dark:text-gray-500"
            >
              <Lock className="h-3.5 w-3.5" />
              Complete Previous Level
            </button>
          ) : (
            <Link
              href={`/dashboard/tests/${test.id}`}
              className={`
                flex w-full
                items-center justify-center
                gap-2
                rounded-xl
                px-4 py-3
                text-xs
                font-bold
                transition-all
                active:scale-[0.98]

                ${
                  isAttempted
                    ? "border border-gray-200 bg-gray-50 text-gray-700 hover:border-primary hover:bg-primary hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
                    : "bg-primary text-white shadow-md shadow-primary/20 hover:bg-primary-hover"
                }
              `}
            >
              {isAttempted
                ? "Retake Test"
                : "Start Test"}

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TEST STAT
============================================================ */

function TestStat({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center px-1.5 py-2.5 sm:py-3">
      <span className="text-xs sm:text-sm font-extrabold text-gray-900 dark:text-white">
        {value}
      </span>

      <span className="mt-0.5 text-[8px] sm:text-[9px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {label}
      </span>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  icon,
  title,
  text,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center">
      <div className="h-14 w-14 mx-auto mb-4 rounded-2xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center">
        <img
          src={icon}
          alt=""
          aria-hidden="true"
          className="w-9 h-9 object-contain"
        />
      </div>

      <h3 className="font-bold text-base sm:text-lg mb-2">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
        {text}
      </p>
    </div>
  );
}