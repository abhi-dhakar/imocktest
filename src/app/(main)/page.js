import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import CloudinaryImage from "@/components/CloudinaryImage";
import { db } from "@/lib/db";
import HomeExamCardClient from "@/components/HomeExamCardClient";

const features = [
  {
    icon: "/staticIcons/time-spend.webp",
    title: "Real Exam Timer",
    description:
      "Server-synced countdown timer that mirrors the exact pressure of your real exam day.",
  },
  {
    icon: "/staticIcons/safty.webp",
    title: "Anti-Cheat System",
    description:
      "Fullscreen lock, tab-switch detection, and randomized questions ensure fair testing.",
  },
  {
    icon: "/staticIcons/ai.webp",
    title: "AI Analytics",
    description:
      "Know your weak chapters, get rank predictions, and receive a personalized study plan.",
  },
  {
    icon: "/staticIcons/analytics.webp",
    title: "Deep Performance Insights",
    description:
      "Subject-wise, topic-wise, and difficulty-wise analysis after every single test.",
  },
  {
    icon: "/staticIcons/leaderboard.webp",
    title: "Live Leaderboards",
    description:
      "Compete with students across India. See your national, state, and city rank instantly.",
  },
  {
    icon: "/staticIcons/revision.webp",
    title: "Smart Revision",
    description:
      "AI identifies your mistakes and builds a personalized revision plan to fix weak areas.",
  },
];

const stats = [
  { value: "500k+", label: "Questions" },
  { value: "30+", label: "Exam Categories" },
  { value: "3K+", label: "Mock Tests" },
  { value: "200k+", label: "Students" },
];

const steps = [
  {
    step: "01",
    title: "Pick Your Exam",
    description: "Choose from 100+ competitive exam categories across India.",
  },
  {
    step: "02",
    title: "Take a Mock Test",
    description:
      "Experience real exam conditions with timer, fullscreen, and anti-cheat.",
  },
  {
    step: "03",
    title: "Get AI Insights",
    description:
      "Receive deep analytics, rank prediction, and a personalized study plan.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    exam: "JEE Main — AIR 342",
    text: "iMockTest's analytics showed me exactly which chapters were dragging my score down. I improved 40 marks in just 2 months.",
    avatar: "PS",
  },
  {
    name: "Rahul Verma",
    exam: "NEET — 680/720",
    text: "The anti-cheat mode forced me to treat every mock like the real exam. That discipline made the actual NEET feel easy.",
    avatar: "RV",
  },
  {
    name: "Ananya Reddy",
    exam: "CAT — 99.2 Percentile",
    text: "The AI study plan identified my weak areas in DILR that I didn't even know existed. Game changer.",
    avatar: "AR",
  },
];

