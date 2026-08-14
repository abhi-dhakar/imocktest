import Link from "next/link";
import { db } from "@/lib/db";
import QuestionsTable from "@/components/admin/QuestionsTable";

const ALLOWED_PER_PAGE = [10, 20, 50, 100];
const DEFAULT_PER_PAGE = 20;

export default async function AdminQuestionsPage({ searchParams }) {
  const params = await searchParams;

  // ── Pagination params ────────────────────────────
  const rawPage = parseInt(params.page || "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawPerPage = parseInt(params.perPage || `${DEFAULT_PER_PAGE}`, 10);
  const perPage = ALLOWED_PER_PAGE.includes(rawPerPage)
    ? rawPerPage
    : DEFAULT_PER_PAGE;

  const skip = (page - 1) * perPage;

  // ── Filters (unchanged) ──────────────────────────
  const filters = {
    ...(params.examId && {
      topic: {
        chapter: { subject: { examId: params.examId } },
      },
    }),
    ...(params.type && { type: params.type }),
    ...(params.difficulty && { difficulty: params.difficulty }),
    ...(params.search && {
      OR: [
        { text: { contains: params.search, mode: "insensitive" } },
        { tags: { has: params.search } },
      ],
    }),
  };

  const [questions, total, exams, stats] = await Promise.all([
    db.question.findMany({
      where: filters,
      orderBy: { createdAt: "desc" },
      skip,
      take: perPage,
      include: {
        topic: {
          include: {
            chapter: {
              include: {
                subject: {
                  include: { exam: true },
                },
              },
            },
          },
        },
      },
    }),
    db.question.count({ where: filters }),
    db.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true },
    }),
    db.question.groupBy({
      by: ["difficulty"],
      _count: true,
    }),
  ]);

  const stats_map = stats.reduce((acc, s) => {
    acc[s.difficulty] = s._count;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Questions
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage the question bank for all exams
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/questions/new"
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
            Create Question
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Total Questions</div>
          <div className="text-2xl font-extrabold mt-1">{total}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Easy</div>
          <div className="text-2xl font-extrabold mt-1 text-green-600">
            {stats_map.EASY || 0}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Medium</div>
          <div className="text-2xl font-extrabold mt-1 text-yellow-600">
            {stats_map.MEDIUM || 0}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500">Hard</div>
          <div className="text-2xl font-extrabold mt-1 text-red-600">
            {stats_map.HARD || 0}
          </div>
        </div>
      </div>

      {/* Table */}
      <QuestionsTable
        questions={questions}
        total={total}
        page={page}
        perPage={perPage}
        exams={exams}
      />
    </div>
  );
}
