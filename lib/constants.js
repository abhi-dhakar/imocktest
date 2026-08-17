export const QUESTION_TYPES = [
  {
    value: "MCQ",
    label: "Multiple Choice (Single Correct)",
    description: "One correct answer from options",
    icon: "🎯",
  },
  {
    value: "MULTIPLE_CORRECT",
    label: "Multiple Correct",
    description: "More than one correct answer",
    icon: "✅",
  },
  {
    value: "INTEGER",
    label: "Integer",
    description: "Answer is an integer (e.g., 42)",
    icon: "🔢",
  },
  {
    value: "NUMERICAL",
    label: "Numerical",
    description: "Answer is a decimal (e.g., 3.14)",
    icon: "📊",
  },
  {
    value: "MATCH_THE_FOLLOWING",
    label: "Match the Following",
    description: "Match items from column A to column B",
    icon: "🔗",
  },
  {
    value: "ASSERTION_REASON",
    label: "Assertion & Reason",
    description: "Assertion statement + reason statement",
    icon: "💭",
  },
  {
    value: "CASE_STUDY",
    label: "Case Study",
    description: "Passage-based with multiple questions",
    icon: "📖",
  },
];

export const DIFFICULTY_LEVELS = [
  { value: "EASY", label: "Easy", color: "green" },
  { value: "MEDIUM", label: "Medium", color: "yellow" },
  { value: "HARD", label: "Hard", color: "red" },
];

export const getDifficultyClass = (difficulty) => {
  const map = {
    EASY: "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400",
    MEDIUM:
      "bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400",
    HARD: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400",
  };
  return map[difficulty] || map.MEDIUM;
};

export const getTypeLabel = (type) => {
  return QUESTION_TYPES.find((t) => t.value === type)?.label || type;
};

export const getTypeIcon = (type) => {
  return QUESTION_TYPES.find((t) => t.value === type)?.icon || "❓";
};

export const TEST_TYPES = [
  {
    value: "FULL_MOCK",
    label: "Full Mock Test",
    icon: "/staticIcons/test.webp",
    description: "Complete exam simulation",
  },
  {
    value: "SECTIONAL",
    label: "Sectional Test",
    icon: "📊",
    description: "Single subject test",
  },
  {
    value: "CHAPTER",
    label: "Chapter Test",
    icon: "📖",
    description: "Single chapter test",
  },
  {
    value: "TOPIC",
    label: "Topic Test",
    icon: "📄",
    description: "Single topic test",
  },
  {
    value: "PREVIOUS_YEAR",
    label: "Previous Year",
    icon: "📜",
    description: "Past year papers",
  },
  {
    value: "CUSTOM",
    label: "Custom Test",
    icon: "⚙️",
    description: "Custom mix",
  },
];

export const ACCESS_TYPES = [
  { value: "FREE", label: "Free", icon: "🆓", color: "green" },
  { value: "PREMIUM", label: "Premium", icon: "⭐", color: "purple" },
];

export const TEST_STATUS = [
  { value: "DRAFT", label: "Draft", color: "gray" },
  { value: "PUBLISHED", label: "Published", color: "green" },
  { value: "SCHEDULED", label: "Scheduled", color: "blue" },
  { value: "ARCHIVED", label: "Archived", color: "red" },
];

export const DEFAULT_LEVELS = [
  { number: 1, name: "Beginner", badge: "🥉", isPremium: false },
  { number: 2, name: "Intermediate", badge: "🥈", isPremium: false },
  { number: 3, name: "Advanced", badge: "🥇", isPremium: true },
  { number: 4, name: "Expert", badge: "💎", isPremium: true },
  { number: 5, name: "Master", badge: "👑", isPremium: true },
];

export const getTestStatusClass = (status) => {
  const map = {
    DRAFT: "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400",
    PUBLISHED:
      "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400",
    SCHEDULED:
      "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400",
    ARCHIVED: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400",
  };
  return map[status] || map.DRAFT;
};

// ==================== TEST TYPE SCOPE ====================

// Which scope fields each test type requires
export const TEST_TYPE_SCOPE = {
  FULL_MOCK: [],
  SECTIONAL: ["subject"],
  CHAPTER: ["subject", "chapter"],
  TOPIC: ["subject", "chapter", "topic"],
  PREVIOUS_YEAR: [],
  CUSTOM: [],
};

// Get scope fields required for a test type
export function getTestScopeFields(testType) {
  return TEST_TYPE_SCOPE[testType] || [];
}

// Check if test type requires any scope selection
export function testTypeNeedsScope(testType) {
  return getTestScopeFields(testType).length > 0;
}

// Get human-readable scope description for a test type
export function getTestScopeDescription(testType) {
  const scope = getTestScopeFields(testType);
  if (scope.length === 0) return null;

  const descriptions = {
    subject: "Subject",
    chapter: "Subject + Chapter",
    topic: "Subject + Chapter + Topic",
  };

  return descriptions[scope[scope.length - 1]];
}

// ==================== TEST SECTIONS ====================

/**
 * Test types that support the sections feature.
 * CHAPTER and TOPIC are single-scope so they get one implicit section.
 * CUSTOM is free-form so sections are optional but supported.
 */
export const SECTIONED_TEST_TYPES = [
  "FULL_MOCK",
  "PREVIOUS_YEAR",
  "SECTIONAL",
  "CUSTOM",
];

/**
 * Check if a test type supports the sections UI.
 * CHAPTER and TOPIC skip sections (single implicit section).
 */
