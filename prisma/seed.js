import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

import { exams } from "./seed/exams.js";
import { curriculum } from "./seed/curriculum.js";
import { slugify, chunk } from "./seed/utils.js";

// ✅ Use a pool instead of a single connection
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5, // max 5 connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl:
    process.env.DATABASE_URL?.includes("sslmode=") ||
    process.env.DATABASE_URL?.includes("neon.tech")
      ? { rejectUnauthorized: false }
      : false,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const stats = { exams: 0, subjects: 0, chapters: 0, topics: 0, skipped: [] };

// ✅ Retry wrapper for flaky connections
async function withRetry(fn, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      const isLast = i === retries - 1;
      if (isLast) throw err;
      console.warn(`   ⚠️  Retrying (${i + 1}/${retries})...`);
      await new Promise((r) => setTimeout(r, delay * (i + 1)));
    }
  }
}

/* ---------------- EXAMS ---------------- */
async function seedExams() {
  console.log("🌱 Seeding exams...");

  for (const exam of exams) {
    await withRetry(() =>
      prisma.exam.upsert({
        where: { slug: exam.slug },
        update: exam,
        create: exam,
      }),
    );
    stats.exams++;
  }

  console.log(`   ✅ ${stats.exams} exams`);
}

/* ---------------- TOPICS ---------------- */
async function seedTopics(chapterId, topics) {
  const list = topics?.length ? topics : ["General"];

  const rows = list.map((name) => ({
    name,
    slug: slugify(name),
    chapterId,
  }));

  const unique = [...new Map(rows.map((r) => [r.slug, r])).values()];

  for (const batch of chunk(unique, 100)) {
    // ✅ reduced batch size from 500 → 100
    await withRetry(() =>
      prisma.topic.createMany({
        data: batch,
        skipDuplicates: true,
      }),
    );
    stats.topics += batch.length;
  }
}

/* ---------------- CHAPTERS ---------------- */
async function seedChapters(subjectId, chapters) {
  for (const chapter of chapters) {
    const slug = slugify(chapter.name);

    const row = await withRetry(() =>
      prisma.chapter.upsert({
        where: { subjectId_slug: { subjectId, slug } },
        update: { name: chapter.name },
        create: { name: chapter.name, slug, subjectId },
        select: { id: true },
      }),
    );
    stats.chapters++;

    await seedTopics(row.id, chapter.topics);

    // ✅ small pause between chapters to avoid overwhelming the connection
    await new Promise((r) => setTimeout(r, 50));
  }
}

/* ---------------- SUBJECTS ---------------- */
async function seedCurriculum() {
  console.log("🌱 Seeding subjects, chapters & topics...");

  const examRows = await prisma.exam.findMany({
    select: { id: true, slug: true },
  });
  const examMap = new Map(examRows.map((e) => [e.slug, e.id]));

  for (const [examSlug, subjects] of Object.entries(curriculum)) {
    const examId = examMap.get(examSlug);

    if (!examId) {
      stats.skipped.push(examSlug);
      continue;
    }

    for (const subject of subjects) {
      const slug = slugify(subject.name);

      const row = await withRetry(() =>
        prisma.subject.upsert({
          where: { examId_slug: { examId, slug } },
          update: { name: subject.name },
          create: { name: subject.name, slug, examId },
          select: { id: true },
        }),
      );
      stats.subjects++;

      await seedChapters(row.id, subject.chapters ?? []);
    }

    process.stdout.write(`   ✔ ${examSlug}\n`);

    // ✅ pause between exams
    await new Promise((r) => setTimeout(r, 100));
  }
}

/* ---------------- MAIN ---------------- */
async function main() {
  const started = Date.now();

  // ✅ verify connection before starting
  await pool.query("SELECT 1");
  console.log("✅ Database connected\n");

  await seedExams();
  await seedCurriculum();

  console.log("\n📊 Summary");
  console.table({
    Exams: stats.exams,
    Subjects: stats.subjects,
    Chapters: stats.chapters,
    "Topics (new)": stats.topics,
  });

  if (stats.skipped.length) {
    console.warn(`⚠️  No matching exam for slugs: ${stats.skipped.join(", ")}`);
  }

  console.log(`\n✅ Done in ${((Date.now() - started) / 1000).toFixed(2)}s`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end(); // ✅ always close the pool
  });
