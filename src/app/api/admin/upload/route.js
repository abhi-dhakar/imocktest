import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import cloudinary from "@/lib/cloudinary";

export async function POST(request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder") || "general";
    // folder examples: icons/exams, icons/subjects, icons/chapters, icons/topics, questions

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Use JPG, PNG, WebP or SVG" },
        { status: 400 },
      );
    }

    // Validate size (max 5MB for icons, 10MB for question images)
    const maxSize = folder.startsWith("icons")
      ? 5 * 1024 * 1024
      : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          error: `File too large. Max ${folder.startsWith("icons") ? "5MB" : "10MB"}`,
        },
        { status: 400 },
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: `imocktest/${folder}`,
            resource_type: "image",
            // Auto-optimize
            quality: "auto",
            fetch_format: "auto",
            // For icons: square crop
            ...(folder.startsWith("icons") && {
              transformation: [
                {
                  width: 200,
                  height: 200,
                  crop: "pad",
                  background: "transparent",
                },
              ],
            }),
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(buffer);
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 },
    );
  }
}
