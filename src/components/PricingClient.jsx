"use client";

import { useState } from "react";
import Link from "next/link";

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

// ── Feature check icon ─────────────────────────────────────────────────────

function CheckIcon({ className = "text-primary" }) {
  return (
    <svg
      className={`h-5 w-5 flex-shrink-0 ${className}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 12.75l6 6 9-13.5"
      />
    </svg>
  );
}

// ── Plan Card ──────────────────────────────────────────────────────────────

function PlanCard({ plan, isCurrentPlan, user, onSelect, selected }) {
  const savings = getSavingsPercent(plan.price, plan.originalPrice);
  const isPopular = plan.isPopular;

  return (
    <div
      className={`relative flex flex-col rounded-3xl border-2 p-8 transition-all duration-200 ${
        isPopular
          ? "border-primary bg-primary/5 dark:bg-primary/10 shadow-xl shadow-primary/10"
          : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      } ${selected === plan.id ? "ring-2 ring-primary ring-offset-2" : ""}`}
    >
      {/* Popular badge */}
      {isPopular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg whitespace-nowrap">
            ⭐ Most Popular
          </span>
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3.5 right-6">
          <span className="bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
            Current Plan
          </span>
        </div>
      )}

      {/* Plan name + duration */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-xl font-extrabold font-heading">{plan.name}</h3>
          {savings && (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
              Save {savings}%
            </span>
          )}
        </div>
        {plan.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {plan.description}
          </p>
        )}
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="flex items-end gap-2">
          <span className="text-4xl font-extrabold font-heading">
            {formatPrice(plan.price)}
          </span>
          <span className="text-gray-500 dark:text-gray-400 mb-1 text-sm">
            /{plan.durationDays >= 365 ? "year" : "month"}
          </span>
        </div>
        {plan.originalPrice && plan.originalPrice > plan.price && (
          <div className="mt-1 text-sm text-gray-400 line-through">
            {formatPrice(plan.originalPrice)}
          </div>
        )}
        {plan.durationDays >= 365 && (
          <div className="mt-1 text-xs text-green-600 dark:text-green-400 font-medium">
            ≈ {formatPrice(Math.round(plan.price / 12))}/month billed yearly
          </div>
        )}
      </div>

      {/* Features */}
      <ul className="space-y-3 mb-8 flex-1">
        {plan.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3 text-sm">
            <CheckIcon
              className={isPopular ? "text-primary" : "text-green-500"}
            />
            <span className="text-gray-700 dark:text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      {isCurrentPlan ? (
        <div className="w-full py-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-semibold text-center text-sm">
          ✓ You&apos;re subscribed
        </div>
      ) : !user ? (
        <Link
          href={`/signup?redirect=/pricing`}
          className={`w-full py-3 rounded-xl font-semibold text-center text-sm transition-colors block ${
            isPopular
              ? "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/25"
              : "border-2 border-primary text-primary hover:bg-primary hover:text-white"
          }`}
        >
          Get Started
        </Link>
      ) : (
        <button
          onClick={() => onSelect(plan)}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-colors ${
            isPopular
              ? "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/25"
              : "border-2 border-primary text-primary hover:bg-primary hover:text-white"
          }`}
        >
          {user.isPremium ? "Switch Plan" : "Get Started"}
        </button>
      )}
    </div>
  );
}

// ── FAQ ────────────────────────────────────────────────────────────────────

