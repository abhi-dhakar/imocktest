// src/lib/rank-calculator.js
// Calculates rank and percentile for a test attempt vs all other users' attempts

import { db } from "@/lib/db";

/**
 * Calculate rank and percentile for the current attempt.
 * Rank = position when all submitted attempts are ordered by score DESC
 * Percentile = % of attempts this attempt beat (0-100)
 *
 * @param {string} attemptId
 * @param {string} testId
 * @returns {Promise<{rank: number, percentile: number, totalAttempts: number}>}
 */
export async function calculateRankAndPercentile(attemptId, testId) {
  // Get all submitted attempts for this test (best attempt per user)
  const allAttempts = await db.testAttempt.findMany({
    where: {
      testId,
      status: { in: ["SUBMITTED", "TIMED_OUT"] },
      score: { not: null },
    },
    select: {
      id: true,
      userId: true,
      score: true,
      totalTimeTaken: true,
      submittedAt: true,
    },
    orderBy: [
      { score: "desc" },
      { totalTimeTaken: "asc" }, // Tiebreaker: faster wins
    ],
  });

  // Get best score per user (deduplicate)
  const bestPerUser = new Map();
  for (const att of allAttempts) {
    const existing = bestPerUser.get(att.userId);
    if (
      !existing ||
      att.score > existing.score ||
      (att.score === existing.score && att.totalTimeTaken < existing.totalTimeTaken)
    ) {
      bestPerUser.set(att.userId, att);
    }
  }

  const uniqueAttempts = Array.from(bestPerUser.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (a.totalTimeTaken || 0) - (b.totalTimeTaken || 0);
  });

  const totalAttempts = uniqueAttempts.length;
  const currentAttempt = allAttempts.find((a) => a.id === attemptId);
  if (!currentAttempt) {
    return { rank: null, percentile: null, totalAttempts };
  }

  // Find current user's best attempt position
  const userBest = bestPerUser.get(currentAttempt.userId);
  const rank = uniqueAttempts.findIndex((a) => a.id === userBest.id) + 1;

  // Percentile: % of users beaten (higher = better)
  const percentile =
    totalAttempts > 1
      ? Math.round(((totalAttempts - rank) / (totalAttempts - 1)) * 10000) / 100
      : 100;

  return {
    rank,
    percentile,
    totalAttempts,
  };
}

/**
 * Get score distribution for histogram visualization.
 * Returns buckets: [{ range: "0-10%", count: 5 }, ...]
 */
export async function getScoreDistribution(testId, totalMarks) {
  const attempts = await db.testAttempt.findMany({
    where: {
      testId,
      status: { in: ["SUBMITTED", "TIMED_OUT"] },
      score: { not: null },
    },
    select: { score: true, userId: true },
  });

  // Deduplicate by user (best score)
  const bestPerUser = new Map();
  for (const att of attempts) {
    const existing = bestPerUser.get(att.userId);
    if (!existing || att.score > existing.score) {
      bestPerUser.set(att.userId, att);
    }
  }

  const buckets = [
    { range: "0-20%", min: 0, max: 20, count: 0 },
    { range: "20-40%", min: 20, max: 40, count: 0 },
    { range: "40-60%", min: 40, max: 60, count: 0 },
    { range: "60-80%", min: 60, max: 80, count: 0 },
    { range: "80-100%", min: 80, max: 101, count: 0 },
  ];

  for (const att of bestPerUser.values()) {
    const pct = (att.score / totalMarks) * 100;
    const bucket = buckets.find((b) => pct >= b.min && pct < b.max);
    if (bucket) bucket.count++;
  }

  return buckets;
}

/**
 * Get topper scores for comparison.
 */
export async function getTopperStats(testId, totalMarks) {
  const attempts = await db.testAttempt.findMany({
    where: {
      testId,
      status: { in: ["SUBMITTED", "TIMED_OUT"] },
      score: { not: null },
    },
    select: { score: true, totalTimeTaken: true, userId: true },
    orderBy: [{ score: "desc" }, { totalTimeTaken: "asc" }],
  });

  // Dedupe by user
  const bestPerUser = new Map();
  for (const att of attempts) {
    if (!bestPerUser.has(att.userId)) {
      bestPerUser.set(att.userId, att);
    }
  }

  const unique = Array.from(bestPerUser.values());
  if (!unique.length) return null;

  const topScore = unique[0].score;
  const avgScore =
    unique.reduce((sum, a) => sum + a.score, 0) / unique.length;
  const avgTime =
    unique.reduce((sum, a) => sum + (a.totalTimeTaken || 0), 0) /
    unique.length;

  return {
    topScore,
    topPercent: (topScore / totalMarks) * 100,
    avgScore: Math.round(avgScore * 100) / 100,
    avgPercent: (avgScore / totalMarks) * 100,
    avgTimeTaken: Math.round(avgTime),
    totalUsers: unique.length,
  };
}