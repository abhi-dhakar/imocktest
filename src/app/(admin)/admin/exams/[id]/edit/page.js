import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ExamForm from "@/components/admin/ExamForm";

export default async function EditExamPage({ params }) {
  const { id } = await params;

  const exam = await db.exam.findUnique({
    where: { id },
  });

  if (!exam) {
    notFound();
  }

  return <ExamForm exam={exam} />;
}
