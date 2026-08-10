"use client";

import { useState } from "react";
import Image from "next/image";

const FALLBACK_EMOJIS = {
  exam: "📝",
  subject: "📚",
  chapter: "📖",
  topic: "📄",
  question: "❓",
};

export default function CloudinaryImage({
  src,
  alt = "",
  width = 40,
  height = 40,
  type = "exam",
  className = "",
  fallbackClassName = "",
}) {
  const [hasError, setHasError] = useState(false);

  // Check if it's an emoji
  const isEmoji = (str) => {
    if (!str || typeof str !== "string") return false;
    // Check if string starts with emoji and is short
    const emojiRegex = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u;
    return emojiRegex.test(str) && str.length <= 4;
  };

  // Check if it's a valid URL
  const isValidUrl = (str) => {
    if (!str || typeof str !== "string") return false;
    try {
      // Check if it's a relative path
      if (str.startsWith("/")) return true;
      // Check if it's an absolute URL
      new URL(str);
      return true;
    } catch {
      return false;
    }
  };

  // Empty or error → show fallback emoji
  if (!src || hasError) {
    return (
      <div
        className={`flex items-center justify-center ${fallbackClassName}`}
        style={{ width, height, fontSize: Math.min(width, height) * 0.6 }}
      >
        {FALLBACK_EMOJIS[type] || "📋"}
      </div>
    );
  }

  // Emoji → render as text
  if (isEmoji(src)) {
    return (
      <div
        className={`flex items-center justify-center ${fallbackClassName}`}
        style={{ width, height, fontSize: Math.min(width, height) * 0.6 }}
      >
        {src}
      </div>
    );
  }

  // Not a valid URL → show fallback
  if (!isValidUrl(src)) {
    return (
      <div
        className={`flex items-center justify-center ${fallbackClassName}`}
        style={{ width, height, fontSize: Math.min(width, height) * 0.6 }}
      >
        {FALLBACK_EMOJIS[type] || "📋"}
      </div>
    );
  }

  // Valid URL → render image
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={`object-contain ${className}`}
      onError={() => setHasError(true)}
      unoptimized={!src.includes("cloudinary.com")} // Only optimize Cloudinary images
    />
  );
}
