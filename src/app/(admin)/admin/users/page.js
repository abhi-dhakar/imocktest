import { db } from "@/lib/db";
import UsersTable from "@/components/admin/UsersTable";

export default async function AdminUsersPage({ searchParams }) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const perPage = 25;
  const skip = (page - 1) * perPage;

  const filters = {
    ...(params.search && {
      OR: [
        { name: { contains: params.search, mode: "insensitive" } },
        { email: { contains: params.search, mode: "insensitive" } },
        { rollNo: { contains: params.search, mode: "insensitive" } },
      ],
    }),
    ...(params.role && { role: params.role }),
    ...(params.status === "premium" && { isPremium: true }),
    ...(params.status === "free" && { isPremium: false, isBanned: false }),
    ...(params.status === "banned" && { isBanned: true }),
    ...(params.status === "verified" && { emailVerified: true }),
    ...(params.status === "unverified" && { emailVerified: false }),
  };

  const [users, total, stats] = await Promise.all([
    db.user.findMany({
      where: filters,
      orderBy: { createdAt: "desc" },
      skip,
      take: perPage,
      include: {
        targetExam: { select: { name: true, icon: true } },
        _count: {
          select: { sessions: true },
        },
      },
    }),
    db.user.count({ where: filters }),
    Promise.all([
      db.user.count(),
      db.user.count({ where: { isPremium: true } }),
      db.user.count({ where: { isBanned: true } }),
      db.user.count({ where: { emailVerified: true } }),
      db.user.count({
        where: {
          role: { in: ["ADMIN", "SUPER_ADMIN"] },
        },
      }),
    ]),
  ]);

  const [totalUsers, premiumUsers, bannedUsers, verifiedUsers, adminUsers] =
    stats;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Users
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage all users on your platform
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          label="Total Users"
          value={totalUsers}
          icon="/staticIcons/users.webp"
          color="from-blue-500 to-blue-700"
        />
        <StatCard
          label="Premium"
          value={premiumUsers}
          icon="/staticIcons/premium-users.webp"
          color="from-purple-500 to-purple-700"
        />
        <StatCard
          label="Verified"
          value={verifiedUsers}
          icon="/staticIcons/verified-user.webp"
          color="from-green-500 to-green-700"
        />
        <StatCard
          label="Admins"
          value={adminUsers}
          icon="/staticIcons/verified-user.webp"
          color="from-orange-500 to-orange-700"
        />
        <StatCard
          label="Banned"
          value={bannedUsers}
          icon="/staticIcons/ban-user.webp"
          color="from-red-500 to-red-700"
        />
      </div>

      {/* Table */}
      <UsersTable users={users} total={total} page={page} perPage={perPage} />
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${color} rounded-2xl p-4 text-white`}
    >
      <img src={icon} alt={label} className="absolute top-2 right-2 w-10 h-10 opacity-30" />
      <div className="text-2xl font-extrabold">{value.toLocaleString()}</div>
      <div className="text-xs text-white/80 mt-0.5">{label}</div>
    </div>
  );
}
