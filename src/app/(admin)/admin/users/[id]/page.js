import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import UserDetailsClient from "@/components/admin/UserDetailsClient";

export default async function UserDetailsPage({ params }) {
  const { id } = await params;

  const user = await db.user.findUnique({
    where: { id },
    include: {
      targetExam: true,
      accounts: {
        select: {
          id: true,
          providerId: true,
          createdAt: true,
        },
      },
      sessions: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!user) notFound();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/admin/users"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
        >
          ← Back to Users
        </Link>
      </div>

      <UserDetailsClient user={user} />
    </div>
  );
}
