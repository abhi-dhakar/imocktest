import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import BillingClient from "@/components/dashboard/BillingClient";

export const metadata = {
  title: "Billing & Subscription — iMockTest",
};

export default async function BillingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/dashboard/billing");
  }

  const payments = await db.payment.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      plan: { select: { name: true, slug: true, durationDays: true } },
      coupon: { select: { code: true } },
    },
  });

  // Serialize dates for client component
  const serialized = payments.map((p) => ({
    id: p.id,
    razorpayOrderId: p.razorpayOrderId,
    razorpayPaymentId: p.razorpayPaymentId,
    amount: p.amount,
    originalAmount: p.originalAmount,
    discountAmount: p.discountAmount,
    currency: p.currency,
    status: p.status,
    failureReason: p.failureReason,
    refundAmount: p.refundAmount,
    refundedAt: p.refundedAt?.toISOString() ?? null,
    createdAt: p.createdAt.toISOString(),
    plan: p.plan,
    coupon: p.coupon,
  }));

  const activePlanName =
    payments.find((p) => p.status === "PAID")?.plan?.name ?? null;

  return (
    <BillingClient
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        isPremium: user.isPremium,
        premiumUntil: user.premiumUntil?.toISOString() ?? null,
      }}
      payments={serialized}
      activePlanName={activePlanName}
    />
  );
}
