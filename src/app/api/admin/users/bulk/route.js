import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function POST(request) {
  try {
    const admin = await requireAdmin();
    const { userIds, action, value } = await request.json();

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ error: "User IDs required" }, { status: 400 });
    }

    // Prevent bulk operations including self
    const filteredIds = userIds.filter((id) => id !== admin.id);

    if (action === "delete") {
      await db.user.deleteMany({
        where: {
          id: { in: filteredIds },
          role:
            admin.role === "SUPER_ADMIN" ? undefined : { not: "SUPER_ADMIN" },
        },
      });
    } else if (action === "isPremium" || action === "isBanned") {
      await db.user.updateMany({
        where: {
          id: { in: filteredIds },
          role:
            admin.role === "SUPER_ADMIN" ? undefined : { not: "SUPER_ADMIN" },
        },
        data: { [action]: value },
      });

      // Revoke sessions if banning
      if (action === "isBanned" && value === true) {
        await db.session.deleteMany({
          where: { userId: { in: filteredIds } },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
