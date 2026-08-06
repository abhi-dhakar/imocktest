import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/session";
import { db } from "@/lib/db";
import SettingsClient from "@/components/admin/SettingsClient";

export default async function AdminSettingsPage() {
  const [settings, user, systemStats] = await Promise.all([
    getSettings(),
    getCurrentUser(),
    Promise.all([
      db.user.count(),
      db.exam.count(),
      db.question.count(),
      db.test.count(),
      db.testAttempt.count(),
    ]).then(([users, exams, questions, tests, attempts]) => ({
      users,
      exams,
      questions,
      tests,
      attempts,
    })),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Settings
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage platform settings and configuration
        </p>
      </div>

      <SettingsClient
        initialSettings={settings}
        user={user}
        systemStats={systemStats}
      />
    </div>
  );
}
