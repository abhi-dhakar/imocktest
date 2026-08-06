import { db } from "@/lib/db";
import QuestionForm from "@/components/admin/QuestionForm";

export default async function NewQuestionPage() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, icon: true },
  });

  return <QuestionForm exams={exams} />;
}
