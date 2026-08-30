import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, getCurrentUser } from "@/lib/session";

export async function PATCH(request, { params }) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await request.json();

    // Prevent modifying yourself
    if (admin.id === id) {
      // Allow updating own profile but not role or ban
      if (body.role !== undefined || body.isBanned !== undefined) {
        return NextResponse.json(
          { error: "You cannot modify your own role or ban status" },
          { status: 403 },
        );
      }
    }

    // Only SUPER_ADMIN can create other SUPER_ADMINs
    if (body.role === "SUPER_ADMIN" && admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only Super Admins can promote to Super Admin" },
        { status: 403 },
      );
    }

    // Prevent regular admin from modifying super admin
    const targetUser = await db.user.findUnique({
      where: { id },
      select: { role: true },
    });

    if (targetUser?.role === "SUPER_ADMIN" && admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "You cannot modify a Super Admin" },
        { status: 403 },
      );
    }

    const updateData = {};
    const allowed = [
      "isPremium",
      "isBanned",
      "role",
      "hasOnboarded",
      "targetExamId",
      "name",
      "rollNo",
    ];
    allowed.forEach((field) => {
      if (body[field] !== undefined) updateData[field] = body[field];
    });

    const user = await db.user.update({
      where: { id },
      data: updateData,
    });

    // If banning, delete all sessions
    if (body.isBanned === true) {
      await db.session.deleteMany({ where: { userId: id } });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;

    // Prevent self-deletion
    if (admin.id === id) {
      return NextResponse.json(
        { error: "You cannot delete yourself" },
        { status: 403 },
      );
    }

    // Prevent deleting super admin unless you are super admin
    const targetUser = await db.user.findUnique({
      where: { id },
      select: { role: true },
    });

    if (targetUser?.role === "SUPER_ADMIN" && admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only Super Admins can delete Super Admins" },
        { status: 403 },
      );
    }

    await db.user.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
