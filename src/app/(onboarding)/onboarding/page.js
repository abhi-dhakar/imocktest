import { db } from "@/lib/db";
import OnboardingClient from "@/components/onboarding/OnboardingClient";

export default async function OnboardingPage() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  // Group by category
  const grouped = exams.reduce((acc, exam) => {
    const cat = exam.category || "Others";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(exam);
    return acc;
  }, {});

  return <OnboardingClient examCategories={grouped} />;
}
