import { db } from "@/lib/db";
import LevelsManager from "@/components/admin/LevelsManager";

export default async function LevelsPage() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: {
      levels: {
        orderBy: { number: "asc" },
        include: {
          _count: { select: { tests: true } },
        },
      },
    },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Manage Levels
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Organize tests into progressive levels. Users unlock levels by scoring
          well.
        </p>
      </div>

      <LevelsManager exams={exams} />
    </div>
  );
}
