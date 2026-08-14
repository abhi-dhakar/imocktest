import Link from "next/link";
import { db } from "@/lib/db";
import TestsTable from "@/components/admin/TestsTable";

const ALLOWED_PER_PAGE = [10, 20, 50, 100];
const DEFAULT_PER_PAGE = 20;

export default async function AdminTestsPage({ searchParams }) {
  const params = await searchParams;

  // ── Pagination params ────────────────────────────
  const rawPage = parseInt(params.page || "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawPerPage = parseInt(params.perPage || `${DEFAULT_PER_PAGE}`, 10);
  const perPage = ALLOWED_PER_PAGE.includes(rawPerPage)
    ? rawPerPage
    : DEFAULT_PER_PAGE;

  const skip = (page - 1) * perPage;

  // ── Filters ──────────────────────────────────────
  const filters = {
    ...(params.examId && { examId: params.examId }),
    ...(params.status && { status: params.status }),
    ...(params.accessType && { accessType: params.accessType }),
    ...(params.testType && { testType: params.testType }),
    ...(params.search && {
      title: { contains: params.search, mode: "insensitive" },
    }),
  };

  // ── Parallel queries ─────────────────────────────
  const [tests, total, exams, stats, totalAllTests] = await Promise.all([
    db.test.findMany({
      where: filters,
      orderBy: [{ createdAt: "desc" }],
      skip,
      take: perPage,
      include: {
        exam: true,
        level: true,
        _count: {
          select: {
            testQuestions: true,
            testAttempts: true,
          },
        },
      },
    }),
    db.test.count({ where: filters }),
    db.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true },
    }),
    db.test.groupBy({
      by: ["status"],
      _count: true,
    }),
    db.test.count(),
  ]);

  const stats_map = stats.reduce((acc, s) => {
    acc[s.status] = s._count;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Mock Tests
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage tests, levels, and questions
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/tests/levels"
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-primary text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2"
          >
            <span>🏆</span> Manage Levels
          </Link>
          <Link
            href="/admin/tests/new"
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Test
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Total Tests</div>
          <div className="text-2xl font-extrabold mt-1">{totalAllTests}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Published</div>
          <div className="text-2xl font-extrabold mt-1 text-green-600">
            {stats_map.PUBLISHED || 0}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Drafts</div>
          <div className="text-2xl font-extrabold mt-1 text-gray-600">
            {stats_map.DRAFT || 0}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Scheduled</div>
          <div className="text-2xl font-extrabold mt-1 text-blue-600">
            {stats_map.SCHEDULED || 0}
          </div>
        </div>
      </div>

      <TestsTable
        tests={tests}
        total={total}
        page={page}
        perPage={perPage}
        exams={exams}
      />
    </div>
  );
}
