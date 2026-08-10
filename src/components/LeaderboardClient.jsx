"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CloudinaryImage from "./CloudinaryImage";

export default function LeaderboardClient({
  exams,
  selectedExam,
  leaderboard,
  currentUserId,
  isLoggedIn,
}) {
  const router = useRouter();
  const [examSearch, setExamSearch] = useState("");

  const medals = ["🥇", "🥈", "🥉"];

  // Filter exams by search
  const filteredExams = useMemo(() => {
    if (!examSearch.trim()) return exams;
    return exams.filter((e) =>
      e.name.toLowerCase().includes(examSearch.toLowerCase()),
    );
  }, [exams, examSearch]);

  const handleExamSelect = (slug) => {
    setExamSearch("");
    router.push(`/leaderboard?exam=${slug}`);
  };

  const getExamPillWidth = (name) => {
    const letterCount = name.replace(/\s+/g, "").length;
    return Math.min(220, 96 + letterCount * 9);
  };

  // My rank
  const myRank = currentUserId
    ? leaderboard.findIndex((e) => e.userId === currentUserId) + 1
    : 0;
  const myEntry = currentUserId
    ? leaderboard.find((e) => e.userId === currentUserId)
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center mb-10">
        <div>
          <img
            src="/staticIcons/leaderboard.webp"
            alt="Leaderboard"
            className="mx-auto h-14 w-14 mb-2"
          />
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">
          Leaderboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl mx-auto">
          Top performers across India. Take mock tests, climb the ranks, and
          prove yourself.
        </p>
      </div>

      {/* Exam Selector */}
      <div className="mb-8">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4">
          {/* Search */}
          <div className="relative mb-3">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                className="h-4 w-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={examSearch}
              onChange={(e) => setExamSearch(e.target.value)}
              placeholder="Search exams..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-primary transition-colors"
            />
            {examSearch && (
              <button
                onClick={() => setExamSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Exam Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {filteredExams.length === 0 ? (
              <div className="text-sm text-gray-500 py-2 px-1">
                No exams found for "{examSearch}"
              </div>
            ) : (
              filteredExams.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => handleExamSelect(exam.slug)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer w-fit flex-shrink-0 ${
                    selectedExam?.id === exam.id
                      ? "bg-primary text-white shadow-md shadow-primary/20"
                      : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CloudinaryImage
                      src={exam.icon}
                      alt={exam.name}
                      width={20}
                      height={20}
                      type="exam"
                    />
                    <span>{exam.name}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* No exam selected */}
      {!selectedExam && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="font-heading text-xl font-bold mb-2">
            Select an Exam
          </h2>
          <p className="text-gray-500 text-sm">
            Choose an exam above to see its leaderboard.
          </p>
        </div>
      )}

      {/* Selected Exam Content */}
      {selectedExam && (
        <>
          {/* Exam Banner
          <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-5 mb-6 flex items-center gap-4">
            <div className="text-4xl">{selectedExam.icon}</div>
            <div className="text-white">
              <h2 className="font-heading text-xl font-bold">
                {selectedExam.name}
              </h2>
              <p className="text-blue-100 text-sm mt-0.5">
                {leaderboard.length} student
                {leaderboard.length !== 1 ? "s" : ""} ranked
              </p>
            </div>
          </div> */}

          {/* My Rank */}
          {myEntry && myRank > 0 && (
            <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary text-white font-extrabold flex items-center justify-center text-lg">
                #{myRank}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm">Your Rank</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  Avg: {myEntry.avgPercent}% • Best: {myEntry.bestPercent}% •{" "}
                  {myEntry.count} test{myEntry.count > 1 ? "s" : ""}
                </div>
              </div>
              <div className="text-2xl font-extrabold text-primary">
                {myEntry.avgPercent}%
              </div>
            </div>
          )}

          {/* Top 3 Podium */}
          {leaderboard.length >= 3 && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[1, 0, 2].map((idx) => {
                const entry = leaderboard[idx];
                if (!entry) return null;
                const isMe = entry.userId === currentUserId;

                return (
                  <div
                    key={entry.userId}
                    className={`bg-white dark:bg-slate-900 border rounded-2xl p-3 sm:p-5 text-center transition-all ${
                      idx === 0
                        ? "border-yellow-300 dark:border-yellow-700 shadow-lg shadow-yellow-100 dark:shadow-yellow-900/20 sm:scale-105"
                        : "border-gray-200 dark:border-slate-800"
                    } ${isMe ? "ring-2 ring-primary" : ""}`}
                  >
                    <div className="text-2xl sm:text-4xl mb-1">
                      {medals[idx]}
                    </div>
                    <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-primary/10 text-primary font-extrabold text-sm sm:text-base flex items-center justify-center mx-auto mb-1">
                      {entry.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="font-bold text-xs sm:text-sm truncate">
                      {entry.user.name}
                      {isMe && (
                        <span className="text-primary ml-1 text-[10px]">
                          (you)
                        </span>
                      )}
                    </div>
                    <div className="text-lg sm:text-2xl font-extrabold text-primary mt-1">
                      {entry.avgPercent}%
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {entry.count} tests • Best {entry.bestPercent}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Rankings */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <div className="font-heading font-bold text-base sm:text-lg">
                <CloudinaryImage
                    src={selectedExam.icon}
                    alt={selectedExam.name}
                    width={20}
                    height={20}
                    type="exam"
                    className="inline-block mr-1"
                    />
                 {selectedExam.name} Rankings
              </div>
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                Top {leaderboard.length}
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">🏅</div>
                <h3 className="font-bold mb-1">No rankings yet</h3>
                <p className="text-sm text-gray-500 mb-6">
                  Be the first to take a {selectedExam.name} test and top the
                  leaderboard!
                </p>
                <Link
                  href={isLoggedIn ? "/dashboard/tests" : "/signup"}
                  className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl text-sm"
                >
                  {isLoggedIn ? "Take a Test →" : "Sign Up Free →"}
                </Link>
              </div>
            ) : (
              <>
                {/* Table Header */}
                <div className="hidden sm:grid grid-cols-12 gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800">
                  <div className="col-span-1 text-center">Rank</div>
                  <div className="col-span-5">Student</div>
                  <div className="col-span-2 text-center">Tests</div>
                  <div className="col-span-2 text-center">Best</div>
                  <div className="col-span-2 text-center">Avg Score</div>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-slate-800">
                  {leaderboard.map((entry, idx) => {
                    const rank = idx + 1;
                    const isMe = entry.userId === currentUserId;

                    return (
                      <div
                        key={entry.userId}
                        className={`grid grid-cols-12 gap-2 items-center px-4 py-3 transition-colors ${
                          isMe
                            ? "bg-primary/5 dark:bg-primary/10"
                            : "hover:bg-gray-50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        {/* Rank */}
                        <div className="col-span-2 sm:col-span-1 text-center">
                          {rank <= 3 ? (
                            <span className="text-xl">{medals[rank - 1]}</span>
                          ) : (
                            <span className="text-sm font-bold text-gray-500">
                              #{rank}
                            </span>
                          )}
                        </div>

                        {/* Student */}
                        <div className="col-span-6 sm:col-span-5 flex items-center gap-2.5 min-w-0">
                          <div className="h-9 w-9 rounded-full bg-primary/10 text-primary font-extrabold text-sm flex items-center justify-center flex-shrink-0">
                            {entry.user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="font-semibold text-sm truncate">
                                {entry.user.name}
                              </p>
                              {entry.user.isPremium && (
                                <span className="text-[10px]">⭐</span>
                              )}
                              {isMe && (
                                <span className="text-[10px] text-primary font-bold">
                                  (you)
                                </span>
                              )}
                            </div>
                            {/* Mobile stats */}
                            <div className="sm:hidden text-[10px] text-gray-500">
                              {entry.count} tests • Best {entry.bestPercent}%
                            </div>
                          </div>
                        </div>

                        {/* Tests count */}
                        <div className="hidden sm:block col-span-2 text-center">
                          <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                            {entry.count}
                          </span>
                        </div>

                        {/* Best */}
                        <div className="hidden sm:block col-span-2 text-center">
                          <span className="text-sm font-bold text-green-600 dark:text-green-400">
                            {entry.bestPercent}%
                          </span>
                        </div>

                        {/* Avg Score */}
                        <div className="col-span-4 sm:col-span-2 text-right sm:text-center">
                          <span className="text-base font-extrabold text-primary">
                            {entry.avgPercent}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* CTA */}
          {!isLoggedIn && leaderboard.length > 0 && (
            <div className="mt-8 bg-gradient-to-br from-primary to-blue-800 rounded-2xl p-8 text-white text-center">
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold mb-2">
                Want to see your name here?
              </h2>
              <p className="text-blue-100 text-sm mb-5">
                Sign up free and start competing on the {selectedExam.name}{" "}
                leaderboard.
              </p>
              <Link
                href="/signup"
                className="inline-block bg-white text-primary font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors"
              >
                Join the Competition →
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
