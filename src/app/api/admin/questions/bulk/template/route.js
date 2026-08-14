import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import * as XLSX from "xlsx";

// ==================== CONSTANTS ====================

const SCOPE_COLUMNS = {
  TOPIC: [],
  CHAPTER: ["topic_name"],
  SUBJECT: ["chapter_name", "topic_name"],
  EXAM: ["subject_name", "chapter_name", "topic_name"],
};

const BASE_COLUMNS = [
  "type",
  "text",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "correct_answer",
  "explanation",
  "difficulty",
  "positive_marks",
  "negative_marks",
  "time_estimate",
  "tags",
];

const COLUMN_DESCRIPTIONS = {
  subject_name: "Subject name exactly as in system (e.g., Physics)",
  chapter_name: "Chapter name exactly as in system (e.g., Laws of Motion)",
  topic_name: "Topic name exactly as in system (e.g., Newton's Laws)",
  type: "Question type: MCQ | MULTIPLE_CORRECT | INTEGER | NUMERICAL | ASSERTION_REASON",
  text: "Full question text. LaTeX supported: use $formula$ for inline math, $$formula$$ for block",
  option_a:
    "Option A text (required for MCQ, MULTIPLE_CORRECT, ASSERTION_REASON)",
  option_b:
    "Option B text (required for MCQ, MULTIPLE_CORRECT, ASSERTION_REASON)",
  option_c:
    "Option C text (required for MCQ, MULTIPLE_CORRECT, ASSERTION_REASON)",
  option_d:
    "Option D text (required for MCQ, MULTIPLE_CORRECT, ASSERTION_REASON)",
  correct_answer:
    "MCQ/ASSERTION_REASON: A/B/C/D | MULTIPLE_CORRECT: A,C | INTEGER: 42 | NUMERICAL: 3.14",
  explanation: "Solution explanation (optional). LaTeX supported.",
  difficulty: "EASY | MEDIUM | HARD (default: MEDIUM)",
  positive_marks: "Marks for correct answer (default: 4)",
  negative_marks: "Marks deducted for wrong answer (default: 1)",
  time_estimate: "Estimated time in seconds (default: 120)",
  tags: "Comma-separated tags (optional, e.g., important,formula,thermodynamics)",
};

// ==================== EXAMPLE ROWS ====================

function buildExampleRows(scope) {
  const scopeCols = SCOPE_COLUMNS[scope];

  // Base scope fields for each example row
  const scopeFieldsMap = {
    TOPIC: {},
    CHAPTER: { topic_name: "Newton's Laws" },
    SUBJECT: {
      chapter_name: "Laws of Motion",
      topic_name: "Newton's Laws",
    },
    EXAM: {
      subject_name: "Physics",
      chapter_name: "Laws of Motion",
      topic_name: "Newton's Laws",
    },
  };

  const scopeFields = scopeFieldsMap[scope];

  const examples = [
    // ── MCQ Example ──────────────────────────────────
    {
      ...scopeFields,
      type: "MCQ",
      text: "A body of mass $m$ is moving with velocity $v$. What is its kinetic energy?",
      option_a: "$mv$",
      option_b: "$\\frac{1}{2}mv^2$",
      option_c: "$mv^2$",
      option_d: "$\\frac{1}{2}mv$",
      correct_answer: "B",
      explanation:
        "Kinetic energy is defined as $KE = \\frac{1}{2}mv^2$ where $m$ is mass and $v$ is velocity.",
      difficulty: "EASY",
      positive_marks: 4,
      negative_marks: 1,
      time_estimate: 60,
      tags: "kinetic-energy,mechanics,important",
    },

    // ── MULTIPLE_CORRECT Example ──────────────────────
    {
      ...scopeFields,
      type: "MULTIPLE_CORRECT",
      text: "Which of the following are vector quantities?",
      option_a: "Speed",
      option_b: "Velocity",
      option_c: "Displacement",
      option_d: "Distance",
      correct_answer: "B,C",
      explanation:
        "Velocity and displacement have both magnitude and direction, making them vectors.",
      difficulty: "MEDIUM",
      positive_marks: 4,
      negative_marks: 2,
      time_estimate: 90,
      tags: "vectors,scalars",
    },

    // ── INTEGER Example ───────────────────────────────
    {
      ...scopeFields,
      type: "INTEGER",
      text: "If $F = 10N$ and $m = 2kg$, find the acceleration in $ms^{-2}$.",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      correct_answer: "5",
      explanation:
        "Using Newton's second law: $a = \\frac{F}{m} = \\frac{10}{2} = 5 \\, ms^{-2}$",
      difficulty: "EASY",
      positive_marks: 4,
      negative_marks: 0,
      time_estimate: 120,
      tags: "newtons-law,acceleration",
    },

    // ── NUMERICAL Example ─────────────────────────────
    {
      ...scopeFields,
      type: "NUMERICAL",
      text: "A projectile is launched at $45°$. If the range is $100m$, find the initial velocity in $ms^{-1}$. (Take $g = 10 \\, ms^{-2}$)",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      correct_answer: "31.62",
      explanation:
        "Range $R = \\frac{u^2 \\sin 2\\theta}{g}$. At $45°$, $R = \\frac{u^2}{g}$, so $u = \\sqrt{Rg} = \\sqrt{1000} \\approx 31.62$",
      difficulty: "HARD",
      positive_marks: 4,
      negative_marks: 0,
      time_estimate: 180,
      tags: "projectile,range",
    },

    // ── ASSERTION_REASON Example ──────────────────────
    {
      ...scopeFields,
      type: "ASSERTION_REASON",
      text: "Assertion (A): A body in uniform circular motion has constant speed but varying velocity.\nReason (R): In uniform circular motion, the direction of velocity changes continuously.",
      option_a: "Both A and R are true and R is the correct explanation of A",
      option_b:
        "Both A and R are true but R is NOT the correct explanation of A",
      option_c: "A is true but R is false",
      option_d: "A is false but R is true",
      correct_answer: "A",
      explanation:
        "Speed remains constant but direction changes, so velocity changes. R correctly explains A.",
      difficulty: "MEDIUM",
      positive_marks: 4,
      negative_marks: 1,
      time_estimate: 90,
      tags: "circular-motion,assertion-reason",
    },
  ];

  // Filter to only include scope columns + base columns
  const allColumns = [...scopeCols, ...BASE_COLUMNS];

  return examples.map((ex) => {
    const filtered = {};
    allColumns.forEach((col) => {
      filtered[col] = ex[col] ?? "";
    });
    return filtered;
  });
}

