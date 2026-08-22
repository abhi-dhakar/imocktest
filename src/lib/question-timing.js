// src/lib/question-timing.js
// Server-side utilities for question timing validation and processing

import { db } from "@/lib/db";

/**
 * Validates and normalizes timing data sent from the client.
 *
 * @param {Array} timingData - Array of per-question timing objects from client
 * @param {string} attemptId
 * @returns {Array} Validated timing records
 */
export function validateTimingData(timingData, attemptId) {
  if (!Array.isArray(timingData)) return [];

  const MAX_REASONABLE_TIME_MS = 4 * 60 * 60 * 1000; // 4 hours per question max
  const MIN_VALID_TIME_MS = 0;

  return timingData
    .filter((q) => q && q.questionId)
    .map((q) => ({
      attemptId,
      questionId: q.questionId,
      questionOrder: Math.max(0, parseInt(q.questionOrder) || 0),
      totalTimeSpent: Math.max(
        MIN_VALID_TIME_MS,
        Math.min(parseInt(q.totalTimeSpent) || 0, MAX_REASONABLE_TIME_MS)
      ),
      visitCount: Math.max(0, parseInt(q.visitCount) || 0),
      answerChanges: Math.max(0, parseInt(q.answerChanges) || 0),
      selectedOption: q.selectedOption ?? null,
      markedForReview: Boolean(q.markedForReview),
      status: validateStatus(q.status),
    }));
}

function validateStatus(status) {
  const valid = ["UNATTEMPTED", "ATTEMPTED", "MARKED", "MARKED_ANSWERED"];
  return valid.includes(status) ? status : "UNATTEMPTED";
}

/**
 * Upserts question timing data into QuestionAttempt records.
 *
 * @param {string} attemptId
 * @param {Array} timingData - Validated timing records
 */
export async function upsertQuestionAttempts(attemptId, timingData) {
  if (!timingData || !timingData.length) return;

  const now = new Date();

  const operations = timingData.map((q) =>
    db.questionAttempt.upsert({
      where: {
        attemptId_questionId: {
          attemptId,
          questionId: q.questionId,
        },
      },
      update: {
        totalTimeSpent: q.totalTimeSpent,
        visitCount: q.visitCount,
        answerChanges: q.answerChanges,
        selectedOption: q.selectedOption,
        markedForReview: q.markedForReview,
        status: q.status,
        lastVisitedAt: q.visitCount > 0 ? now : undefined,
        markedAt: q.markedForReview ? now : undefined,
      },
      create: {
        attemptId,
        questionId: q.questionId,
        questionOrder: q.questionOrder,
        totalTimeSpent: q.totalTimeSpent,
        visitCount: q.visitCount,
        answerChanges: q.answerChanges,
        selectedOption: q.selectedOption,
        markedForReview: q.markedForReview,
        status: q.status,
        firstVisitedAt: q.visitCount > 0 ? now : null,
        lastVisitedAt: q.visitCount > 0 ? now : null,
        markedAt: q.markedForReview ? now : null,
      },
    })
  );

  const CHUNK_SIZE = 50;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    await db.$transaction(operations.slice(i, i + CHUNK_SIZE));
  }
}

/**
 * Restores question timing state for a resumed attempt.
 */
export async function getRestoredTimingState(attemptId) {
  if (!attemptId) return {};

  const questionAttempts = await db.questionAttempt.findMany({
    where: { attemptId },
    select: {
      questionId: true,
      questionOrder: true,
      totalTimeSpent: true,
      visitCount: true,
      answerChanges: true,
      selectedOption: true,
      markedForReview: true,
      status: true,
    },
  });

  const stateMap = {};
  for (const qa of questionAttempts) {
    stateMap[qa.questionId] = {
      totalTimeSpent: qa.totalTimeSpent,
      visitCount: qa.visitCount,
      answerChanges: qa.answerChanges,
      selectedOption: qa.selectedOption,
      markedForReview: qa.markedForReview,
      status: qa.status,
    };
  }

  return stateMap;
}