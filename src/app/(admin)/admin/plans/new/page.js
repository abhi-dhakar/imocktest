import PlanForm from "@/components/admin/PlanForm";

export default function AdminNewPlanPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Add New Plan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Create a subscription plan that appears on the pricing page
        </p>
      </div>
      <PlanForm />
    </div>
  );
}
