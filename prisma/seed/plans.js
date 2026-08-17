import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl:
    process.env.DATABASE_URL?.includes("sslmode=") ||
    process.env.DATABASE_URL?.includes("neon.tech")
      ? { rejectUnauthorized: false }
      : false,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const DEFAULT_PLANS = [
  {
    name: "Monthly",
    slug: "monthly",
    description: "Full access for 30 days",
    price: 19900,
    originalPrice: 49900,
    durationDays: 30,
    isActive: true,
    isPopular: false,
    order: 1,
    features: [
      "Unlimited mock tests",
      "All previous year papers",
      "Detailed performance analytics",
      "Leaderboard access",
      "Ad-free experience",
    ],
  },
  {
    name: "Yearly",
    slug: "yearly",
    description: "Best value — save 50% vs monthly",
    price: 119900,
    originalPrice: 238800,
    durationDays: 365,
    isActive: true,
    isPopular: true,
    order: 2,
    features: [
      "Everything in Monthly",
      "Priority support",
      "Early access to new features",
      "Exclusive study materials",
      "Performance comparison reports",
    ],
  },
];

async function seedPlans() {
  console.log("🌱 Seeding plans...\n");

  for (const plan of DEFAULT_PLANS) {
    const result = await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        price: plan.price,
        originalPrice: plan.originalPrice,
        durationDays: plan.durationDays,
        description: plan.description,
        isActive: plan.isActive,
        isPopular: plan.isPopular,
        order: plan.order,
        features: plan.features,
      },
      create: plan,
    });

    console.log(
      `   ✓ ${result.name} — ₹${result.price / 100}/${result.durationDays === 30 ? "month" : "year"} [${result.id}]`,
    );
  }

  console.log(`\n✅ ${DEFAULT_PLANS.length} plans seeded successfully`);
}

async function main() {
  await pool.query("SELECT 1");
  console.log("✅ Database connected\n");

  await seedPlans();
}

main()
  .catch((e) => {
    console.error("❌ Plans seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
