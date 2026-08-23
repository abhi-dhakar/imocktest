// src/lib/benchmark.js
// Peer benchmark calculation engine using PostgreSQL percentile functions

import { db } from "@/lib/db";

// Minimum valid attempts before showing benchmark to students
const DEFAULT_MIN_ATTEMPTS = 30;

// Timing bounds to exclude outliers (milliseconds)
const MIN_VALID_TIME_MS = 3000; // < 3s is likely accidental
const MAX_VALID_TIME_MS = 600000; // > 10min per question is likely idle

/**
 * Recalculates QuestionStatistics for a list of question IDs.
 * Called asynchronously after test submission.
 *
 * Uses PostgreSQL's percentile_cont for accurate median calculation.
 *
 * @param {string[]} questionIds
 */
export async function recalculateStatistics(questionIds) {
  if (!questionIds || !questionIds.length) return;

  // Get configurable minimum from settings, fallback to default
  let minAttempts = DEFAULT_MIN_ATTEMPTS;
  try {
    const setting = await db.setting.findUnique({
      where: { key: "benchmark_min_attempts" },
    });
    if (setting?.value) {
      minAttempts = parseInt(setting.value) || DEFAULT_MIN_ATTEMPTS;
    }
  } catch {
    // Use default if settings table doesn't have the key yet
  }

  // Process in batches of 100
  const BATCH_SIZE = 100;
  for (let i = 0; i < questionIds.length; i += BATCH_SIZE) {
    const batch = questionIds.slice(i, i + BATCH_SIZE);

    // Raw SQL for efficient percentile calculation
    const stats = await db.$queryRaw`
      SELECT
        "questionId",
        COUNT(*)::int as "attemptCount",
        COUNT(*) FILTER (WHERE "isCorrect" = true)::int as "correctCount",
        COUNT(*) FILTER (WHERE "isCorrect" = false)::int as "incorrectCount",
        COUNT(*) FILTER (WHERE "status" = 'UNATTEMPTED')::int as "skippedCount",
        AVG("totalTimeSpent")::float as "averageTime",
        percentile_cont(0.5) WITHIN GROUP (ORDER BY "totalTimeSpent")::float as "medianTime",
        percentile_cont(0.25) WITHIN GROUP (ORDER BY "totalTimeSpent")::float as "p25Time",
        percentile_cont(0.75) WITHIN GROUP (ORDER BY "totalTimeSpent")::float as "p75Time",
        (COUNT(*) FILTER (WHERE "isCorrect" = true)::float /
          NULLIF(COUNT(*) FILTER (WHERE "isCorrect" IS NOT NULL), 0))::float as "correctAnswerRate"
      FROM "question_attempts"
      WHERE "questionId" = ANY(${batch})
        AND "totalTimeSpent" >= ${MIN_VALID_TIME_MS}
        AND "totalTimeSpent" <= ${MAX_VALID_TIME_MS}
        AND "status" != 'UNATTEMPTED'
        AND "isCorrect" IS NOT NULL
      GROUP BY "questionId"
      HAVING COUNT(*) >= ${minAttempts}
    `;

    // Upsert statistics
    const upsertOps = stats.map((s) =>
      db.questionStatistics.upsert({
        where: { questionId: s.questionId },
        update: {
          attemptCount: s.attemptCount,
          correctCount: s.correctCount,
          incorrectCount: s.incorrectCount,
          skippedCount: s.skippedCount,
          averageTime: s.averageTime,
          medianTime: s.medianTime,
          p25Time: s.p25Time,
          p75Time: s.p75Time,
          correctAnswerRate: s.correctAnswerRate,
          lastCalculatedAt: new Date(),
        },
        create: {
          questionId: s.questionId,
          attemptCount: s.attemptCount,
          correctCount: s.correctCount,
          incorrectCount: s.incorrectCount,
          skippedCount: s.skippedCount,
          averageTime: s.averageTime,
          medianTime: s.medianTime,
          p25Time: s.p25Time,
          p75Time: s.p75Time,
          correctAnswerRate: s.correctAnswerRate,
        },
      })
    );

    if (upsertOps.length) {
      await db.$transaction(upsertOps);
    }
  }
}

/**
 * Fetches cached benchmarks for a list of question IDs.
 * Returns only questions with sufficient data (>= minAttempts).
 *
 * @param {string[]} questionIds
 * @returns {Object} Map of questionId → benchmark data
 */
export async function getBenchmarks(questionIds) {
  if (!questionIds || !questionIds.length) return {};

  const stats = await db.questionStatistics.findMany({
    where: { questionId: { in: questionIds } },
    select: {
      questionId: true,
      medianTime: true,
      averageTime: true,
      attemptCount: true,
      correctAnswerRate: true,
    },
  });

  const benchmarkMap = {};
  for (const s of stats) {
    benchmarkMap[s.questionId] = {
      medianTime: s.medianTime != null ? Math.round(s.medianTime) : null,
      averageTime: s.averageTime != null ? Math.round(s.averageTime) : null,
      attemptCount: s.attemptCount,
      correctAnswerRate: s.correctAnswerRate
        ? Math.round(s.correctAnswerRate * 100)
        : null,
    };
  }

  return benchmarkMap;
}

/**
 * Generates post-test time analysis for a completed attempt.
 *
 * @param {string} attemptId
 * @returns {Object} Comprehensive time analysis
 */
