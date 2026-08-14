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