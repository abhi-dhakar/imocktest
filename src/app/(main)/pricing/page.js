import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Pricing - iMockTest",
  description:
    "Simple, transparent pricing. Start free, upgrade when you're ready to get serious about your exam preparation.",
};

export default async function PricingPage() {
  const [settings, user] = await Promise.all([
    getSettings(),
    getCurrentUser().catch(() => null),
  ]);

  const monthlyPrice = settings.monthlyPlanPrice || 299;
  const annualPrice = settings.annualPlanPrice || 1999;
  const freeTests = settings.freeTestsPerMonth || 5;

  const annualMonthly = Math.round(annualPrice / 12);
  const savings = Math.round(
    ((monthlyPrice * 12 - annualPrice) / (monthlyPrice * 12)) * 100,
  );

  const plans = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      description: "Get started with limited mock tests",
      icon: "🆓",
      features: [
        { text: `${freeTests} Mock Tests per month`, included: true },
        { text: "Basic Score Report", included: true },
        { text: "Global Leaderboard", included: true },
        { text: "Question Review", included: true },
        { text: "AI-Powered Analytics", included: false },
        { text: "Premium Tests & Levels", included: false },
        { text: "Rank Prediction", included: false },
        { text: "Priority Support", included: false },
      ],
      cta: user ? "Current Plan" : "Start Free",
      ctaLink: user ? null : "/signup",
      highlighted: false,
    },
    {
      name: "Pro Monthly",
      price: `₹${monthlyPrice}`,
      period: "per month",
      description: "Everything you need to crack your exam",
      icon: "⚡",
      features: [
        { text: "Unlimited Mock Tests", included: true },
        { text: "All Premium Tests & Levels", included: true },
        { text: "AI-Powered Analytics", included: true },
        { text: "Rank Prediction", included: true },
        { text: "Topic-wise Analysis", included: true },
        { text: "Compare with Toppers", included: true },
        { text: "No Ads", included: true },
        { text: "Priority Support", included: true },
      ],
      cta: user?.isPremium ? "Current Plan" : "Get Pro",
      ctaLink: user?.isPremium
        ? null
        : user
          ? "/dashboard/settings"
          : "/signup",
      highlighted: true,
    },
    {
      name: "Pro Annual",
      price: `₹${annualPrice.toLocaleString("en-IN")}`,
      period: "per year",
      description: `Just ₹${annualMonthly}/month — save ${savings}%`,
      icon: "👑",
      features: [
        { text: "Everything in Pro Monthly", included: true },
        { text: "Custom Mock Test Builder", included: true },
        { text: "Mistake Notebook", included: true },
        { text: "Performance Heatmap", included: true },
        { text: "Early Access to Features", included: true },
        { text: `Save ${savings}% vs monthly`, included: true },
      ],
      cta: user?.isPremium ? "Current Plan" : "Get Annual",
      ctaLink: user?.isPremium
        ? null
        : user
          ? "/dashboard/settings"
          : "/signup",
      highlighted: false,
      badge: `SAVE ${savings}%`,
    },
  ];

  const comparisons = [
    { feature: "Mock Tests", free: `${freeTests}/month`, pro: "Unlimited" },
    { feature: "Premium Tests & Levels", free: "—", pro: "✓" },
    { feature: "Score Reports", free: "Basic", pro: "Advanced AI" },
    { feature: "Analytics Dashboard", free: "—", pro: "✓" },
    { feature: "Rank Prediction", free: "—", pro: "✓" },
    { feature: "Topic-wise Analysis", free: "—", pro: "✓" },
    { feature: "Leaderboard Access", free: "✓", pro: "✓" },
    { feature: "Question Review", free: "✓", pro: "✓" },
    { feature: "Ads", free: "Yes", pro: "None" },
    { feature: "Support", free: "Community", pro: "Priority" },
  ];

  const faqs = [
    {
      q: "Can I cancel anytime?",
      a: "Yes! You can cancel your subscription anytime. You'll keep Pro access until the end of your billing period.",
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept UPI, credit/debit cards, net banking, and popular wallets through Razorpay.",
    },
    {
      q: "Is there a refund policy?",
      a: "We offer a 7-day money-back guarantee. If you're not satisfied, contact support for a full refund.",
    },
    {
      q: "Do I lose my data if I downgrade?",
      a: "No! All your test history, scores, and analytics are preserved. You just lose access to premium features.",
    },
    {
      q: "Can I switch between monthly and annual?",
      a: "Yes, you can upgrade from monthly to annual anytime. The remaining balance is adjusted automatically.",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 sm:py-16">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold">
          Simple, <span className="text-primary">Transparent</span> Pricing
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-4 text-lg max-w-2xl mx-auto">
          Start free. Upgrade when you're ready to get serious. No hidden fees,
          cancel anytime.
        </p>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative p-8 rounded-2xl border bg-white dark:bg-slate-900 ${
              plan.highlighted
                ? "border-primary shadow-xl shadow-primary/10 md:scale-105"
                : "border-gray-200 dark:border-slate-800"
            }`}
          >
            {plan.highlighted && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-4 py-1 rounded-full">
                MOST POPULAR
              </div>
            )}
            {plan.badge && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                {plan.badge}
              </div>
            )}

            <div className="text-3xl mb-3">{plan.icon}</div>
            <div className="text-sm font-semibold text-gray-500">
              {plan.name}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold">{plan.price}</span>
              <span className="text-sm text-gray-500">/{plan.period}</span>
            </div>
            <p className="mt-2 text-sm text-gray-500">{plan.description}</p>

            <ul className="mt-8 space-y-3">
              {plan.features.map((feature) => (
                <li
                  key={feature.text}
                  className={`flex items-center gap-3 text-sm ${
                    feature.included ? "" : "text-gray-400 dark:text-gray-600"
                  }`}
                >
                  {feature.included ? (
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
                  ) : (
                    <svg
                      className="h-4 w-4 text-gray-300 dark:text-gray-700 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                  {feature.text}
                </li>
              ))}
            </ul>

            {plan.ctaLink ? (
              <Link
                href={plan.ctaLink}
                className={`mt-8 block text-center font-bold py-3.5 rounded-xl transition-all ${
                  plan.highlighted
                    ? "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20"
                    : "border-2 border-gray-200 dark:border-slate-700 hover:border-primary text-gray-700 dark:text-gray-300"
                }`}
              >
                {plan.cta}
              </Link>
            ) : (
              <div className="mt-8 block text-center font-bold py-3.5 rounded-xl bg-green-50 dark:bg-green-950/20 text-green-600 border-2 border-green-200 dark:border-green-900">
                ✓ {plan.cta}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="max-w-3xl mx-auto mb-20">
        <h2 className="font-heading text-2xl font-extrabold text-center mb-8">
          Compare Plans
        </h2>
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                <th className="text-left p-4 font-bold">Feature</th>
                <th className="p-4 font-bold text-center w-28">Free</th>
                <th className="p-4 font-bold text-center w-28 text-primary">
                  Pro ⚡
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {comparisons.map((row) => (
                <tr key={row.feature}>
                  <td className="p-4 font-medium">{row.feature}</td>
                  <td className="p-4 text-center text-gray-500">{row.free}</td>
                  <td className="p-4 text-center font-semibold text-primary">
                    {row.pro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Money Back Guarantee */}
      <div className="max-w-2xl mx-auto mb-20 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-2xl p-6 flex items-center gap-5">
        <div className="text-5xl">🛡️</div>
        <div>
          <h3 className="font-bold text-green-800 dark:text-green-200">
            7-Day Money-Back Guarantee
          </h3>
          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
            Try Pro risk-free. If you're not happy within 7 days, we'll give you
            a full refund — no questions asked.
          </p>
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-2xl mx-auto mb-20">
        <h2 className="font-heading text-2xl font-extrabold text-center mb-8">
          Pricing FAQs
        </h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5"
            >
              <h3 className="font-bold text-sm">{faq.q}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA */}
      <div className="bg-gradient-to-br from-primary to-blue-800 rounded-3xl p-10 sm:p-14 text-white text-center">
        <h2 className="font-heading text-2xl sm:text-3xl font-extrabold mb-3">
          Ready to level up your prep?
        </h2>
        <p className="text-blue-100 mb-8 max-w-lg mx-auto">
          Join thousands of students who upgraded and improved their scores
          dramatically.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={user ? "/dashboard/tests" : "/signup"}
            className="w-full sm:w-auto bg-white text-primary font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-all shadow-lg"
          >
            {user ? "Go to Dashboard →" : "Start Free Today →"}
          </Link>
        </div>
      </div>
    </div>
  );
}
