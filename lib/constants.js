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