export async function generateTimeAnalysis(attemptId) {
  // Fetch all question attempts with question details
  const questionAttempts = await db.questionAttempt.findMany({
    where: { attemptId },
    include: {
      question: {
        select: {
          id: true,
          difficulty: true,
          topic: {
            select: {
              name: true,
              chapter: {
                select: {
                  name: true,
                  subject: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  // Fetch benchmarks for all questions
  const questionIds = questionAttempts.map((qa) => qa.questionId);
  const benchmarks = await getBenchmarks(questionIds);

  const attempted = questionAttempts.filter(
    (qa) => qa.status !== "UNATTEMPTED" && qa.totalTimeSpent > 0
  );

  if (!attempted.length) {
    return { summary: null, details: [] };
  }

  // ── Per-question analysis ──
  const details = attempted.map((qa) => {
    const bench = benchmarks[qa.questionId];
    const timeDiff = bench
      ? qa.totalTimeSpent - bench.medianTime
      : null;

    return {
      questionId: qa.questionId,
      questionOrder: qa.questionOrder,
      totalTimeSpent: qa.totalTimeSpent,
      visitCount: qa.visitCount,
      answerChanges: qa.answerChanges,
      isCorrect: qa.isCorrect,
      markedForReview: qa.markedForReview,
      status: qa.status,
      difficulty: qa.question?.difficulty || "MEDIUM",
      subject: qa.question?.topic?.chapter?.subject?.name || "General",
      chapter: qa.question?.topic?.chapter?.name || "General",
      topic: qa.question?.topic?.name || "General",
      benchmark: bench
        ? {
            medianTime: bench.medianTime,
            averageTime: bench.averageTime,
            timeDifference: timeDiff,
            isSlower: timeDiff > 0,
            isSignificantlySlower: timeDiff > bench.medianTime * 0.5,
            isSignificantlyFaster: timeDiff < -bench.medianTime * 0.3,
          }
        : null,
      // Overthinking detection
      overthinkingSignals: {
        highVisits: qa.visitCount >= 3,
        highTimeChanges: qa.answerChanges >= 2,
        excessiveTime:
          bench && qa.totalTimeSpent > bench.medianTime * 2,
        wrongAfterEffort:
          qa.isCorrect === false &&
          qa.visitCount >= 2 &&
          bench &&
          qa.totalTimeSpent > bench.medianTime * 1.5,
      },
    };
  });

  // ── Summary statistics ──
  const times = attempted.map((qa) => qa.totalTimeSpent);
  const sortedTimes = [...times].sort((a, b) => a - b);
  const medianIdx = Math.floor(sortedTimes.length / 2);

  const summary = {
    totalAttempted: attempted.length,
    totalUnattempted: questionAttempts.length - attempted.length,
    averageTimePerQuestion: Math.round(
      times.reduce((a, b) => a + b, 0) / times.length
    ),
    medianTimePerQuestion: sortedTimes[medianIdx] || 0,
    fastestQuestion: {
      questionOrder:
        attempted.reduce((min, qa) =>
          qa.totalTimeSpent < min.totalTimeSpent ? qa : min
        ).questionOrder,
      time: Math.min(...times),
    },
    slowestQuestion: {
      questionOrder:
        attempted.reduce((max, qa) =>
          qa.totalTimeSpent > max.totalTimeSpent ? qa : max
        ).questionOrder,
      time: Math.max(...times),
    },
    mostVisitedQuestion: {
      questionOrder:
        attempted.reduce((max, qa) =>
          qa.visitCount > max.visitCount ? qa : max
        ).questionOrder,
      visits: Math.max(...attempted.map((qa) => qa.visitCount)),
    },
  };

  // ── Subject-wise breakdown ──
  const subjectGroups = {};
  for (const d of details) {
    if (!subjectGroups[d.subject]) {
      subjectGroups[d.subject] = { times: [], correct: 0, total: 0 };
    }
    subjectGroups[d.subject].times.push(d.totalTimeSpent);
    subjectGroups[d.subject].total++;
    if (d.isCorrect) subjectGroups[d.subject].correct++;
  }

  const subjectBreakdown = Object.entries(subjectGroups).map(
    ([subject, data]) => {
      const avgTime = Math.round(
        data.times.reduce((a, b) => a + b, 0) / data.times.length
      );

      const subjectBenchmarks = details
        .filter((d) => d.subject === subject && d.benchmark)
        .map((d) => d.benchmark.medianTime);

      const typicalTime = subjectBenchmarks.length
        ? Math.round(
            subjectBenchmarks.reduce((a, b) => a + b, 0) /
              subjectBenchmarks.length
          )
        : null;

      return {
        subject,
        yourAverage: avgTime,
        typicalAverage: typicalTime,
        difference: typicalTime ? avgTime - typicalTime : null,
        accuracy: Math.round((data.correct / data.total) * 100),
        questionCount: data.total,
      };
    }
  );

  // ── Time-loss analysis ──
  const timeLossQuestions = details
    .filter(
      (d) =>
        d.isCorrect === false &&
        d.benchmark?.isSignificantlySlower
    )
    .map((d) => ({
      questionOrder: d.questionOrder,
      yourTime: d.totalTimeSpent,
      typicalTime: d.benchmark.medianTime,
      timeLost: d.benchmark.timeDifference,
      result: "Incorrect",
    }));

  // ── Overthinking patterns ──
  const overthinkingQuestions = details
    .filter(
      (d) =>
        d.overthinkingSignals.wrongAfterEffort ||
        (d.overthinkingSignals.highVisits &&
          d.overthinkingSignals.highTimeChanges)
    )
    .map((d) => ({
      questionOrder: d.questionOrder,
      visits: d.visitCount,
      timeSpent: d.totalTimeSpent,
      answerChanges: d.answerChanges,
      result: d.isCorrect ? "Correct" : "Incorrect",
      typicalTime: d.benchmark?.medianTime || null,
    }));

  return {
    summary,
    subjectBreakdown,
    timeLossQuestions,
    overthinkingQuestions,
    details,
  };
}