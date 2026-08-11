"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CloudinaryImage from "../CloudinaryImage";

const categoryOrder = [
  "Engineering",
  "Medical",
  "Management",
  "Government",
  "Defence",
  "Law",
  "Railways",
  "Others",
];

const categoryColors = {
  Engineering: "from-blue-500 to-blue-700",
  Medical: "from-green-500 to-green-700",
  Management: "from-purple-500 to-purple-700",
  Government: "from-red-500 to-red-700",
  Defence: "from-orange-500 to-orange-700",
  Law: "from-yellow-500 to-yellow-700",
  Railways: "from-teal-500 to-teal-700",
  Others: "from-gray-500 to-gray-700",
};

export default function OnboardingClient({ examCategories }) {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = category, 2 = exam
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categories = categoryOrder.filter((cat) => examCategories[cat]);

  const handleContinue = async () => {
    if (!selectedExam) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/user/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetExamId: selectedExam.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    await fetch("/api/user/onboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skip: true }),
    });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-1">
            <span className="font-heading text-2xl font-black text-primary">
              i
            </span>
            <span className="font-heading text-xl font-extrabold">
              MockTest
            </span>
          </Link>
          <button
            onClick={handleSkip}
            disabled={loading}
            className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 font-medium cursor-pointer"
          >
            I'll pick later
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className={`h-2 w-16 rounded-full transition-colors ${
              step >= 1 ? "bg-primary" : "bg-gray-200 dark:bg-slate-800"
            }`}
          />
          <div
            className={`h-2 w-16 rounded-full transition-colors ${
              step >= 2 ? "bg-primary" : "bg-gray-200 dark:bg-slate-800"
            }`}
          />
        </div>

        {step === 1 && (
          <>
            <div className="text-center mb-10">
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold mb-3">
                What are you preparing for?
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                Choose your exam category to get started
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setStep(2);
                  }}
                  className={`group relative overflow-hidden bg-gradient-to-br ${categoryColors[cat]} text-white p-6 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all text-left cursor-pointer`}
                >
                  <div className="text-sm font-semibold uppercase tracking-wider text-white/80 mb-1">
                    Category
                  </div>
                  <div className="text-xl font-bold mb-2">{cat}</div>
                  <div className="text-xs text-white/70">
                    {examCategories[cat].length} exams available
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-center mb-10">
              <button
                onClick={() => {
                  setStep(1);
                  setSelectedExam(null);
                }}
                className="text-sm text-primary hover:underline mb-4 inline-flex items-center gap-1 cursor-pointer"
              >
                ← Change category
              </button>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold mb-3">
                Choose your {selectedCategory} exam
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                Select the specific exam you&apos;re targeting
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {examCategories[selectedCategory]?.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setSelectedExam(exam)}
                  className={`group p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    selectedExam?.id === exam.id
                      ? "border-primary bg-primary/5 dark:bg-primary/10"
                      : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
                      <CloudinaryImage
                        src={exam.icon}
                        type="exam"
                        width={28}
                        height={28}
                        alt={exam.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base mb-1">
                        {exam.name}
                      </div>
                      {exam.description && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                          {exam.description}
                        </div>
                      )}
                    </div>
                    {selectedExam?.id === exam.id && (
                      <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <svg
                          className="h-4 w-4 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {error && (
              <div className="max-w-md mx-auto mt-6 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5 text-center">
                {error}
              </div>
            )}

            {/* Continue Button */}
            <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 p-4 sm:p-6">
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedExam ? (
                    <>
                      Selected:{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {selectedExam.name}
                      </span>
                    </>
                  ) : (
                    "Select an exam to continue"
                  )}
                </div>
                <button
                  onClick={handleContinue}
                  disabled={!selectedExam || loading}
                  className="bg-primary hover:bg-primary-hover text-white font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Loading..." : "Continue →"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
