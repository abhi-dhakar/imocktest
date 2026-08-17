"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import ThemeToggle from "../ThemeToggle";
import FullscreenToggle from "../FullscreenToggle";

const navItems = [
  { label: "Overview", href: "/dashboard" },
  { label: "Mock Tests", href: "/dashboard/tests" },
  { label: "My Attempts", href: "/dashboard/attempts" },
  { label: "Analytics", href: "/dashboard/analytics" },
  { label: "Leaderboard", href: "/dashboard/leaderboard" },
  { label: "Profile", href: "/dashboard/profile" },
  { label: "Settings", href: "/dashboard/settings" },
];
const pageDialogs = {
  "/dashboard": [
    "Aaj padhne nahi, competition ki neend udaane aaye ho? {name}",
    "Syllabus sabka complete hai... rank kiski hai? {name}",
    "Kal se padhunga bolte-bolte kitne kal nikal gaye? {name}",
    "Motivation ka wait karoge {name} ya mock doge?",
    "Aaj ka excuse kya hai, {name}?",
    "Topper banna hai {name} ya topper ki reel dekhni hai?",
    "Phone scroll karne ka time hai, mock dene ka nahi? {name}",
    "Aaj excuses nahi, numbers bolenge. {name}",
    "Competition soch raha hai tu bhi padh raha hai... prove it. {name} yaar",
    "Rank sapne mein nahi, attempts mein banti hai. {name}",
  ],

  "/dashboard/tests": [
    "Aaj test phod denge, {name}!",
    "Paper tough hai? Perfect. Easy paper se rank nahi banti. {name}",
    "Timer chalega... ab dekhte hain dimaag kitna tez hai.",
    "Google band. Guessing band. Ab asli preparation.",
    "Question dekh ke bhaagna allowed nahi hai. {name}",
    "Marks kam aaye toh paper ko blame mat karna. {name}",
    "Test do... tab pata chalega preparation kitni real hai. {name}",
    "Syllabus yaad hai? Chalo ab questions bhi yaad rakhna. {name}",
    "Aaj score nahi, apna previous score todna hai. {name}",
    "Rank chahiye? Pehle timer ke saamne baitho. {name}",
    "Easy questions pe hero sab bante hain. Hard questions lao. {name}",
    "Mock test hai, mood test nahi. Start karo. {name}",
  ],

  "/dashboard/attempts": [
    "Purane attempts khol... sach saamne hai. {name}",
    "Kitni baar same mistake karoge, {name}?",
    "Galti hui? Good. Repeat hui? Problem.",
    "Score se zyada dangerous hoti hai repeat mistake.",
    "Yahan excuses ka post-mortem hota hai.",
    "Previous attempt tumhara enemy nahi, feedback hai.",
    "Jo question kal galat hua tha... aaj bhi galat hai kya? {name}",
    "Attempt history kholne ki himmat hai? {name}",
    "Marks bhool jao. Dekho marks gaye kahan. {name}",
    "Har failed attempt mein next rank chhupi hai. {name}",
  ],

  "/dashboard/analytics": [
    "Numbers jhooth nahi bolte, {name}. Tum bol sakte ho.",
    "Data bol raha hai... ab excuses mat bolna.",
    "Score kam hai? Graph ko gaali dene se nahi badhega.",
    "Weak chapter mil gaya? Ab bachke kahan jaoge? {name}",
    "Analytics dekhne aaye ho ya reality check lene? {name}",
    "Yahan feelings nahi, percentages matter karte hain.",
    "Topper aur tumhare beech ka gap yahin dikhega. {name}",
    "Data uncomfortable hai? Good. Improvement wahi se start hoti hai.",
    "Jo measure nahi karte, woh improve bhi nahi karte.",
    "Graph neeche hai? Koi baat nahi. Ab direction upar rakho.",
  ],

  "/dashboard/leaderboard": [
    "Rank lene aaye ho ya doosron ki rank dekhne? {name}",
    "Leaderboard mein naam chahiye, screenshot nahi. {name}",
    "Upar wala bhi kabhi tumhari jagah tha. {name}",
    "Kisi aur ka rank dekh ke jealous? Good. Ab beat karo. {name}",
    "Competition strong hai... excuses usse bhi strong hain.",
    "Rank tumhara wait nahi kar rahi.",
    "Top 10 dekh liya? Ab apna naam dhoondo. {name}",
    "Leaderboard scroll karna easy hai. Climb karna nahi.",
    "Kisi ko beat karna hai? Pehle khud ko beat karo. {name}",
    "Aaj unka naam hai. Kal tumhara ho sakta hai. {name}",
    "Rank screenshot karne se rank improve nahi hoti. {name}",
  ],

  "/dashboard/profile": [
    "Profile toh set hai... preparation kaisi chal rahi hai, {name}?",
    "Bio se nahi, score se impression padega.",
    "Naam toh sabka hota hai. Leaderboard pe naam banana hai.",
    "Profile strong. Preparation stronger.",
    "Tumhara next version yahin se start hota hai.",
    "DP change karne se rank nahi badlegi. Mock do.",
    "Identity ready hai. Ab result bhi legendary hona chahiye.",
  ],

  "/dashboard/settings": [
    "Settings set? Ab excuses bhi set kar do. {name}",
    "System ready hai. Ab performance ka number hai.",
    "Theme dark hai, preparation bhi serious honi chahiye. {name}",
    "Settings change karte rahoge ya score bhi change karoge? {name}",
    "Sab customize kar liya? Ab test customize nahi hoga. {name}",
    "Setup perfect hai. Ab execution dikhao. {name}",
  ],
};
export default function DashboardTopbar({ user }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dialog, setDialog] = useState("");

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const firstName = user.name?.split(" ")[0] || "Champion";

    const page =
      Object.keys(pageDialogs).find((href) => {
        if (href === "/dashboard") {
          return pathname === href;
        }

        return pathname.startsWith(href);
      }) || "/dashboard";

    const dialogs = pageDialogs[page];

    const randomDialog = dialogs[Math.floor(Math.random() * dialogs.length)];

    setDialog(randomDialog.replace("{name}", firstName));
  }, [pathname, user.name]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="h-14 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        {/* Left */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Mobile Logo */}
          <Link href="/" className="lg:hidden flex items-center gap-1">
            <span className="font-heading text-xl font-black text-primary">
              i
            </span>
            <span className="font-heading text-lg font-extrabold">
              MockTest
            </span>
          </Link>

          {/* Desktop Dynamic Dialog */}
          <h2
            key={pathname}
            className="
    hidden lg:block
    text-md font-semibold
    text-gray-700 dark:text-gray-300
    animate-headline
  "
          >
            {dialog}
          </h2>
        </div>

        {/* Right */}
       <div className="flex items-center gap-2 sm:gap-3">
  {/* Fullscreen - Desktop only */}
  <div className="hidden lg:block">
    <FullscreenToggle />
  </div>

  <ThemeToggle />


          {/* Notification Bell */}
          <button className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full" />
          </button>

          {/* User Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 p-1 sm:pr-3 transition-colors cursor-pointer"
            >
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
                  {initials}
                </div>
              )}
              <span className="hidden sm:inline text-sm font-medium">
                {user.name?.split(" ")[0]}
              </span>
            </button>

            {isOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-slate-800">
                  <div className="font-semibold text-sm">{user.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {user.email}
                  </div>
                  {user.isPremium ? (
                    <span className="inline-block mt-2 text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      PRO
                    </span>
                  ) : (
                    <span className="inline-block mt-2 text-xs bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                      FREE
                    </span>
                  )}
                </div>

                <div className="py-2">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Settings
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Home
                  </Link>
                </div>

                <div className="border-t border-gray-100 dark:border-slate-800 py-2">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="lg:hidden fixed top-0 left-0 z-50 h-screen w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col">
            {/* Logo + Close */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-gray-100 dark:border-slate-800">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1"
              >
                <span className="font-heading text-2xl font-black text-primary">
                  i
                </span>
                <span className="font-heading text-xl font-extrabold">
                  MockTest
                </span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? "bg-primary text-white"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Upgrade */}
            {!user.isPremium && (
              <div className="p-4 border-t border-gray-100 dark:border-slate-800">
                <Link
                  href="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block bg-gradient-to-r from-primary to-blue-700 text-white p-4 rounded-xl"
                >
                  <div className="font-bold text-sm">⚡ Upgrade to Pro</div>
                  <div className="text-xs text-blue-100 mt-1">
                    Unlock AI analytics
                  </div>
                </Link>
              </div>
            )}
          </aside>
        </>
      )}
    </>
  );
}