export function testTypeHasSections(testType) {
  return SECTIONED_TEST_TYPES.includes(testType);
}

/**
 * Get a display name for a section.
 * Falls back gracefully if section is null/undefined.
 */
export function getSectionDisplayName(section) {
  if (!section) return "Unassigned";
  return section.name || "Unnamed Section";
}

/**
 * Find which section a TestQuestion belongs to.
 * Returns null if not assigned to any section.
 */
export function getQuestionSection(testQuestion, sections = []) {
  if (!testQuestion?.sectionId) return null;
  return sections.find((s) => s.id === testQuestion.sectionId) || null;
}

/**
 * Group an array of TestQuestions by their sectionId.
 * Returns a Map: sectionId (or "__unassigned__") → TestQuestion[]
 *
 * Usage:
 *   const grouped = groupQuestionsBySection(testQuestions)
 *   grouped.get('__unassigned__') → questions with no section
 *   grouped.get(section.id)       → questions in that section
 */
export function groupQuestionsBySection(testQuestions = []) {
  const map = new Map();

  for (const tq of testQuestions) {
    const key = tq.sectionId || "__unassigned__";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(tq);
  }

  return map;
}

/**
 * Calculate section stats from testQuestions array.
 * Returns { count, marks } for a given sectionId.
 */
export function getSectionStats(sectionId, testQuestions = []) {
  const questions = testQuestions.filter((tq) => tq.sectionId === sectionId);
  const marks = questions.reduce(
    (sum, tq) => sum + (tq.question?.positiveMarks ?? 4),
    0,
  );
  return {
    count: questions.length,
    marks,
  };
}

/**
 * Validate sections array before save.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateSections(sections = []) {
  const errors = [];

  if (sections.length === 0) {
    // Zero sections is valid — means single-section mode
    return { valid: true, errors: [] };
  }

  const names = sections.map((s) => s.name?.trim().toLowerCase());
  const dupeNames = names.filter((n, i) => n && names.indexOf(n) !== i);
  if (dupeNames.length > 0) {
    errors.push(
      `Duplicate section names: ${[...new Set(dupeNames)].join(", ")}`,
    );
  }

  sections.forEach((s, i) => {
    if (!s.name?.trim()) {
      errors.push(`Section ${i + 1} must have a name`);
    }
    if (s.duration !== null && s.duration !== undefined && s.duration < 1) {
      errors.push(`Section "${s.name}" duration must be at least 1 minute`);
    }
    if (s.targetQuestionCount < 0) {
      errors.push(`Section "${s.name}" question count cannot be negative`);
    }
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Format section duration for display.
 * e.g., 60 → "60 min", null → "No limit"
 */
export function formatSectionDuration(minutes) {
  if (!minutes) return "No limit";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/**
 * Section switching mode labels for UI display.
 */
export const SECTION_SWITCHING_MODES = [
  {
    value: true,
    label: "Free Switching",
    description: "Students can move between sections anytime",
    icon: "🔀",
  },
  {
    value: false,
    label: "Sequential",
    description: "Students must complete each section before moving to next",
    icon: "➡️",
  },
];


// ============================================
// PAYMENT CONSTANTS
// ============================================

export const PAYMENT_STATUS = {
  CREATED: "CREATED",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
};

export const COUPON_DISCOUNT_TYPE = {
  PERCENTAGE: "PERCENTAGE",
  FLAT: "FLAT",
};

// Default plans config — used for seeding and display fallback
export const DEFAULT_PLANS = [
  {
    name: "Monthly",
    slug: "monthly",
    description: "Full access for 30 days",
    price: 19900,          // ₹199 in paise
    originalPrice: 49900,  // ₹499 strikethrough (adjust as needed)
    durationDays: 30,
    isActive: true,
    isPopular: false,
    order: 1,
    features: [
      "Unlimited mock tests",
      "All previous year papers",
      "Detailed performance analytics",
      "Leaderboard access",
      "Ad-free experience",
    ],
  },
  {
    name: "Yearly",
    slug: "yearly",
    description: "Best value — save 50% vs monthly",
    price: 119900,         // ₹1199 in paise
    originalPrice: 238800, // 12 × ₹199 = what monthly would cost
    durationDays: 365,
    isActive: true,
    isPopular: true,
    order: 2,
    features: [
      "Everything in Monthly",
      "Priority support",
      "Early access to new features",
      "Exclusive study materials",
      "Performance comparison reports",
    ],
  },
];

// Razorpay checkout theme
export const RAZORPAY_THEME_COLOR = "#6366f1"; // indigo-500 — match your primary

// ── Utility: paise ↔ rupees ────────────────────────────────────────────────

/** Convert paise to rupees string: 19900 → "199" */
export function paiseToRupees(paise) {
  return (paise / 100).toFixed(0);
}

/** Convert rupees to paise: 199 → 19900 */
export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

/** Format paise as ₹ string: 19900 → "₹199" */
export function formatPrice(paise) {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/** Calculate discount amount given coupon + original amount (both in paise) */
export function calculateDiscount(coupon, originalAmount) {
  if (!coupon) return 0;

  let discount = 0;

  if (coupon.discountType === COUPON_DISCOUNT_TYPE.PERCENTAGE) {
    discount = Math.round((originalAmount * coupon.discountValue) / 100);
    // Apply max cap if set
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.discountType === COUPON_DISCOUNT_TYPE.FLAT) {
    discount = coupon.discountValue;
  }

  // Discount cannot exceed original amount
  return Math.min(discount, originalAmount);
}
