import Link from "next/link";
import { db } from "@/lib/db";
import CouponsTable from "@/components/admin/CouponsTable";

export default async function AdminCouponsPage() {
  const now = new Date();

  const coupons = await db.coupon.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { payments: true } },
    },
  });

  const active = coupons.filter((c) => c.isActive);
  const expired = coupons.filter(
    (c) => c.validUntil && new Date(c.validUntil) < now,
  );
  const totalUsed = coupons.reduce((sum, c) => sum + c.usedCount, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
            Coupons
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Create and manage discount coupon codes
          </p>
        </div>
        <Link
          href="/admin/coupons/new"
          className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Coupon
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
          <div className="text-2xl font-extrabold mt-1">{coupons.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">Active</div>
          <div className="text-2xl font-extrabold mt-1 text-green-600">
            {active.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Expired
          </div>
          <div className="text-2xl font-extrabold mt-1 text-red-500">
            {expired.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total Uses
          </div>
          <div className="text-2xl font-extrabold mt-1 text-blue-600">
            {totalUsed}
          </div>
        </div>
      </div>

      {/* Table */}
      <CouponsTable initialCoupons={coupons} />
    </div>
  );
}
