import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json();

    const {
      text,
      type,
      options,
      correctAnswer,
      explanation,
      difficulty,
      positiveMarks,
      negativeMarks,
      timeEstimate,
      tags,
      topicId,
      images, // ← ADD THIS
    } = body;

    if (!text?.trim() || !type || !topicId) {
      return NextResponse.json(
        { error: "Text, type, and topic are required" },
        { status: 400 },
      );
    }

    const topic = await db.topic.findUnique({ where: { id: topicId } });
    if (!topic) {
      return NextResponse.json({ error: "Invalid topic" }, { status: 400 });
    }

    const question = await db.question.create({
      data: {
        text: text.trim(),
        type,
        options: options || undefined,
        correctAnswer,
        explanation: explanation?.trim() || null,
        difficulty: difficulty || "MEDIUM",
        positiveMarks: positiveMarks ?? 4,
        negativeMarks: negativeMarks ?? 1,
        timeEstimate: timeEstimate ?? 120,
        tags: tags || [],
        topicId,
        images: images || [], // ← FIXED: use uploaded images
      },
    });

    return NextResponse.json({ question });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
