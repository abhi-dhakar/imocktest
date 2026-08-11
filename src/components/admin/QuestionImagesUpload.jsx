"use client";

import { useState, useRef } from "react";

export default function QuestionImagesUpload({ images = [], onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleUpload = async (files) => {
    if (!files || files.length === 0) return;

    setError("");
    setUploading(true);

    const newImages = [...images];

    for (const file of files) {
      // Validate type
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/svg+xml",
      ];
      if (!validTypes.includes(file.type)) {
        setError(
          `"${file.name}" is not a valid image. Use JPG, PNG, WebP or SVG.`,
        );
        continue;
      }

      // Validate size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError(`"${file.name}" is too large. Max 10MB.`);
        continue;
      }

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "questions");

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }

        newImages.push(data.url);
      } catch (err) {
        setError(err.message);
      }
    }

    onChange(newImages);
    setUploading(false);

    // Reset input
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFileChange = (e) => {
    handleUpload(Array.from(e.target.files));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(Array.from(e.dataTransfer.files));
  };

  const handleRemove = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);
  };

  const handleReorder = (fromIndex, toIndex) => {
    const newImages = [...images];
    const [moved] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, moved);
    onChange(newImages);
  };

  return (
    <div>
      <label className="block text-sm font-semibold mb-2">
        Question Images{" "}
        <span className="text-gray-400 font-normal">(optional)</span>
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Upload diagrams, graphs, figures, or any reference images for this
        question. Max 10MB each. Supports JPG, PNG, WebP, SVG.
      </p>

      {/* Uploaded Images */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-3">
          {images.map((img, i) => (
            <div
              key={i}
              className="relative group bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden"
            >
              {/* Image Preview */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`Question image ${i + 1}`}
                className="h-24 w-24 object-contain p-1"
              />

              {/* Overlay Controls */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                {/* Move Left */}
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => handleReorder(i, i - 1)}
                    className="h-7 w-7 rounded-full bg-white/90 text-gray-700 flex items-center justify-center text-xs cursor-pointer hover:bg-white"
                    title="Move left"
                  >
                    ←
                  </button>
                )}

                {/* Delete */}
                <button
                  type="button"
                  onClick={() => handleRemove(i)}
                  className="h-7 w-7 rounded-full bg-red-500 text-white flex items-center justify-center text-xs cursor-pointer hover:bg-red-600"
                  title="Remove"
                >
                  ✕
                </button>

                {/* Move Right */}
                {i < images.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleReorder(i, i + 1)}
                    className="h-7 w-7 rounded-full bg-white/90 text-gray-700 flex items-center justify-center text-xs cursor-pointer hover:bg-white"
                    title="Move right"
                  >
                    →
                  </button>
                )}
              </div>

              {/* Image Number */}
              <div className="absolute top-1 left-1 h-5 w-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                {i + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-gray-300 dark:border-slate-600 hover:border-primary hover:bg-gray-50 dark:hover:bg-slate-800"
        } ${uploading ? "opacity-50 pointer-events-none" : ""}`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span className="text-sm text-gray-500">Uploading...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
              <svg
                className="h-5 w-5 text-gray-500"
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
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                {dragOver
                  ? "Drop images here"
                  : "Click to upload or drag & drop"}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PNG, JPG, WebP, SVG • Max 10MB •{" "}
                {images.length > 0
                  ? `${images.length} uploaded`
                  : "Multiple files allowed"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* URL Input (manual) */}
      <AddImageByUrl
        onAdd={(url) => {
          if (url && !images.includes(url)) {
            onChange([...images, url]);
          }
        }}
      />

      {/* Error */}
      {error && (
        <p className="mt-2 text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Hidden Input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

// ─── Add Image by URL ──────────────────────────────────────
function AddImageByUrl({ onAdd }) {
  const [showUrl, setShowUrl] = useState(false);
  const [url, setUrl] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    if (url.trim()) {
      onAdd(url.trim());
      setUrl("");
      setShowUrl(false);
    }
  };

  if (!showUrl) {
    return (
      <button
        type="button"
        onClick={() => setShowUrl(true)}
        className="mt-2 text-xs text-gray-500 hover:text-primary font-semibold cursor-pointer"
      >
        + Add image by URL
      </button>
    );
  }

  return (
    <form onSubmit={handleAdd} className="mt-2 flex gap-2">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com/image.png"
        className="flex-1 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary dark:bg-slate-800"
        autoFocus
      />
      <button
        type="submit"
        className="bg-primary text-white text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
      >
        Add
      </button>
      <button
        type="button"
        onClick={() => {
          setShowUrl(false);
          setUrl("");
        }}
        className="text-xs text-gray-400 hover:text-gray-600 px-2 cursor-pointer"
      >
        ✕
      </button>
    </form>
  );
}
