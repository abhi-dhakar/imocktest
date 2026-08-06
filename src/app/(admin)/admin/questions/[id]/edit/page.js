import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import QuestionForm from "@/components/admin/QuestionForm";

export default async function EditQuestionPage({ params }) {
  const { id } = await params;

  const [question, exams] = await Promise.all([
    db.question.findUnique({
      where: { id },
      include: {
        topic: {
          include: {
            chapter: {
              include: { subject: true },
            },
          },
        },
      },
    }),
    db.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true },
    }),
  ]);

  if (!question) notFound();

  return <QuestionForm question={question} exams={exams} />;
}
