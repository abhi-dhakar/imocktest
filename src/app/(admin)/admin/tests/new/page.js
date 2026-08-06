import { db } from "@/lib/db";
import TestForm from "@/components/admin/TestForm";

export default async function NewTestPage() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, icon: true },
  });

  return <TestForm exams={exams} />;
}
