import CloudinaryImage from "@/components/CloudinaryImage";
import { db } from "@/lib/db";
import { getCurrentUserWithExam } from "@/lib/session";

export default async function LeaderboardPage() {
  const user = await getCurrentUserWithExam();

  if (!user.targetExamId) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center">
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

  // ============================================================
  // GET ALL ATTEMPTS
  // ============================================================

  const allAttempts = await db.testAttempt.findMany({
    where: {
      status: "SUBMITTED",
      test: {
        examId: user.targetExamId,
      },
    },
    include: {
      test: {
        select: {
          totalMarks: true,
        },
      },
    },
    orderBy: {
      submittedAt: "desc",
    },
  });

  // ============================================================
  // GROUP STATS BY USER
  // ============================================================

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

    const pct =
      attempt.test.totalMarks > 0
        ? (attempt.score / attempt.test.totalMarks) * 100
        : 0;

    userStatsMap[attempt.userId].totalScore += attempt.score;
    userStatsMap[attempt.userId].totalMarks += attempt.test.totalMarks;
    userStatsMap[attempt.userId].count++;

    if (pct > userStatsMap[attempt.userId].bestPercent) {
      userStatsMap[attempt.userId].bestPercent = pct;
      userStatsMap[attempt.userId].bestScore = attempt.score;
    }
  }

  // ============================================================
  // GET USER DETAILS
  // ============================================================

  const userIds = Object.keys(userStatsMap);

  const users = await db.user.findMany({
    where: {
      id: {
        in: userIds,
      },
    },
    select: {
      id: true,
      name: true,
      image: true,
    },
  });

  const usersMap = {};

  users.forEach((u) => {
    usersMap[u.id] = u;
  });

  // ============================================================
  // BUILD LEADERBOARD
  // ============================================================

  const leaderboard = Object.values(userStatsMap)
    .map((stats) => ({
      ...stats,
      user: usersMap[stats.userId],
      avgPercent:
        stats.totalMarks > 0
          ? Math.round((stats.totalScore / stats.totalMarks) * 100)
          : 0,
      bestPercent: Math.round(stats.bestPercent),
    }))
    .filter((entry) => entry.user)
    .sort((a, b) => {
      // Average score first
      if (b.avgPercent !== a.avgPercent) {
        return b.avgPercent - a.avgPercent;
      }

      // Best score as tie breaker
      if (b.bestPercent !== a.bestPercent) {
        return b.bestPercent - a.bestPercent;
      }

      // More attempts as final tie breaker
      return b.count - a.count;
    })
    .slice(0, 50);

  // ============================================================
  // CURRENT USER
  // ============================================================

  const myRankIndex = leaderboard.findIndex(
    (entry) => entry.userId === user.id,
  );

  const myRank = myRankIndex >= 0 ? myRankIndex + 1 : null;

  const myEntry = leaderboard.find(
    (entry) => entry.userId === user.id,
  );

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 pb-4">

      {/* ======================================================
          HEADER
      ======================================================= */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-xl sm:text-3xl font-extrabold tracking-tight">
            Leaderboard
          </h1>

          <div className="flex items-center gap-1.5 mt-1.5 min-w-0">
            <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Top performers for
            </span>

            <CloudinaryImage
              src={user.targetExam.icon}
              alt={user.targetExam.name}
              width={18}
              height={18}
              type="exam"
              className="h-4 w-4 sm:h-5 sm:w-5 object-contain shrink-0"
            />

            <span className="text-xs sm:text-sm font-semibold truncate">
              {user.targetExam.name}
            </span>
          </div>
        </div>

        {/* Small trophy */}
        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-yellow-50 dark:bg-yellow-950/20 flex items-center justify-center text-xl sm:text-2xl shrink-0">
          🏆
        </div>
      </div>

      {/* ======================================================
          MY RANK
      ======================================================= */}
      {myEntry ? (
        <div className="relative overflow-hidden bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-4 sm:p-5 text-white">

          {/* Background decoration */}
          <div className="absolute -right-5 -top-8 text-8xl opacity-10">
            🏆
          </div>

          <div className="relative z-10">

            {/* Mobile */}
            <div className="md:hidden">

              <div className="flex items-center gap-3">

                {/* Avatar */}
                <Avatar
                  user={myEntry.user}
                  size="h-12 w-12"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-blue-100 uppercase tracking-wider font-semibold">
                    Your Ranking
                  </p>

                  <p className="font-bold text-sm truncate">
                    {myEntry.user.name}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-extrabold">
                    #{myRank}
                  </div>

                  <div className="text-[9px] text-blue-100 uppercase tracking-wide">
                    Rank
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 mt-4">

                <RankStat
                  label="Average"
                  value={`${myEntry.avgPercent}%`}
                />

                <RankStat
                  label="Best"
                  value={`${myEntry.bestPercent}%`}
                />

                <RankStat
                  label="Tests"
                  value={myEntry.count}
                />

              </div>
            </div>

            {/* Desktop */}
            <div className="hidden md:flex items-center gap-5">

              <div className="text-center min-w-[80px]">
                <div className="text-4xl font-extrabold">
                  #{myRank}
                </div>

                <div className="text-xs text-blue-100 uppercase tracking-wide">
                  Your Rank
                </div>
              </div>

              <div className="h-12 w-px bg-white/20" />

              <Avatar
                user={myEntry.user}
                size="h-12 w-12"
              />

              <div className="flex-1">
                <div className="font-bold">
                  {myEntry.user.name}
                </div>

                <div className="text-sm text-blue-100 mt-0.5">
                  Avg: {myEntry.avgPercent}% • Best:{" "}
                  {myEntry.bestPercent}% • {myEntry.count} tests
                </div>
              </div>

              <div className="text-right">
                <div className="text-2xl font-extrabold">
                  {myEntry.avgPercent}%
                </div>

                <div className="text-xs text-blue-100">
                  Average
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xl">
              🏆
            </div>

            <div>
              <p className="font-bold text-sm">
                You are not ranked yet
              </p>

              <p className="text-xs text-gray-500 mt-0.5">
                Complete a test to appear on the leaderboard.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          TOP 3
      ======================================================= */}
      {leaderboard.length >= 3 && (
        <section>

          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-heading font-bold text-base sm:text-lg">
                Top Performers
              </h2>

              <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
                Best average scores
              </p>
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden grid grid-cols-3 gap-2.5 items-end">
            <TopThreeCard
              entry={leaderboard[1]}
              rank={2}
              medal="🥈"
              isMe={leaderboard[1].userId === user.id}
            />

            <TopThreeCard
              entry={leaderboard[0]}
              rank={1}
              medal="🥇"
              isMe={leaderboard[0].userId === user.id}
              featured
            />

            <TopThreeCard
              entry={leaderboard[2]}
              rank={3}
              medal="🥉"
              isMe={leaderboard[2].userId === user.id}
            />
          </div>

          {/* Desktop */}
          <div className="hidden md:grid grid-cols-3 gap-4 items-end">

            <TopThreeCard
              entry={leaderboard[1]}
              rank={2}
              medal="🥈"
              isMe={leaderboard[1].userId === user.id}
            />

            <TopThreeCard
              entry={leaderboard[0]}
              rank={1}
              medal="🥇"
              isMe={leaderboard[0].userId === user.id}
              featured
            />

            <TopThreeCard
              entry={leaderboard[2]}
              rank={3}
              medal="🥉"
              isMe={leaderboard[2].userId === user.id}
            />

          </div>
        </section>
      )}

      {/* ======================================================
          RANKINGS
      ======================================================= */}
      <section>

        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-heading font-bold text-base sm:text-lg">
              Rankings
            </h2>

            <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
              Top {leaderboard.length} performers
            </p>
          </div>

          {leaderboard.length > 0 && (
            <span className="text-xs font-semibold text-gray-400">
              Top 50
            </span>
          )}
        </div>

        {leaderboard.length === 0 ? (
          <EmptyLeaderboard />
        ) : (
          <>
            {/* ==================================================
                MOBILE RANKING CARDS
            =================================================== */}
            <div className="md:hidden space-y-2.5">
              {leaderboard.map((entry, idx) => (
                <MobileRankCard
                  key={entry.userId}
                  entry={entry}
                  rank={idx + 1}
                  isMe={entry.userId === user.id}
                  medals={medals}
                />
              ))}
            </div>

            {/* ==================================================
                DESKTOP TABLE
            =================================================== */}
            <div className="hidden md:block bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">

              {/* Table Header */}
              <div className="grid grid-cols-[70px_1fr_100px_100px_100px] items-center gap-4 px-5 py-3 bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 text-[10px] uppercase tracking-wider font-bold text-gray-500">
                <span className="text-center">
                  Rank
                </span>

                <span>
                  Student
                </span>

                <span className="text-center">
                  Tests
                </span>

                <span className="text-center">
                  Best
                </span>

                <span className="text-center">
                  Average
                </span>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {leaderboard.map((entry, idx) => (
                  <DesktopRankRow
                    key={entry.userId}
                    entry={entry}
                    rank={idx + 1}
                    isMe={entry.userId === user.id}
                    medals={medals}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ============================================================
   MOBILE RANK CARD
============================================================ */

function MobileRankCard({
  entry,
  rank,
  isMe,
  medals,
}) {
  return (
    <div
      className={`
        bg-white dark:bg-slate-900
        border
        rounded-2xl
        p-3
        transition-all
        ${
          isMe
            ? "border-primary/40 bg-primary/5 dark:bg-primary/10 ring-1 ring-primary/20"
            : "border-gray-200 dark:border-slate-800"
        }
      `}
    >
      <div className="flex items-center gap-3">

        {/* Rank */}
        <div className="w-8 text-center shrink-0">
          {rank <= 3 ? (
            <span className="text-xl">
              {medals[rank - 1]}
            </span>
          ) : (
            <span className="text-xs font-extrabold text-gray-400">
              #{rank}
            </span>
          )}
        </div>

        {/* Avatar */}
        <Avatar
          user={entry.user}
          size="h-10 w-10"
        />

        {/* Name */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <p className="font-bold text-sm truncate">
              {entry.user.name}
            </p>

            {isMe && (
              <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-bold shrink-0">
                YOU
              </span>
            )}
          </div>

          <p className="text-[10px] text-gray-500 mt-0.5">
            {entry.count} test{entry.count !== 1 ? "s" : ""} attempted
          </p>
        </div>

        {/* Average */}
        <div className="text-right shrink-0">
          <div className="text-base font-extrabold text-primary">
            {entry.avgPercent}%
          </div>

          <div className="text-[9px] text-gray-400 uppercase font-semibold">
            Avg
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="ml-[76px] mt-2.5 flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full"
            style={{
              width: `${Math.min(entry.avgPercent, 100)}%`,
            }}
          />
        </div>

        <span className="text-[9px] font-semibold text-gray-400 w-12 text-right">
          Best {entry.bestPercent}%
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   DESKTOP RANK ROW
============================================================ */

function DesktopRankRow({
  entry,
  rank,
  isMe,
  medals,
}) {
  return (
    <div
      className={`
        grid
        grid-cols-[70px_1fr_100px_100px_100px]
        items-center
        gap-4
        px-5
        py-4
        transition-colors
        ${
          isMe
            ? "bg-primary/5 dark:bg-primary/10"
            : "hover:bg-gray-50 dark:hover:bg-slate-800/50"
        }
      `}
    >
      {/* Rank */}
      <div className="text-center">
        {rank <= 3 ? (
          <span className="text-xl">
            {medals[rank - 1]}
          </span>
        ) : (
          <span className="text-sm font-bold text-gray-500">
            #{rank}
          </span>
        )}
      </div>

      {/* Student */}
      <div className="flex items-center gap-3 min-w-0">
        <Avatar
          user={entry.user}
          size="h-10 w-10"
        />

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm truncate">
              {entry.user.name}
            </p>

            {isMe && (
              <span className="text-[10px] text-primary font-bold">
                YOU
              </span>
            )}
          </div>

          <p className="text-xs text-gray-500 mt-0.5">
            {entry.count} test
            {entry.count !== 1 ? "s" : ""} attempted
          </p>
        </div>
      </div>

      {/* Tests */}
      <div className="text-center">
        <div className="font-bold text-sm">
          {entry.count}
        </div>

        <div className="text-[10px] text-gray-500">
          Tests
        </div>
      </div>

      {/* Best */}
      <div className="text-center">
        <div className="font-bold text-green-600">
          {entry.bestPercent}%
        </div>

        <div className="text-[10px] text-gray-500">
          Best
        </div>
      </div>

      {/* Average */}
      <div className="text-center">
        <div className="font-extrabold text-primary">
          {entry.avgPercent}%
        </div>

        <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1 mx-auto w-16">
          <div
            className="h-full bg-primary rounded-full"
            style={{
              width: `${Math.min(entry.avgPercent, 100)}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TOP 3 CARD
============================================================ */

function TopThreeCard({
  entry,
  rank,
  medal,
  isMe,
  featured = false,
}) {
  return (
    <div
      className={`
        bg-white dark:bg-slate-900
        border
        rounded-2xl
        text-center
        transition-all
        ${
          featured
            ? "p-4 sm:p-5 border-yellow-300 dark:border-yellow-700 shadow-lg shadow-yellow-100/50 dark:shadow-yellow-900/20"
            : "p-3 sm:p-4 border-gray-200 dark:border-slate-800"
        }
        ${isMe ? "ring-2 ring-primary" : ""}
      `}
    >
      <div className="text-2xl sm:text-3xl mb-2">
        {medal}
      </div>

      <Avatar
        user={entry.user}
        size={
          featured
            ? "h-12 w-12 sm:h-14 sm:w-14"
            : "h-10 w-10 sm:h-12 sm:w-12"
        }
        className="mx-auto mb-2"
      />

      <div className="text-[10px] sm:text-sm font-bold truncate">
        {entry.user.name}
      </div>

      {isMe && (
        <div className="text-[8px] text-primary font-bold mt-0.5">
          YOU
        </div>
      )}

      <div
        className={`
          font-extrabold
          text-primary
          mt-1
          ${featured ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"}
        `}
      >
        {entry.avgPercent}%
      </div>

      <div className="text-[9px] sm:text-xs text-gray-500">
        {entry.count} tests
      </div>
    </div>
  );
}

/* ============================================================
   AVATAR
============================================================ */

function Avatar({
  user,
  size = "h-10 w-10",
  className = "",
}) {
  if (user.image) {
    return (
      <img
        src={user.image}
        alt={user.name}
        className={`${size} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`
        ${size}
        rounded-full
        bg-primary/10
        text-primary
        font-extrabold
        flex
        items-center
        justify-center
        shrink-0
        ${className}
      `}
    >
      {user.name?.charAt(0)?.toUpperCase() || "U"}
    </div>
  );
}

/* ============================================================
   RANK STAT
============================================================ */

function RankStat({
  label,
  value,
}) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl px-2 py-2 text-center">
      <div className="text-sm font-extrabold">
        {value}
      </div>

      <div className="text-[9px] text-blue-100 uppercase tracking-wide">
        {label}
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY LEADERBOARD
============================================================ */

function EmptyLeaderboard() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center">

      <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-yellow-50 dark:bg-yellow-950/20 flex items-center justify-center text-3xl">
        🏆
      </div>

      <h3 className="font-heading text-lg font-bold mb-2">
        No rankings yet
      </h3>

      <p className="text-sm text-gray-500">
        Be the first student to complete a test!
      </p>
    </div>
  );
}