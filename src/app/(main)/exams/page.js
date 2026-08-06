import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import SearchBar from "@/components/SearchBar";

export const metadata = {
  title: "All Exams - iMockTest",
  description:
    "Browse all available competitive exams. Practice with realistic mock tests for JEE, NEET, GATE, UPSC, SSC, Banking and more.",
};

export default async function ExamsPage({ searchParams }) {
  const params = await searchParams;
  const search = params.search || "";

  const session = await getSession();

  // Build where clause
  const whereClause = { isActive: true };

  if (search.trim()) {
    whereClause.OR = [
      { name: { contains: search.trim(), mode: "insensitive" } },
      { description: { contains: search.trim(), mode: "insensitive" } },
      { category: { contains: search.trim(), mode: "insensitive" } },
    ];
  }

  const exams = await db.exam.findMany({
    where: whereClause,
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          tests: { where: { status: "PUBLISHED" } },
          subjects: true,
          users: true,
        },
      },
    },
  });

  // Group by category
  const grouped = exams.reduce((acc, exam) => {
    const category = exam.category || "Other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(exam);
    return acc;
  }, {});

  const categoryIcons = {
    Engineering: "⚙️",
    Medical: "🩺",
    "Civil Services": "🏛️",
    Banking: "🏦",
    SSC: "📋",
    Defence: "🎖️",
    State: "🗺️",
    University: "🎓",
    Other: "📝",
  };

  const totalExams = exams.length;
  const totalTests = exams.reduce((sum, e) => sum + e._count.tests, 0);
  const totalStudents = exams.reduce((sum, e) => sum + e._count.users, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold">
          All Exams
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-2xl mx-auto">
          Choose your target exam and start practicing with realistic mock
          tests, detailed analytics, and AI-powered insights.
        </p>

        {/* Stats */}
        <div className="flex items-center justify-center gap-6 mt-6 text-sm">
          <div className="text-center">
            <div className="text-2xl font-extrabold text-primary">
              {totalExams}
            </div>
            <div className="text-gray-500">Exams</div>
          </div>
          <div className="h-8 w-px bg-gray-200 dark:bg-slate-700" />
          <div className="text-center">
            <div className="text-2xl font-extrabold text-primary">
              {totalTests}
            </div>
            <div className="text-gray-500">Mock Tests</div>
          </div>
          <div className="h-8 w-px bg-gray-200 dark:bg-slate-700" />
          <div className="text-center">
            <div className="text-2xl font-extrabold text-primary">
              {totalStudents.toLocaleString("en-IN")}
            </div>
            <div className="text-gray-500">Students</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="max-w-2xl mx-auto mb-10">
        <SearchBar placeholder="Search exams by name, category, or description..." />
      </div>

      {/* Search Results Info */}
      {search && (
        <div className="max-w-7xl mx-auto mb-6 flex items-center gap-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing{" "}
            <strong className="text-gray-900 dark:text-gray-100">
              {totalExams}
            </strong>{" "}
            result{totalExams !== 1 ? "s" : ""} for{" "}
            <span className="font-semibold text-primary">"{search}"</span>
          </p>
          <Link
            href="/exams"
            className="text-sm text-primary hover:underline font-semibold"
          >
            Clear search ✕
          </Link>
        </div>
      )}

      {/* No Results */}
      {exams.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="font-heading text-xl font-bold mb-2">
            No exams found
          </h2>
          <p className="text-gray-500 text-sm mb-4">
            {search
              ? `No exams matching "${search}". Try a different search term.`
              : "No exams available yet. Check back soon!"}
          </p>
          {search && (
            <Link
              href="/exams"
              className="inline-block text-primary font-semibold text-sm hover:underline"
            >
              ← Clear Search
            </Link>
          )}
        </div>
      )}

      {/* Grouped Exams */}
      <div className="space-y-10">
        {Object.entries(grouped).map(([category, categoryExams]) => (
          <div key={category}>
            {/* Category Header */}
            <div className="flex items-center gap-3 mb-5">
              <span className="text-2xl">
                {categoryIcons[category] || "📝"}
              </span>
              <h2 className="font-heading text-xl sm:text-2xl font-bold">
                {category}
              </h2>
              <span className="text-xs font-semibold bg-gray-100 dark:bg-slate-800 text-gray-500 px-2.5 py-1 rounded-full">
                {categoryExams.length} exam
                {categoryExams.length > 1 ? "s" : ""}
              </span>
            </div>

            {/* Exam Cards Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categoryExams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  isLoggedIn={!!session?.user}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* CTA for non-logged-in users */}
      {!session?.user && exams.length > 0 && (
        <div className="mt-16 bg-gradient-to-br from-primary to-blue-800 rounded-2xl p-8 sm:p-12 text-white text-center">
          <div className="text-4xl mb-4">🚀</div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold mb-3">
            Ready to start practicing?
          </h2>
          <p className="text-blue-100 mb-6 max-w-lg mx-auto">
            Sign up for free and get access to mock tests, detailed analytics,
            and personalized study plans.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              href="/signup"
              className="bg-white text-primary font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors"
            >
              Sign Up Free →
            </Link>
            <Link
              href="/login"
              className="border-2 border-white/30 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Exam Card ─────────────────────────────────────────
function ExamCard({ exam, isLoggedIn }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all group">
      {/* Card Header */}
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="text-4xl flex-shrink-0">{exam.icon || "📝"}</div>
          <div className="flex-1 min-w-0">
            <h3 className="font-heading text-lg font-bold group-hover:text-primary transition-colors">
              {exam.name}
            </h3>
            {exam.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                {exam.description}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="text-primary">📝</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.tests}
              </strong>{" "}
              Tests
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-primary">📚</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.subjects}
              </strong>{" "}
              Subjects
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-primary">👥</span>
            <span>
              <strong className="text-gray-700 dark:text-gray-300">
                {exam._count.users.toLocaleString("en-IN")}
              </strong>{" "}
              Students
            </span>
          </div>
        </div>

        {/* Category Tag */}
        {exam.category && (
          <div className="mt-3">
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">
              {exam.category}
            </span>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="border-t border-gray-100 dark:border-slate-800 p-4 bg-gray-50/50 dark:bg-slate-800/30">
        {isLoggedIn ? (
          <Link
            href="/dashboard/change-exam"
            className="w-full block text-center bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
          >
            Select This Exam →
          </Link>
        ) : (
          <Link
            href="/signup"
            className="w-full block text-center bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
          >
            Sign Up to Start →
          </Link>
        )}
      </div>
    </div>
  );
}
