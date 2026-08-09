import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import LeaderboardClient from "@/components/LeaderboardClient";

export const metadata = {
  title: "Leaderboard - iMockTest",
  description:
    "See the top performers across all competitive exams on iMockTest.",
};

export default async function PublicLeaderboardPage({ searchParams }) {
  const params = await searchParams;
  const selectedExamSlug = params.exam || "";

  const session = await getSession();

  // Get all active exams
  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, icon: true },
  });

  const selectedExam = selectedExamSlug
    ? exams.find((e) => e.slug === selectedExamSlug)
    : exams[0] || null; // Default to first exam

  let leaderboard = [];

  if (selectedExam) {
    // Fetch attempts for selected exam only
    const allAttempts = await db.testAttempt.findMany({
      where: {
        status: "SUBMITTED",
        test: { examId: selectedExam.id },
      },
      include: {
        test: { select: { totalMarks: true } },
      },
    });

    // Group by user
    const userStatsMap = {};
    for (const attempt of allAttempts) {
      if (!userStatsMap[attempt.userId]) {
        userStatsMap[attempt.userId] = {
          userId: attempt.userId,
          totalScore: 0,
          totalMarks: 0,
          count: 0,
          bestPercent: 0,
        };
      }
      const s = userStatsMap[attempt.userId];
      const pct = (attempt.score / attempt.test.totalMarks) * 100;
      s.totalScore += attempt.score;
      s.totalMarks += attempt.test.totalMarks;
      s.count++;
      if (pct > s.bestPercent) s.bestPercent = pct;
    }

    // Get user details
    const userIds = Object.keys(userStatsMap);
    const users = await db.user.findMany({
      where: { id: { in: userIds }, isBanned: false },
      select: {
        id: true,
        name: true,
        image: true,
        isPremium: true,
      },
    });

    const usersMap = {};
    users.forEach((u) => (usersMap[u.id] = u));

    leaderboard = Object.values(userStatsMap)
      .map((stats) => ({
        ...stats,
        user: usersMap[stats.userId],
        avgPercent: Math.round((stats.totalScore / stats.totalMarks) * 100),
        bestPercent: Math.round(stats.bestPercent),
      }))
      .filter((e) => e.user && e.count >= 1)
      .sort((a, b) => b.avgPercent - a.avgPercent || b.count - a.count)
      .slice(0, 100);
  }

  return (
    <LeaderboardClient
      exams={exams}
      selectedExam={selectedExam}
      leaderboard={leaderboard}
      currentUserId={session?.user?.id || null}
      isLoggedIn={!!session?.user}
    />
  );
}
