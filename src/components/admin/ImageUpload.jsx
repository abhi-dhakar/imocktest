"use client";

import { useState, useRef } from "react";
import Image from "next/image";

export default function ImageUpload({
  value,
  onChange,
  folder = "general",
  label = "Upload Image",
  helpText = "",
  maxSizeMB = 5,
  aspectRatio = "square", // "square" | "free" | "16:9"
  className = "",
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleUpload = async (file) => {
    if (!file) return;

    // Validate
    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Invalid file type. Use JPG, PNG, WebP or SVG");
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Max ${maxSizeMB}MB`);
      return;
    }

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      onChange(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  const handleRemove = async () => {
    onChange("");
  };

  const previewClass =
    aspectRatio === "square"
      ? "h-28 w-28"
      : aspectRatio === "16:9"
        ? "h-28 w-48"
        : "h-28 w-40";

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-semibold mb-2">{label}</label>
      )}

      <div className="flex items-start gap-4">
        {/* Preview */}
        {value ? (
          <div className="relative group flex-shrink-0">
            <div
              className={`${previewClass} rounded-xl overflow-hidden border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800`}
            >
              {(() => {
                // next/image requires an absolute URL or a path starting with '/'
                const isValidSrc =
                  typeof value === "string" &&
                  (value.startsWith("/") ||
                    value.startsWith("http://") ||
                    value.startsWith("https://") ||
                    value.startsWith("data:"));

                if (isValidSrc) {
                  return (
                    <Image
                      src={value}
                      alt="Preview"
                      width={200}
                      height={200}
                      className="w-full h-full object-contain"
                    />
                  );
                }

                // Fallback for emoji/placeholders or invalid srcs
                return (
                  <div className="w-full h-full flex items-center justify-center text-3xl">
                    {String(value).slice(0, 2)}
                  </div>
                );
              })()}
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-md"
            >
              ✕
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer whitespace-nowrap"
            >
              Change
            </button>
          </div>
        ) : (
          // Upload Area
          <div
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => inputRef.current?.click()}
            className={`${previewClass} rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
              dragOver
                ? "border-primary bg-primary/5"
                : "border-gray-300 dark:border-slate-600 hover:border-primary hover:bg-gray-50 dark:hover:bg-slate-800"
            } ${uploading ? "opacity-50 pointer-events-none" : ""}`}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <span className="text-xs text-gray-500">Uploading...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 p-3 text-center">
                <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-gray-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                    {dragOver ? "Drop here" : "Click to upload"}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    PNG, JPG, WebP, SVG
                  </p>
                  <p className="text-[10px] text-gray-400">Max {maxSizeMB}MB</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          {helpText && (
            <p className="text-xs text-gray-500 leading-relaxed">{helpText}</p>
          )}
          {value && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 font-semibold mb-1">URL:</p>
              <p className="text-xs text-gray-400 break-all bg-gray-50 dark:bg-slate-800 rounded-lg p-2 font-mono">
                {value}
              </p>
            </div>
          )}
          {!value && !uploading && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-2 text-xs text-primary font-semibold hover:underline cursor-pointer"
            >
              Browse files →
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="mt-2 text-xs text-red-500 font-semibold">{error}</p>
      )}

      {/* Hidden input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
