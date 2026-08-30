import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);

    const filters = {
      ...(searchParams.get("search") && {
        OR: [
          {
            name: { contains: searchParams.get("search"), mode: "insensitive" },
          },
          {
            email: {
              contains: searchParams.get("search"),
              mode: "insensitive",
            },
          },
        ],
      }),
      ...(searchParams.get("role") && { role: searchParams.get("role") }),
      ...(searchParams.get("status") === "premium" && { isPremium: true }),
      ...(searchParams.get("status") === "banned" && { isBanned: true }),
      ...(searchParams.get("status") === "verified" && { emailVerified: true }),
    };

    const users = await db.user.findMany({
      where: filters,
      orderBy: { createdAt: "desc" },
      include: { targetExam: { select: { name: true } } },
    });

    // Build CSV
    const headers = [
      "ID",
      "Roll No",
      "Name",
      "Email",
      "Role",
      "Premium",
      "Banned",
      "Verified",
      "Onboarded",
      "Target Exam",
      "Joined",
    ];

    const rows = users.map((u) => [
      u.id,
      u.rollNo || "",
      `"${u.name.replace(/"/g, '""')}"`,
      u.email,
      u.role,
      u.isPremium ? "Yes" : "No",
      u.isBanned ? "Yes" : "No",
      u.emailVerified ? "Yes" : "No",
      u.hasOnboarded ? "Yes" : "No",
      u.targetExam?.name || "",
      new Date(u.createdAt).toISOString(),
    ]);

    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n",
    );

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="users-${Date.now()}.csv"`,
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("Failed to export", { status: 500 });
  }
}
