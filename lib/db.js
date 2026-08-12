import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const globalForPrisma = globalThis;

function createPrismaClient() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.DATABASE_URL?.includes("sslmode=") ||
      process.env.DATABASE_URL?.includes("neon.tech")
        ? { rejectUnauthorized: false }
        : false,
  });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

// If no DATABASE_URL is set (e.g. during static builds on Vercel), export a
// safe stub that returns sensible defaults for read operations to avoid build
// failures. Writes will throw so API routes still notice missing DB at runtime.
function createDbStub() {
  const readMethods = new Set(["findMany", "findUnique", "findFirst", "count"]);

  const modelProxy = new Proxy(
    {},
    {
      get(_, prop) {
        if (prop === "then") return undefined; // allow await on proxy methods
        if (readMethods.has(prop)) {
          return async () => {
            if (prop === "findMany") return [];
            if (prop === "count") return 0;
            return null; // findUnique, findFirst
          };
        }
        // For mutations, throw to make it obvious DB is unavailable.
        return async () => {
          throw new Error("Database unavailable: DATABASE_URL is not set");
        };
      },
    },
  );

  return new Proxy(
    {},
    {
      get() {
        return modelProxy;
      },
    },
  );
}

let db;
if (process.env.DATABASE_URL) {
  db = globalForPrisma.prisma ?? createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = db;
  }
} else {
  // eslint-disable-next-line no-console
  console.warn(
    "lib/db: DATABASE_URL not set — exporting DB stub for build-time safety",
  );
  db = createDbStub();
}

export { db };