// ==================== WORKBOOK BUILDER ====================

function buildWorkbook(scope, format) {
  const scopeCols = SCOPE_COLUMNS[scope];
  const allColumns = [...scopeCols, ...BASE_COLUMNS];

  // ── Sheet 1: Template ────────────────────────────────
  const templateSheet = XLSX.utils.aoa_to_sheet([]);

  // Row 1: Column headers
  XLSX.utils.sheet_add_aoa(templateSheet, [allColumns], { origin: "A1" });

  // Row 2: Description row (italic guide)
  const descRow = allColumns.map((col) => COLUMN_DESCRIPTIONS[col] || "");
  XLSX.utils.sheet_add_aoa(templateSheet, [descRow], { origin: "A2" });

  // Rows 3+: Example data
  const exampleRows = buildExampleRows(scope);
  const exampleData = exampleRows.map((row) =>
    allColumns.map((col) => row[col] ?? ""),
  );
  XLSX.utils.sheet_add_aoa(templateSheet, exampleData, { origin: "A3" });

  // Column widths
  const colWidths = allColumns.map((col) => {
    const widthMap = {
      subject_name: 20,
      chapter_name: 25,
      topic_name: 25,
      type: 18,
      text: 60,
      option_a: 35,
      option_b: 35,
      option_c: 35,
      option_d: 35,
      correct_answer: 20,
      explanation: 50,
      difficulty: 12,
      positive_marks: 15,
      negative_marks: 15,
      time_estimate: 15,
      tags: 30,
    };
    return { wch: widthMap[col] || 20 };
  });
  templateSheet["!cols"] = colWidths;

  // Style header row (bold) - works in xlsx with cell styles
  allColumns.forEach((_, colIndex) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIndex });
    if (templateSheet[cellRef]) {
      templateSheet[cellRef].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "2563EB" } },
        alignment: { horizontal: "center" },
      };
    }
  });

  // Style description row
  allColumns.forEach((_, colIndex) => {
    const cellRef = XLSX.utils.encode_cell({ r: 1, c: colIndex });
    if (templateSheet[cellRef]) {
      templateSheet[cellRef].s = {
        font: { italic: true, color: { rgb: "64748B" } },
        fill: { fgColor: { rgb: "F8FAFC" } },
      };
    }
  });

  // ── Sheet 2: Guide ───────────────────────────────────
  const guideData = [
    ["iMockTest – Bulk Question Upload Guide"],
    [""],
    ["SCOPE: " + scope],
    [""],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["COLUMN REFERENCE"],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["Column", "Description", "Required", "Example"],
    ...allColumns.map((col) => [
      col,
      COLUMN_DESCRIPTIONS[col] || "",
      getColumnRequired(col, scope),
      getColumnExample(col),
    ]),
    [""],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["QUESTION TYPE REFERENCE"],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["Type", "Options Required", "correct_answer Format", "Example Answer"],
    ["MCQ", "option_a to option_d", "Single letter: A / B / C / D", "B"],
    [
      "MULTIPLE_CORRECT",
      "option_a to option_d",
      "Comma-separated: A,C or B,D",
      "A,C",
    ],
    ["INTEGER", "None (leave blank)", "Whole number only", "42"],
    ["NUMERICAL", "None (leave blank)", "Decimal number", "3.14"],
    [
      "ASSERTION_REASON",
      "Leave as default or blank",
      "Single letter: A / B / C / D",
      "A",
    ],
    [""],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["LATEX MATH SUPPORT"],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["Usage", "Syntax", "Example"],
    ["Inline math", "$...$", "The formula is $E = mc^2$"],
    ["Block math", "$$...$$", "$$\\int_0^\\pi \\sin x \\, dx = 2$$"],
    ["Superscript", "^", "$x^2 + y^2 = r^2$"],
    ["Subscript", "_", "$H_2O$ or $a_n$"],
    ["Fraction", "\\frac{}{}", "$\\frac{1}{2}mv^2$"],
    ["Square root", "\\sqrt{}", "$\\sqrt{b^2 - 4ac}$"],
    ["Greek letters", "\\alpha \\beta \\theta", "$\\alpha + \\beta = \\theta$"],
    [""],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["RULES & LIMITS"],
    ["━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"],
    ["• Maximum 500 rows per upload"],
    ["• Maximum file size: 5MB"],
    ["• Supported formats: .csv, .xlsx, .xls"],
    ["• Empty rows are automatically skipped"],
    ["• Duplicate questions (same text in same topic) are skipped"],
    [
      "• Names in subject_name / chapter_name / topic_name must match exactly (case-insensitive)",
    ],
    ["• Images are not supported in bulk upload"],
    ["• Tags: comma-separated lowercase strings"],
  ];

  const guideSheet = XLSX.utils.aoa_to_sheet(guideData);

  // Guide sheet column widths
  guideSheet["!cols"] = [{ wch: 25 }, { wch: 55 }, { wch: 12 }, { wch: 35 }];

  // ── Assemble workbook ────────────────────────────────
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, templateSheet, "Template");
  XLSX.utils.book_append_sheet(workbook, guideSheet, "Guide");

  return workbook;
}

