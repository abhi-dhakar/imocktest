"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function BannedPage() {
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-slate-950">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="font-heading text-3xl font-extrabold mb-3">
          Account Suspended
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Your account has been suspended by an administrator. If you believe
          this is a mistake, please contact support.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleLogout}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Log out
          </button>
          <Link
            href="/contact"
            className="border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 font-semibold px-5 py-2.5 rounded-xl"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
