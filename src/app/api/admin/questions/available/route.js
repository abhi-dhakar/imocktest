import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

const ALLOWED_PER_PAGE = [10, 20, 50, 100];
const DEFAULT_PER_PAGE = 20;
const MAX_PER_PAGE = 100;

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);

    const examId = searchParams.get("examId");
    const subjectId = searchParams.get("subjectId");
    const chapterId = searchParams.get("chapterId");
    const topicId = searchParams.get("topicId");
    const search = searchParams.get("search");

    // ── Pagination ────────────────────────────────
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

    const rawPerPage = parseInt(
      searchParams.get("perPage") || `${DEFAULT_PER_PAGE}`,
      10,
    );
    const perPage = ALLOWED_PER_PAGE.includes(rawPerPage)
      ? rawPerPage
      : Math.min(rawPerPage || DEFAULT_PER_PAGE, MAX_PER_PAGE);

    const skip = (page - 1) * perPage;

    // ── Scope-aware filter ───────────────────────
    // Priority: topic > chapter > subject > exam
    // Most specific wins
    const where = {
      isActive: true,
      ...(topicId
        ? { topicId }
        : chapterId
          ? { topic: { chapterId } }
          : subjectId
            ? { topic: { chapter: { subjectId } } }
            : examId
              ? { topic: { chapter: { subject: { examId } } } }
              : {}),
      ...(search && {
        OR: [
          { text: { contains: search, mode: "insensitive" } },
          { tags: { has: search } },
        ],
      }),
    };

    // ── Parallel queries ──────────────────────────
    const [questions, total] = await Promise.all([
      db.question.findMany({
        where,
        skip,
        take: perPage,
        orderBy: { createdAt: "desc" },
        include: {
          topic: {
            include: {
              chapter: { include: { subject: true } },
            },
          },
        },
      }),
      db.question.count({ where }),
    ]);

    return NextResponse.json({
      questions,
      total,
      page,
      perPage,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
    });
  } catch (error) {
    console.error("Available questions error:", error);
    return NextResponse.json(
      {
        error: error.message || "Failed",
        questions: [],
        total: 0,
        page: 1,
        perPage: DEFAULT_PER_PAGE,
        totalPages: 1,
      },
      { status: 500 },
    );
  }
}
