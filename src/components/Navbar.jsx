// components/Navbar.jsx
import { db } from "@/lib/db";
import { connection } from "next/server";
import NavbarClient from "./NavbarClient";

export default async function Navbar() {
  // The navbar is shared by public pages, so wait for a real request before
  // reading the database instead of freezing an empty build-time result.
  await connection();

  let exams = [];
  try {
    exams = await db.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true, category: true, slug: true },
    });
  } catch (err) {
    // During static builds the database may be unreachable (e.g. no DATABASE_URL).
    // Fall back to an empty list to avoid build-time crashes. Deploy-time fixes
    // should set a reachable DATABASE_URL or use Prisma Data Proxy / client-side fetching.
    // eslint-disable-next-line no-console
    console.error(
      "Navbar: failed to load exams (DB unreachable)",
      err?.message || err,
    );
    exams = [];
  }

  return <NavbarClient exams={exams} />;
}