// ==================== COLUMN HELPERS ====================

function getColumnRequired(col, scope) {
  const alwaysRequired = ["type", "text", "correct_answer"];
  const optionRequired = ["option_a", "option_b", "option_c", "option_d"];
  const scopeRequired = SCOPE_COLUMNS[scope];

  if (alwaysRequired.includes(col)) return "Yes";
  if (optionRequired.includes(col)) return "Yes (for MCQ/MULTIPLE_CORRECT)";
  if (scopeRequired.includes(col)) return "Yes";
  return "No (has default)";
}

function getColumnExample(col) {
  const examples = {
    subject_name: "Physics",
    chapter_name: "Laws of Motion",
    topic_name: "Newton's Laws",
    type: "MCQ",
    text: "What is $F = ma$?",
    option_a: "Force equals mass times velocity",
    option_b: "Force equals mass times acceleration",
    option_c: "Force equals mass times distance",
    option_d: "Force equals momentum",
    correct_answer: "B",
    explanation: "Newton's second law states $F = ma$",
    difficulty: "MEDIUM",
    positive_marks: "4",
    negative_marks: "1",
    time_estimate: "120",
    tags: "newtons-law,important",
  };
  return examples[col] || "";
}

// ==================== ROUTE HANDLER ====================

export async function GET(request) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope")?.toUpperCase();
    const format = searchParams.get("format")?.toLowerCase() || "xlsx";

    // ── Validate scope ───────────────────────────────
    const validScopes = ["EXAM", "SUBJECT", "CHAPTER", "TOPIC"];
    if (!scope || !validScopes.includes(scope)) {
      return NextResponse.json(
        {
          error: `Invalid scope. Must be one of: ${validScopes.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // ── Validate format ──────────────────────────────
    const validFormats = ["xlsx", "csv"];
    if (!validFormats.includes(format)) {
      return NextResponse.json(
        { error: "Format must be xlsx or csv" },
        { status: 400 },
      );
    }

    // ── Build workbook ───────────────────────────────
    const workbook = buildWorkbook(scope, format);

    // ── Generate file buffer ─────────────────────────
    if (format === "csv") {
      // CSV: only export Template sheet (no guide sheet support in CSV)
      const csvContent = XLSX.utils.sheet_to_csv(workbook.Sheets["Template"]);
      const buffer = Buffer.from(csvContent, "utf-8");

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="bulk-upload-template-${scope.toLowerCase()}.csv"`,
          "Content-Length": buffer.length.toString(),
        },
      });
    }

    // XLSX format
    const xlsxBuffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
      compression: true,
    });

    return new NextResponse(xlsxBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="bulk-upload-template-${scope.toLowerCase()}.xlsx"`,
        "Content-Length": xlsxBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Template download error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate template" },
      { status: 500 },
    );
  }
}
