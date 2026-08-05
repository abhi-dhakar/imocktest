import Link from "next/link";
import { db } from "@/lib/db";
import ExamsTable from "@/components/admin/ExamsTable";

export default async function AdminExamsPage() {
  const exams = await db.exam.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          subjects: true,
          tests: true,
          users: true,
        },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Exams
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage all exam categories on your platform
          </p>
        </div>
        <Link
          href="/admin/exams/new"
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
          Add Exam
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total Exams
          </div>
          <div className="text-2xl font-extrabold mt-1">{exams.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">Active</div>
          <div className="text-2xl font-extrabold mt-1 text-green-600">
            {exams.filter((e) => e.isActive).length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Categories
          </div>
          <div className="text-2xl font-extrabold mt-1">
            {new Set(exams.map((e) => e.category)).size}
          </div>
        </div>
      </div>

      {/* Table */}
      <ExamsTable initialExams={exams} />
    </div>
  );
}
