import Link from "next/link";
import { getCurrentUserWithExam } from "@/lib/session";

export default async function DashboardPage() {
  const user = await getCurrentUserWithExam();
  const exam = user.targetExam;

  const stats = [
    {
      label: "Tests Taken",
      value: "0",
      change: "Start your first test",
      icon: "📝",
    },
    { label: "Average Score", value: "—", change: "No tests yet", icon: "🎯" },
    { label: "Best Rank", value: "—", change: "Compete now", icon: "🏆" },
    {
      label: "Study Streak",
      value: "0 days",
      change: "Start today",
      icon: "🔥",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* No Exam Alert Banner */}
      {!exam && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center flex-shrink-0">
            <svg
              className="h-5 w-5 text-amber-600 dark:text-amber-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-amber-900 dark:text-amber-200">
              You haven&apos;t picked your target exam yet
            </div>
            <div className="text-sm text-amber-800 dark:text-amber-300/80 mt-0.5">
              Select an exam to see personalized mock tests, analytics, and
              rankings.
            </div>
          </div>
          <Link
            href="/dashboard/change-exam"
            className="hidden sm:inline-block bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex-shrink-0"
          >
            Pick Exam
          </Link>
        </div>
      )}

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-6 sm:p-8 text-white">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-white/10" />

        <div className="relative">
          {exam ? (
            <>
              <div className="text-sm font-medium text-blue-100 mb-2">
                {exam.icon} Preparing for {exam.name}
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mb-2">
                Ready to top {exam.name}?
              </h1>
              <p className="text-blue-100 max-w-xl mb-6">
                Take your first {exam.name} mock test and let our AI analyze
                your strengths and weaknesses.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard/tests"
                  className="bg-white text-primary font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-colors"
                >
                  Start {exam.name} Test
                </Link>
                <Link
                  href="/dashboard/change-exam"
                  className="bg-white/10 border border-white/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-white/20 transition-colors"
                >
                  Change Exam
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-medium text-blue-100 mb-2">
                👋 Welcome to iMockTest
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mb-2">
                Fail here. Top there. Celebrate everywhere.
              </h1>
              <p className="text-blue-100 max-w-xl mb-6">
                Pick your target exam to unlock personalized mock tests, deep
                analytics, and compete on the leaderboard.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard/change-exam"
                  className="bg-white text-primary font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-50 transition-colors"
                >
                  Pick Your Exam →
                </Link>
                <Link
                  href="/exams"
                  className="bg-white/10 border border-white/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-white/20 transition-colors"
                >
                  Browse All Exams
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stats */}
      <div>
        <h2 className="text-lg font-bold mb-4">Your Stats</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5"
            >
              <div className="text-2xl mb-3">{stat.icon}</div>
              <div className="text-2xl font-extrabold">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {stat.label}
              </div>
              <div className="text-xs text-gray-400 mt-2">{stat.change}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty state / Get Started */}
      {!exam ? (
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="font-heading text-xl font-bold mb-2">
            Start with your target exam
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Choose from 37+ exam categories including JEE, NEET, CAT, UPSC, GATE
            and more. Your dashboard will show tests, analytics, and rankings
            for your exam.
          </p>
          <Link
            href="/dashboard/change-exam"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Pick Your Exam
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-3">🎓</div>
          <h3 className="font-bold text-lg mb-2">No test attempts yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-md mx-auto">
            Take your first {exam.name} mock test to see your performance
            analytics.
          </p>
          <Link
            href="/dashboard/tests"
            className="inline-block bg-primary hover:bg-primary-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
          >
            Take Your First Test
          </Link>
        </div>
      )}
    </div>
  );
}
