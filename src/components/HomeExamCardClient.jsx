"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CloudinaryImage from "./CloudinaryImage";

export default function HomeExamCardClient({ exam }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSelect = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetExamId: exam.id }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to select exam");

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSelect}
      disabled={loading}
      className="group flex flex-col items-center p-6 rounded-2xl border border-border dark:border-border-dark hover:border-primary/30 hover:shadow-lg transition-all duration-300 bg-surface dark:bg-surface-dark cursor-pointer disabled:opacity-70 w-full text-left"
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg mb-3">
        <CloudinaryImage
          src={exam.icon}
          alt={exam.name}
          width={44}
          height={44}
          type="exam"
          className="rounded-md"
        />
      </div>
      <div className="font-bold text-sm text-center">{exam.name}</div>
      <div className="text-xs text-muted dark:text-muted-dark mt-1 text-center">
        {loading ? "Selecting..." : "Popular"}
      </div>
    </button>
  );
}
