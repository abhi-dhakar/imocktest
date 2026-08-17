import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import CouponForm from "@/components/admin/CouponForm";

export default async function AdminEditCouponPage({ params }) {
  const { id } = await params;

  const [coupon, plans] = await Promise.all([
    db.coupon.findUnique({ where: { id } }),
    db.plan.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  if (!coupon) notFound();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Edit Coupon
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Update details for: <span className="font-mono">{coupon.code}</span>
        </p>
      </div>
      <CouponForm coupon={coupon} plans={plans} isEditing />
    </div>
  );
}
