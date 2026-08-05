import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";
import ChangeExamClient from "@/components/dashboard/ChangeExamClient";

export default async function ChangeExamPage() {
  const user = await getCurrentUserWithExam();
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  const grouped = exams.reduce((acc, exam) => {
    const cat = exam.category || "Others";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(exam);
    return acc;
  }, {});

  return (
    <ChangeExamClient
      examCategories={grouped}
      currentExamId={user.targetExamId}
    />
  );
}
