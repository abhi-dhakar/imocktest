import Link from "next/link";
import { db } from "@/lib/db";

async function getStats() {
  const [
    totalUsers,
    totalExams,
    totalQuestions,
    totalTests,
    premiumUsers,
    recentUsers,
  ] = await Promise.all([
    db.user.count(),
    db.exam.count(),
    db.question.count(),
    db.test.count(),
    db.user.count({ where: { isPremium: true } }),
    db.user.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { targetExam: true },
    }),
  ]);

  return {
    totalUsers,
    totalExams,
    totalQuestions,
    totalTests,
    premiumUsers,
    recentUsers,
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const cards = [
    {
      label: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      icon: "/staticIcons/users.webp",
      color: "from-blue-500 to-blue-700",
      href: "/admin/users",
    },
    {
      label: "Premium Users",
      value: stats.premiumUsers.toLocaleString(),
      icon: "/staticIcons/premium-users.webp",
      color: "from-purple-500 to-purple-700",
      href: "/admin/users?filter=premium",
    },
    {
      label: "Total Exams",
      value: stats.totalExams,
      icon: "/staticIcons/exam.webp",
      color: "from-green-500 to-green-700",
      href: "/admin/exams",
    },
    {
      label: "Questions",
      value: stats.totalQuestions.toLocaleString(),
      icon: "/staticIcons/question.webp",
      color: "from-orange-500 to-orange-700",
      href: "/admin/questions",
    },
    {
      label: "Mock Tests",
      value: stats.totalTests,
      icon: "/staticIcons/test.webp",
      color: "from-teal-500 to-teal-700",
      href: "/admin/tests",
    },
  ];

  const quickActions = [
    { label: "Create Question", href: "/admin/questions/new", icon: "/staticIcons/question.webp" },
    { label: "Create Test", href: "/admin/tests/new", icon: "/staticIcons/test.webp" },
    { label: "Add Exam", href: "/admin/exams/new", icon: "/staticIcons/exam.webp" },
    { label: "View Users", href: "/admin/users", icon: "/staticIcons/users.webp" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Overview of your iMockTest platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`relative overflow-hidden bg-gradient-to-br ${card.color} rounded-2xl p-5 text-white hover:shadow-xl hover:-translate-y-0.5 transition-all`}
          >
           <img src={card.icon} alt={card.label} className="absolute top-2 right-2 w-10 h-10 opacity-30" />
            <div className="text-2xl font-extrabold">{card.value}</div>
            <div className="text-sm text-white/80 mt-1">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl hover:border-primary hover:shadow-md transition-all text-center"
            >
              <img src={action.icon} alt={action.label} className="mx-auto mb-2 w-8 h-8" />
              <div className="font-semibold text-sm">{action.label}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Users */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-bold">Recent Users</h2>
          <Link
            href="/admin/users"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {stats.recentUsers.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No users yet
            </div>
          ) : (
            stats.recentUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">
                    {user.name}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {user.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user.targetExam && (
                    <span className="hidden sm:inline text-xs bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                      {user.targetExam.name}
                    </span>
                  )}
                  {user.isPremium && (
                    <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      PRO
                    </span>
                  )}
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      user.role === "SUPER_ADMIN"
                        ? "bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                        : user.role === "ADMIN"
                          ? "bg-orange-100 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400"
                          : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
