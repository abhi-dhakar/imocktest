import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import TestForm from "@/components/admin/TestForm";

export default async function EditTestPage({ params }) {
  const { id } = await params;

  const [test, exams] = await Promise.all([
    db.test.findUnique({ where: { id } }),
    db.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true },
    }),
  ]);

  if (!test) notFound();

  return <TestForm test={test} exams={exams} />;
}
