"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const handleResend = async () => {
    if (!email) return;
    setSending(true);
    setMessage("");

    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/dashboard",
    });

    setSending(false);

    if (error) {
      setMessage("Failed to resend. Please try again.");
    } else {
      setMessage("Verification email sent! Check your inbox.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-1 mb-8">
          <span className="font-heading text-3xl font-black text-primary">
            i
          </span>
          <span className="font-heading text-2xl font-extrabold">MockTest</span>
        </Link>

        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 shadow-xl text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <svg
              className="h-8 w-8 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold mb-2">Check your email</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            We&apos;ve sent a verification link to{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {email}
            </span>
          </p>

          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-xl p-4 text-sm text-blue-800 dark:text-blue-300 mb-6">
            Click the link in the email to verify your account and start using
            iMockTest.
          </div>

          {message && (
            <div className="mb-4 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-lg px-4 py-2.5">
              {message}
            </div>
          )}

          <button
            onClick={handleResend}
            disabled={sending}
            className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
          >
            {sending ? "Sending..." : "Resend email"}
          </button>

          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            Wrong email?{" "}
            <Link
              href="/signup"
              className="font-semibold text-primary hover:underline"
            >
              Sign up again
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
          Didn&apos;t receive it? Check your spam folder or click resend.
        </p>
      </div>
    </div>
  );
}
