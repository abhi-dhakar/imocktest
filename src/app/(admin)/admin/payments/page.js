import { db } from "@/lib/db";
import PaymentsClient from "@/components/admin/PaymentsClient";

export default async function AdminPaymentsPage() {
  // Fetch summary stats
  const [
    totalCount,
    paidCount,
    failedCount,
    refundedCount,
    revenue,
    recentPayments,
  ] = await Promise.all([
    db.payment.count(),
    db.payment.count({ where: { status: "PAID" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.payment.count({ where: { status: "REFUNDED" } }),
    db.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true },
    }),
    db.payment.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
        plan: { select: { name: true, slug: true, durationDays: true } },
        coupon: {
          select: { code: true, discountType: true, discountValue: true },
        },
      },
    }),
  ]);

  const stats = {
    total: totalCount,
    paid: paidCount,
    failed: failedCount,
    refunded: refundedCount,
    revenue: revenue._sum.amount || 0,
  };

  // Serialize dates
  const serialized = recentPayments.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    refundedAt: p.refundedAt?.toISOString() ?? null,
    user: {
      ...p.user,
    },
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Payments
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View all transactions and manage refunds
        </p>
      </div>

      <PaymentsClient initialPayments={serialized} initialStats={stats} />
    </div>
  );
}