const FAQS = [
  {
    q: "Can I cancel anytime?",
    a: "Your subscription remains active until the end of the billing period. We don't offer mid-cycle refunds but you won't be charged again.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept UPI, debit/credit cards, net banking, and wallets via Razorpay — India's most trusted payment gateway.",
  },
  {
    q: "Will I lose my progress if I don't renew?",
    a: "No. Your attempt history and analytics are saved forever. You just lose access to premium tests until you renew.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes! Free tests are always available without any subscription. Premium unlocks additional content.",
  },
  {
    q: "Can I use a coupon code?",
    a: "Yes. After selecting a plan, you'll see a coupon code field at checkout.",
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <span className="font-semibold text-sm">{q}</span>
        <svg
          className={`h-5 w-5 text-gray-400 transition-transform flex-shrink-0 ml-4 ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {a}
        </div>
      )}
    </div>
  );
}

// ── Checkout Modal ─────────────────────────────────────────────────────────

function CheckoutModal({ plan, user, onClose }) {
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState("");

  const discountAmount = coupon
    ? coupon.discountType === "PERCENTAGE"
      ? Math.min(
          Math.round((plan.price * coupon.discountValue) / 100),
          coupon.maxDiscount || Infinity,
        )
      : coupon.discountValue
    : 0;

  const finalAmount = Math.max(0, plan.price - discountAmount);

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    setCoupon(null);

    try {
      const res = await fetch("/api/payments/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          planId: plan.id,
          planSlug: plan.slug,
          amount: plan.price,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon");
        return;
      }

      setCoupon(data.coupon);
    } catch {
      setCouponError("Failed to validate coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    setError("");

    try {
      // Create Razorpay order
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          couponId: coupon?.id || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      const { order, payment } = data;

      // Load Razorpay checkout
      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        name: "iMockTest",
        description: `${plan.name} Subscription`,
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: "#2563eb" },
        handler: async function (response) {
          // Verify payment
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                paymentDbId: payment.id,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              throw new Error(
                verifyData.error || "Payment verification failed",
              );
            }

            // Redirect to success
            window.location.href = `/dashboard/billing?success=1&plan=${plan.slug}`;
          } catch (err) {
            setError(err.message);
            setCheckoutLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setCheckoutLoading(false);
          },
        },
      });

      rzp.open();
    } catch (err) {
      setError(err.message);
      setCheckoutLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-slate-800">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-heading font-extrabold text-lg">Checkout</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              <svg
                className="h-6 w-6"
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

          <div className="p-6 space-y-5">
            {/* Plan summary */}
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{plan.name} Plan</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {plan.durationDays} days access
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-lg">
                    {formatPrice(plan.price)}
                  </div>
                  {plan.originalPrice && plan.originalPrice > plan.price && (
                    <div className="text-xs text-gray-400 line-through">
                      {formatPrice(plan.originalPrice)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Coupon input */}
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    setCoupon(null);
                    setCouponError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && validateCoupon()}
                  disabled={!!coupon}
                  className="flex-1 rounded-xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 font-mono uppercase tracking-wider focus:ring-2 focus:ring-primary/50 outline-none text-sm disabled:opacity-60"
                  placeholder="SAVE20"
                />
                {coupon ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCoupon(null);
                      setCouponCode("");
                      setCouponError("");
                    }}
                    className="px-4 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium transition-colors"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={validateCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {couponLoading ? "..." : "Apply"}
                  </button>
                )}
              </div>

              {/* Coupon error */}
              {couponError && (
                <p className="text-xs text-red-600 mt-1.5">{couponError}</p>
              )}

              {/* Coupon success */}
              {coupon && (
                <div className="mt-2 flex items-center gap-2 text-green-600 dark:text-green-400 text-sm">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span className="font-medium">
                    {coupon.discountType === "PERCENTAGE"
                      ? `${coupon.discountValue}% off applied!`
                      : `₹${coupon.discountValue / 100} off applied!`}
                  </span>
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="border-t border-gray-100 dark:border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Plan price</span>
                <span>{formatPrice(plan.price)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Discount</span>
                  <span>− {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-base pt-1 border-t border-gray-100 dark:border-slate-800">
                <span>Total</span>
                <span>{formatPrice(finalAmount)}</span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Checkout button */}
            <button
              onClick={handleCheckout}
              disabled={checkoutLoading}
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {checkoutLoading ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 22 6.477 22 12h-4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processing...
                </>
              ) : (
                <>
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
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                  Pay {formatPrice(finalAmount)} Securely
                </>
              )}
            </button>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-4 text-xs text-gray-400 dark:text-gray-500">
              <span className="flex items-center gap-1">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  />
                </svg>
                SSL Secured
              </span>
              <span>•</span>
              <span>Powered by Razorpay</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                UPI / Cards / NetBanking
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function PricingClient({ plans, user, activePlanSlug }) {
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Check if user's current premium covers a plan
const isCurrentPlan = (plan) => {
  if (!user?.isPremium || !user?.premiumUntil) return false;
  if (new Date(user.premiumUntil) <= new Date()) return false;
  // If we know which plan → match exactly
  if (activePlanSlug) return plan.slug === activePlanSlug;
  // Fallback: no payment record found, just mark popular plan
  return plan.isPopular;
};

  // Load Razorpay script on demand
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSelectPlan = async (plan) => {
    const loaded = await loadRazorpay();
    if (!loaded) {
      alert("Failed to load payment gateway. Please check your connection.");
      return;
    }
    setSelectedPlan(plan);
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark">
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="text-center py-16 sm:py-20 px-4">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-5">
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
            />
          </svg>
          Simple, honest pricing
        </div>

        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight">
          Invest in your <span className="text-primary">exam success</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg max-w-xl mx-auto">
          Get full access to all mock tests, previous year papers, and
          analytics. Cancel anytime.
        </p>

        {/* Premium active banner */}
        {user?.isPremium && user?.premiumUntil && (
          <div className="mt-6 inline-flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-5 py-2.5 rounded-2xl text-sm font-medium">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
            Premium active until{" "}
            {new Date(user.premiumUntil).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        )}
      </section>

      {/* ── Plan Cards ───────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        {plans.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <div className="text-5xl mb-4">🚧</div>
            <p className="font-semibold text-lg">No plans available yet</p>
            <p className="text-sm mt-1">Check back soon!</p>
          </div>
        ) : (
          <div
            className={`grid gap-6 max-w-3xl mx-auto ${
              plans.length === 1
                ? "grid-cols-1 max-w-sm"
                : "grid-cols-1 md:grid-cols-2"
            }`}
          >
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                user={user}
                isCurrentPlan={isCurrentPlan(plan)}
                onSelect={handleSelectPlan}
                selected={selectedPlan?.id}
              />
            ))}
          </div>
        )}

        {/* Free tier note */}
        <div className="mt-10 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <svg
              className="h-4 w-4 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
            Free tests always available — no credit card required
          </div>
        </div>
      </section>

      {/* ── Trust strip ──────────────────────────────── */}
      <section className="border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50 py-10 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { icon: "🔒", label: "SSL Encrypted", sub: "Secured checkout" },
            {
              icon: "⚡",
              label: "Instant Access",
              sub: "Activated immediately",
            },
            { icon: "🇮🇳", label: "Made in India", sub: "For Indian students" },
            { icon: "💳", label: "All Methods", sub: "UPI, Cards, Wallets" },
          ].map(({ icon, label, sub }) => (
            <div key={label}>
              <div className="text-3xl mb-2">{icon}</div>
              <div className="font-semibold text-sm">{label}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {sub}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────── */}
      <section className="max-w-2xl mx-auto px-4 py-16">
        <h2 className="font-heading text-2xl font-extrabold text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <FAQItem key={faq.q} {...faq} />
          ))}
        </div>
      </section>

      {/* ── Checkout Modal ───────────────────────────── */}
      {selectedPlan && (
        <CheckoutModal
          plan={selectedPlan}
          user={user}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  );
}
