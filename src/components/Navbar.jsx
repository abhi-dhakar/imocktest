// components/Navbar.jsx
import { db } from "@/lib/db";
import NavbarClient from "./NavbarClient";

export default async function Navbar() {
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, icon: true, category: true, slug: true },
  });

  return <NavbarClient exams={exams} />;
}
