import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import cloudinary from "@/lib/cloudinary";

export async function POST(request) {
  try {
    await requireAdmin();

    const { publicId } = await request.json();

    if (!publicId) {
      return NextResponse.json(
        { error: "No publicId provided" },
        { status: 400 },
      );
    }

    await cloudinary.uploader.destroy(publicId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
