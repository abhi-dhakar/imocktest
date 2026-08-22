// src/app/api/questions/benchmark/route.js
// GET: Fetch cached peer benchmarks for given question IDs
// Used at test start to preload all benchmarks

import { NextResponse } from "next/server";
import { getBenchmarks } from "@/lib/benchmark";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids");

    if (!idsParam) {
      return NextResponse.json(
        { error: "Missing 'ids' parameter" },
        { status: 400 }
      );
    }

    const questionIds = idsParam.split(",").filter(Boolean);

    if (questionIds.length === 0) {
      return NextResponse.json({ benchmarks: {} });
    }

    // Limit to 200 questions per request
    if (questionIds.length > 200) {
      return NextResponse.json(
        { error: "Maximum 200 question IDs per request" },
        { status: 400 }
      );
    }

    const benchmarks = await getBenchmarks(questionIds);

    return NextResponse.json({ benchmarks });
  } catch (error) {
    console.error("Benchmark fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch benchmarks" },
      { status: 500 }
    );
  }
}