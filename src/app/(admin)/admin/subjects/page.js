import { db } from "@/lib/db";
import SubjectsManager from "@/components/admin/SubjectsManager";

export default async function AdminSubjectsPage() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      category: true,
      _count: {
        select: { subjects: true },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Subjects & Topics
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage the curriculum tree: Subjects → Chapters → Topics
        </p>
      </div>

      <SubjectsManager exams={exams} />
    </div>
  );
}