const faqs = [
  {
    question: "Is iMockTest free to use?",
    answer:
      "Yes! You can take up to 5 mock tests per month for free. Upgrade to Pro for unlimited access and AI-powered analytics.",
  },
  {
    question: "Which exams are supported?",
    answer:
      "We support JEE Main, JEE Advanced, NEET, CAT, GATE, UPSC, SSC, Banking, Railways, and 100+ more exam categories.",
  },
  {
    question: "How does the anti-cheat system work?",
    answer:
      "Our system uses fullscreen detection, tab-switch monitoring, randomized questions, and activity logging to ensure a fair testing environment.",
  },
  {
    question: "Can I access iMockTest on mobile?",
    answer:
      "Yes! iMockTest is fully responsive and works as a Progressive Web App. You can install it on your phone for a native-like experience.",
  },
  {
    question: "Do you offer coaching or live classes?",
    answer:
      "No. iMockTest is 100% focused on mock tests and performance analytics. We believe in doing one thing and doing it best.",
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function formatPrice(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

function getSavingsPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export default async function Home() {
  await connection();

  let exams = [];
  let plans = [];

  try {
    [exams, plans] = await Promise.all([
      db.exam.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        take: 15,
        select: { id: true, name: true, icon: true },
      }),
      db.plan.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
      }),
    ]);
  } catch (err) {
    console.error(
      "Home: failed to load data (DB unreachable)",
      err?.message || err,
    );
  }

  return (
    <>
      {/* ==================== HERO SECTION ==================== */}
      <section className="relative min-h-screen overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/hero.png"
            alt="iMockTest hero image"
            fill
            priority
            className="object-cover"
          />
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-violet-500/20" />

        <div className="relative mx-auto flex min-h-[90vh] max-w-6xl items-center justify-start px-6 py-20">
          <div className="max-w-4xl text-left text-white">
            {/* Heading */}
            <h1 className="max-w-5xl -translate-y-8 text-4xl font font-black tracking-tight leading-[1.05] sm:-translate-y-10 sm:text-6xl lg:text-7xl xl:text-8xl">
              Practice Like
              <span className="block text-primary">It's Exam Day.</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-4 max-w-3xl text-lg leading-8 text-white/90 sm:text-xl">
              Realistic mock tests with AI-powered performance analysis,
              detailed solutions, and exam-level insights for
              <span className="font-semibold text-white">
                {" "}
                JEE, NEET, SSC, UPSC, GATE, Banking, Railway
              </span>{" "}
              and more.
            </p>

            {/* CTA */}
            <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row">
              <Link
                href="/signup"
                className="rounded-xl bg-primary px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                Take Free Mock Test →
              </Link>

              <Link
                href="/exams"
                className="rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-lg font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Browse Exams
              </Link>
            </div>

            {/* Brand Tagline */}
            <p className="mt-8 text-lg font-semibold text-white">
              Fail here.
              <span className="text-primary"> Top there.</span>
              Celebrate everywhere.
            </p>

            {/* Trust Indicators */}
            <div className="mt-10 flex flex-wrap items-center justify-start gap-x-8 gap-y-3 text-sm text-white/85">
              {[
                "Real Exam Experience",
                "AI Performance Analysis",
                "Previous Year Papers",
                "100% Mock Test Focused",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== STATS SECTION ==================== */}
      <section className="border-y border-border dark:border-border-dark bg-card dark:bg-card-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className=" text-3xl sm:text-4xl font-bold text-primary tracking-tight">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-muted dark:text-muted-dark font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURES SECTION ==================== */}
      <section className="max-w-7xl bg-primary/10 dark:bg-gray-800 mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold">
            Everything You Need to{" "}
            <span className="text-primary">Crack Your Exam</span>
          </h2>
          <p className="mt-4 text-muted dark:text-muted-dark text-lg max-w-2xl mx-auto">
            We don&apos;t do coaching. We don&apos;t sell notes. We build the
            most powerful mock test engine so you can practice smarter.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl border border-border dark:border-border-dark bg-card dark:bg-card-dark hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              <img
                src={feature.icon}
                alt={feature.title}
                className="w-12 h-12 mb-4"
              />
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted dark:text-muted-dark leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== EXAMS SECTION ==================== */}
      <section className="bg-card dark:bg-card-dark border-y border-border dark:border-border-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Exams We <span className="text-primary">Cover</span>
            </h2>
            <p className="mt-4 text-muted dark:text-muted-dark text-lg">
              From engineering to medical, management to government — we have it
              all.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {exams.map((exam) => (
              <HomeExamCardClient key={exam.id} exam={exam} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/exams"
              className="text-primary font-semibold hover:underline"
            >
              View all 30+ exams →
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section
        id="how-it-works"
        className="max-w-7xl bg-primary/10 dark:bg-gray-800 mx-auto px-4 sm:px-6 py-24"
      >
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            How <span className="text-primary">It Works</span>
          </h2>
          <p className="mt-4 text-muted dark:text-muted-dark text-lg">
            Three simple steps to start improving your exam score today.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={step.step} className="relative text-center">
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-border dark:bg-border-dark" />
              )}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary font-black text-2xl mb-6">
                {step.step}
              </div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted dark:text-muted-dark max-w-xs mx-auto">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section className="bg-card dark:bg-card-dark border-y border-border dark:border-border-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Loved by <span className="text-primary">Toppers</span>
            </h2>
            <p className="mt-4 text-muted dark:text-muted-dark text-lg">
              Real results from real students.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="p-6 rounded-2xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="h-4 w-4 text-yellow-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted dark:text-muted-dark mb-6">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-muted dark:text-muted-dark">
                      {testimonial.exam}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== PRICING SECTION ==================== */}
      <section className="max-w-7xl bg-primary/10 dark:bg-gray-800 mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Simple, <span className="text-primary">Transparent</span> Pricing
          </h2>
          <p className="mt-4 text-muted dark:text-muted-dark text-lg">
            Start free. Upgrade when you&apos;re ready to get serious.
          </p>
        </div>

        <div
          className={`grid gap-6 max-w-5xl mx-auto ${
            plans.length === 0
              ? "grid-cols-1"
              : plans.length === 1
                ? "md:grid-cols-2"
                : "md:grid-cols-3"
          }`}
        >
          {/* Free tier — always shown */}
          <div className="relative p-8 rounded-2xl border border-border dark:border-border-dark bg-surface dark:bg-card-dark">
            <div className="text-sm font-semibold text-muted dark:text-muted-dark">
              Free
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold">₹0</span>
              <span className="text-sm text-muted dark:text-muted-dark">
                /forever
              </span>
            </div>
            <p className="mt-2 text-sm text-muted dark:text-muted-dark">
              Get started with free mock tests
            </p>
            <ul className="mt-8 space-y-3">
              {[
                "Free mock tests",
                "Basic score report",
                "Global leaderboard",
                "Question review",
              ].map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm">
                  <svg
                    className="h-4 w-4 text-green-500 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="mt-8 block text-center font-semibold py-3 rounded-xl transition-all bg-card dark:bg-surface-dark border border-border dark:border-border-dark hover:border-primary/30"
            >
              Start Free
            </Link>
          </div>

          {/* DB plans */}
          {plans.map((plan) => {
            const savings = getSavingsPercent(plan.price, plan.originalPrice);
            return (
              <div
                key={plan.id}
                className={`relative p-8 rounded-2xl border ${
                  plan.isPopular
                    ? "border-primary shadow-xl shadow-primary/10 scale-105"
                    : "border-border dark:border-border-dark"
                } bg-surface dark:bg-card-dark`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">
                    MOST POPULAR
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-muted dark:text-muted-dark">
                    {plan.name}
                  </span>
                  {savings && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                      Save {savings}%
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">
                    {formatPrice(plan.price)}
                  </span>
                  <span className="text-sm text-muted dark:text-muted-dark">
                    /{plan.durationDays >= 365 ? "year" : "month"}
                  </span>
                </div>

                {plan.originalPrice && plan.originalPrice > plan.price && (
                  <div className="text-xs text-gray-400 line-through mt-0.5">
                    {formatPrice(plan.originalPrice)}
                  </div>
                )}

                {plan.description && (
                  <p className="mt-2 text-sm text-muted dark:text-muted-dark">
                    {plan.description}
                  </p>
                )}

                <ul className="mt-8 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm"
                    >
                      <svg
                        className="h-4 w-4 text-green-500 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/pricing"
                  className={`mt-8 block text-center font-semibold py-3 rounded-xl transition-all ${
                    plan.isPopular
                      ? "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20"
                      : "bg-card dark:bg-surface-dark border border-border dark:border-border-dark hover:border-primary/30"
                  }`}
                >
                  Get {plan.name}
                </Link>
              </div>
            );
          })}
        </div>

        {plans.length > 0 && (
          <div className="text-center mt-8">
            <Link
              href="/pricing"
              className="text-primary text-sm font-semibold hover:underline"
            >
              View full pricing details →
            </Link>
          </div>
        )}
      </section>

      {/* ==================== FAQ SECTION ==================== */}
      <section className="bg-card dark:bg-card-dark border-y border-border dark:border-border-dark">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold">
              Frequently Asked <span className="text-primary">Questions</span>
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark"
              >
                <h3 className="font-bold">{faq.question}</h3>
                <p className="mt-2 text-sm text-muted dark:text-muted-dark leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-12 sm:p-16 text-center text-white">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-white" />
          </div>

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
              Ready to start failing smarter?
            </h2>
            <p className="mt-4 text-lg text-blue-100 max-w-2xl mx-auto">
              Every mock test you take here brings you one step closer to
              topping there. Start your journey today — it&apos;s free.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="w-full sm:w-auto bg-white text-primary font-bold px-8 py-4 rounded-xl text-lg hover:bg-blue-50 transition-all shadow-lg"
              >
                Take Free Mock Test
              </Link>
              <Link
                href="/exams"
                className="w-full sm:w-auto border-2 border-white/30 hover:border-white/60 font-semibold px-8 py-4 rounded-xl text-lg transition-all"
              >
                Explore Exams
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}