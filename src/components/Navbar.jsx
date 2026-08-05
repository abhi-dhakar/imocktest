// components/Navbar.jsx
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";
import UserMenu from "./UserMenu";

const examCategories = [
  {
    category: "Engineering",
    exams: [
      { name: "JEE Main", href: "/exams/jee-main" },
      { name: "JEE Advanced", href: "/exams/jee-advanced" },
      { name: "BITSAT", href: "/exams/bitsat" },
      { name: "VITEEE", href: "/exams/viteee" },
      { name: "WBJEE", href: "/exams/wbjee" },
      { name: "MHT CET", href: "/exams/mht-cet" },
    ],
  },
  {
    category: "Medical",
    exams: [
      { name: "NEET UG", href: "/exams/neet-ug" },
      { name: "NEET PG", href: "/exams/neet-pg" },
      { name: "AIIMS", href: "/exams/aiims" },
      { name: "JIPMER", href: "/exams/jipmer" },
    ],
  },
  {
    category: "Management",
    exams: [
      { name: "CAT", href: "/exams/cat" },
      { name: "XAT", href: "/exams/xat" },
      { name: "MAT", href: "/exams/mat" },
      { name: "SNAP", href: "/exams/snap" },
      { name: "CMAT", href: "/exams/cmat" },
    ],
  },
  {
    category: "Government",
    exams: [
      { name: "UPSC CSE", href: "/exams/upsc" },
      { name: "SSC CGL", href: "/exams/ssc-cgl" },
      { name: "SSC CHSL", href: "/exams/ssc-chsl" },
      { name: "SSC MTS", href: "/exams/ssc-mts" },
      { name: "Banking PO", href: "/exams/banking-po" },
      { name: "Banking Clerk", href: "/exams/banking-clerk" },
    ],
  },
  {
    category: "Defence",
    exams: [
      { name: "NDA", href: "/exams/nda" },
      { name: "CDS", href: "/exams/cds" },
      { name: "AFCAT", href: "/exams/afcat" },
      { name: "Indian Navy", href: "/exams/indian-navy" },
    ],
  },
  {
    category: "Law",
    exams: [
      { name: "CLAT", href: "/exams/clat" },
      { name: "AILET", href: "/exams/ailet" },
      { name: "LSAT India", href: "/exams/lsat" },
      { name: "MH CET Law", href: "/exams/mh-cet-law" },
    ],
  },
  {
    category: "Railways",
    exams: [
      { name: "RRB NTPC", href: "/exams/rrb-ntpc" },
      { name: "RRB Group D", href: "/exams/rrb-group-d" },
      { name: "RRB ALP", href: "/exams/rrb-alp" },
      { name: "RRB JE", href: "/exams/rrb-je" },
    ],
  },
  {
    category: "Others",
    exams: [
      { name: "GATE", href: "/exams/gate" },
      { name: "CUET", href: "/exams/cuet" },
      { name: "UGC NET", href: "/exams/ugc-net" },
      { name: "CSIR NET", href: "/exams/csir-net" },
      { name: "CTET", href: "/exams/ctet" },
    ],
  },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1">
          <span className="font-heading text-2xl font-black tracking-tight text-primary">
            i
          </span>
          <span className="font-heading text-xl font-extrabold tracking-tight">
            MockTest
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-gray-300">
          {/* Exams Mega Menu */}
          <div className="relative group">
            <Link
              href="/exams"
              className="flex items-center gap-1 hover:text-primary transition-colors py-5"
            >
              Exams
              <svg
                className="h-4 w-4 transition-transform duration-200 group-hover:rotate-180"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </Link>

            {/* Mega Dropdown */}
            <div className="fixed left-1/2 top-12 z-50 -translate-x-1/2 pt-2 opacity-0 invisible pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto">
              <div className="w-[1100px] max-w-[96vw] rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-8">
                <div className="grid grid-cols-4 gap-x-10 gap-y-8">
                  {examCategories.map((cat) => (
                    <div key={cat.category}>
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3 px-3">
                        {cat.category}
                      </h4>
                      <ul className="space-y-0.5">
                        {cat.exams.map((exam) => (
                          <li key={exam.name}>
                            <Link
                              href={exam.href}
                              className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-primary/5 dark:hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              {exam.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Bottom
                <div className="mt-8 pt-5 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    100+ exams available across all categories
                  </p>
                  <Link
                    href="/exams"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Browse all exams
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </Link>
                </div> */}
              </div>
            </div>
          </div>

          <Link
            href="/leaderboard"
            className="hover:text-primary transition-colors"
          >
            Leaderboard
          </Link>

          <Link
            href="/pricing"
            className="hover:text-primary transition-colors"
          >
            Pricing
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserMenu />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
