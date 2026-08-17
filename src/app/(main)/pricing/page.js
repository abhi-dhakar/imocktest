import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import PricingClient from "@/components/PricingClient";

export const metadata = {
  title: "Pricing — iMockTest",
  description:
    "Get unlimited access to all mock tests, previous year papers and analytics.",
};

export default async function PricingPage() {
  const [plans, user] = await Promise.all([
    db.plan.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    }),
    getCurrentUser(),
  ]);

  // Serialize premiumUntil for client
  const userForClient = user
    ? {
        id: user.id,
        name: user.name,
        email: user.email,
        isPremium: user.isPremium,
        premiumUntil: user.premiumUntil?.toISOString() ?? null,
      }
    : null;

  return (
    <PricingClient
      plans={plans.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      }))}
      user={userForClient}
    />
  );
}
