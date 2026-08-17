import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import PlanForm from "@/components/admin/PlanForm";

export default async function AdminEditPlanPage({ params }) {
  const { id } = await params;

  const plan = await db.plan.findUnique({ where: { id } });

  if (!plan) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Edit Plan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Update details for: {plan.name}
        </p>
      </div>
      <PlanForm plan={plan} isEditing />
    </div>
  );
}
