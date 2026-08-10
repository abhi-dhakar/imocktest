import CloudinaryImage from "@/components/CloudinaryImage";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";

export default async function LeaderboardPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🏆</div>
          <h1 className="font-heading text-2xl font-extrabold mb-2">
            Pick an exam first
          </h1>
          <p className="text-gray-500 mb-6">
            Select your target exam to see the leaderboard.
          </p>
        </div>
      </div>
    );
  }

  // Get all users with attempts for this exam
  const allAttempts = await db.testAttempt.findMany({
    where: {
      status: "SUBMITTED",
      test: { examId: user.targetExamId },
    },
    include: {
      test: { select: { totalMarks: true } },
    },
    orderBy: { submittedAt: "desc" },
  });

  // Group by user and calculate stats
  const userStatsMap = {};

  for (const attempt of allAttempts) {
    if (!userStatsMap[attempt.userId]) {
      userStatsMap[attempt.userId] = {
        userId: attempt.userId,
        totalScore: 0,
        totalMarks: 0,
        count: 0,
        bestScore: 0,
        bestPercent: 0,
      };
    }

    const pct = (attempt.score / attempt.test.totalMarks) * 100;
    userStatsMap[attempt.userId].totalScore += attempt.score;
    userStatsMap[attempt.userId].totalMarks += attempt.test.totalMarks;
    userStatsMap[attempt.userId].count++;

    if (pct > userStatsMap[attempt.userId].bestPercent) {
      userStatsMap[attempt.userId].bestPercent = pct;
      userStatsMap[attempt.userId].bestScore = attempt.score;
    }
  }

  // Get user details
  const userIds = Object.keys(userStatsMap);
  const users = await db.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, image: true },
  });

  const usersMap = {};
  users.forEach((u) => (usersMap[u.id] = u));

  // Build leaderboard
  const leaderboard = Object.values(userStatsMap)
    .map((stats) => ({
      ...stats,
      user: usersMap[stats.userId],
      avgPercent: Math.round((stats.totalScore / stats.totalMarks) * 100),
      bestPercent: Math.round(stats.bestPercent),
    }))
    .filter((entry) => entry.user)
    .sort((a, b) => b.avgPercent - a.avgPercent)
    .slice(0, 50); // Top 50

  const myRank = leaderboard.findIndex((e) => e.userId === user.id) + 1;
  const myEntry = leaderboard.find((e) => e.userId === user.id);

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
          Leaderboard
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Top performers for{" "}
          <span className="font-semibold">
            <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={20}
              height={20}
              type="exam"
              className="inline-block mr-1"
            />  
             {user.targetExam.name}
          </span>
        </p>
      </div>

      {/* My Rank Banner */}
      {myEntry && (
        <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-5 text-white flex items-center gap-5">
          <div className="text-center">
            <div className="text-4xl font-extrabold">
              {myRank > 0 ? `#${myRank}` : "—"}
            </div>
            <div className="text-xs text-blue-100 uppercase tracking-wide">
              Your Rank
            </div>
          </div>
          <div className="h-12 w-px bg-white/20" />
          <div className="flex-1">
            <div className="font-bold">{user.name}</div>
            <div className="text-sm text-blue-100 mt-0.5">
              Avg: {myEntry.avgPercent}% • Best: {myEntry.bestPercent}% •{" "}
              {myEntry.count} tests
            </div>
          </div>
        </div>
      )}

      {/* Top 3 */}
      {leaderboard.length >= 3 && (
        <div className="grid grid-cols-3 gap-3">
          {[1, 0, 2].map((idx) => {
            const entry = leaderboard[idx];
            if (!entry) return null;
            const rank = idx + 1;
            const isMe = entry.userId === user.id;

            return (
              <div
                key={entry.userId}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 text-center transition-all ${
                  idx === 0
                    ? "border-yellow-300 dark:border-yellow-700 shadow-lg shadow-yellow-100 dark:shadow-yellow-900/20 scale-105"
                    : "border-gray-200 dark:border-slate-800"
                } ${isMe ? "ring-2 ring-primary" : ""}`}
              >
                <div className="text-3xl mb-2">{medals[idx]}</div>
                <div className="h-12 w-12 rounded-full bg-primary/10 text-primary font-extrabold text-lg flex items-center justify-center mx-auto mb-2">
                  {entry.user.name.charAt(0).toUpperCase()}
                </div>
                <div className="font-bold text-sm truncate">
                  {entry.user.name}
                  {isMe && <span className="text-primary ml-1">(you)</span>}
                </div>
                <div className="text-2xl font-extrabold text-primary mt-1">
                  {entry.avgPercent}%
                </div>
                <div className="text-xs text-gray-500">{entry.count} tests</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-slate-800">
          <h2 className="font-heading font-bold text-lg">Top 50 Rankings</h2>
        </div>

        {leaderboard.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🏆</div>
            <p className="text-gray-500 text-sm">
              No rankings yet. Be the first!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {leaderboard.map((entry, idx) => {
              const rank = idx + 1;
              const isMe = entry.userId === user.id;

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center gap-4 p-4 transition-colors ${
                    isMe
                      ? "bg-primary/5 dark:bg-primary/10"
                      : "hover:bg-gray-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  {/* Rank */}
                  <div className="w-8 text-center flex-shrink-0">
                    {rank <= 3 ? (
                      <span className="text-xl">{medals[rank - 1]}</span>
                    ) : (
                      <span className="text-sm font-bold text-gray-500">
                        #{rank}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-extrabold flex items-center justify-center flex-shrink-0">
                    {entry.user.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {entry.user.name}
                      {isMe && (
                        <span className="ml-2 text-xs text-primary font-bold">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {entry.count} test{entry.count > 1 ? "s" : ""} attempted
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-xs text-right">
                    <div className="hidden sm:block">
                      <div className="font-bold text-green-600">
                        {entry.bestPercent}%
                      </div>
                      <div className="text-gray-500">Best</div>
                    </div>
                    <div>
                      <div className="font-extrabold text-primary text-base">
                        {entry.avgPercent}%
                      </div>
                      <div className="text-gray-500">Avg</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
