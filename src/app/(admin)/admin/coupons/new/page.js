import { db } from "@/lib/db";
import CouponForm from "@/components/admin/CouponForm";

export default async function AdminNewCouponPage() {
  const plans = await db.plan.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Add New Coupon
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Create a discount coupon code for users
        </p>
      </div>
      <CouponForm plans={plans} />
    </div>
  );
}
