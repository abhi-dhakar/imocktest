export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import * as XLSX from "xlsx";

// ==================== CONSTANTS ====================

const VALID_TYPES = [
  "MCQ",
  "MULTIPLE_CORRECT",
  "INTEGER",
  "NUMERICAL",
  "MATCH_THE_FOLLOWING",
  "ASSERTION_REASON",
  "CASE_STUDY",
];

const VALID_DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];

const VALID_SCOPES = ["EXAM", "SUBJECT", "CHAPTER", "TOPIC"];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_ROWS = 500;

// ==================== HELPERS ====================

// Normalize text for duplicate comparison
function normalizeText(text) {
  return text?.toString().trim().toLowerCase().replace(/\s+/g, " ") || "";
}

// Normalize enum values (case-insensitive)
function normalizeEnum(value, validValues) {
  if (!value) return null;
  const upper = value.toString().trim().toUpperCase();
  return validValues.includes(upper) ? upper : null;
}

// Parse correct_answer from CSV string based on question type
function parseAnswerLetters(answer) {
  const cleaned = answer.toString().trim().toUpperCase().replace(/\s+/g, "");

  if (/[,;|]/.test(cleaned)) {
    return cleaned.split(/[,;|]+/).filter(Boolean);
  }

  // Allows "AC" as A,C for MULTIPLE_CORRECT
  return cleaned.split("").filter(Boolean);
}

function parseCorrectAnswer(rawAnswer, type, optionsCount = 4) {
  if (rawAnswer === undefined || rawAnswer === null || rawAnswer === "") {
    return { value: null, error: "correct_answer is required" };
  }

  const answer = rawAnswer.toString().trim();

  const letterToIndex = {
    A: 0,
    B: 1,
    C: 2,
    D: 3,
    E: 4,
    F: 5,
  };

  switch (type) {
    case "MCQ":
    case "ASSERTION_REASON": {
      const upper = answer.toUpperCase();

      if (upper.length !== 1 || letterToIndex[upper] === undefined) {
        return {
          value: null,
          error: `correct_answer must be a single letter like A, B, C, or D for ${type}`,
        };
      }

      const index = letterToIndex[upper];

      if (index >= optionsCount) {
        return {
          value: null,
          error: `correct_answer "${upper}" does not match available options`,
        };
      }

      return { value: index, error: null };
    }

    case "MULTIPLE_CORRECT": {
      const letters = parseAnswerLetters(answer);
      const indices = [];

      for (const letter of letters) {
        if (letterToIndex[letter] === undefined) {
          return {
            value: null,
            error: `Invalid answer letter "${letter}" in MULTIPLE_CORRECT`,
          };
        }

        const index = letterToIndex[letter];

        if (index >= optionsCount) {
          return {
            value: null,
            error: `Answer letter "${letter}" does not match available options`,
          };
        }

        indices.push(index);
      }

      const uniqueIndices = [...new Set(indices)].sort((a, b) => a - b);

      if (uniqueIndices.length === 0) {
        return {
          value: null,
          error: "MULTIPLE_CORRECT requires at least one correct answer",
        };
      }

      return { value: uniqueIndices, error: null };
    }

    case "INTEGER": {
      if (!/^-?\d+$/.test(answer)) {
        return {
          value: null,
          error: "correct_answer must be a whole number for INTEGER type",
        };
      }

      return { value: answer, error: null };
    }

    case "NUMERICAL": {
      const num = Number(answer);

      if (!Number.isFinite(num)) {
        return {
          value: null,
          error: "correct_answer must be a valid number for NUMERICAL type",
        };
      }

      return { value: answer, error: null };
    }

    case "MATCH_THE_FOLLOWING":
    case "CASE_STUDY": {
      return {
        value: null,
        error: `${type} is not supported in bulk upload yet`,
      };
    }

    default:
      return {
        value: null,
        error: `Unknown question type: ${type}`,
      };
  }
}

// Parse options from row based on type
function parseOptions(row, type) {
  switch (type) {
    case "MCQ":
    case "MULTIPLE_CORRECT": {
      const options = [
        row.option_a?.toString().trim() || "",
        row.option_b?.toString().trim() || "",
        row.option_c?.toString().trim() || "",
        row.option_d?.toString().trim() || "",
      ];
      // Optional extra options
      if (row.option_e?.toString().trim()) {
        options.push(row.option_e.toString().trim());
      }
      if (row.option_f?.toString().trim()) {
        options.push(row.option_f.toString().trim());
      }
      return { value: options, error: null };
    }

    case "ASSERTION_REASON": {
      // Fixed options - use defaults, no need in CSV
      return {
        value: [
          "Both A and R are true and R is the correct explanation of A",
          "Both A and R are true but R is NOT the correct explanation of A",
          "A is true but R is false",
          "A is false but R is true",
        ],
        error: null,
      };
    }

    case "INTEGER":
    case "NUMERICAL": {
      return { value: null, error: null };
    }

    case "MATCH_THE_FOLLOWING":
    case "CASE_STUDY": {
      return {
        value: null,
        error: `${type} is not supported in bulk upload yet`,
      };
    }

    default:
      return { value: null, error: null };
  }
}

// Parse tags from comma-separated string
function parseTags(rawTags) {
  if (!rawTags) return [];
  return rawTags
    .toString()
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

// Parse and validate a single row
function validateRow(row, rowIndex, scope, resolvedTopicId = null) {
  const errors = [];
  const warnings = [];

  // ── Text ──────────────────────────────────────────────
  const text = row.text?.toString().trim();
  if (!text) {
    errors.push("text is required");
  } else if (text.length > 5000) {
    errors.push("text exceeds 5000 characters");
  }

  // ── Type ──────────────────────────────────────────────
  const type = normalizeEnum(row.type, VALID_TYPES);
  if (!type) {
    errors.push(`Invalid type "${row.type}". Valid: ${VALID_TYPES.join(", ")}`);
  }

  // ── Scope-based name fields ───────────────────────────
  const topicName =
    ["CHAPTER", "SUBJECT", "EXAM"].includes(scope) && !resolvedTopicId
      ? row.topic_name?.toString().trim()
      : null;
  const chapterName =
    ["SUBJECT", "EXAM"].includes(scope) && !resolvedTopicId
      ? row.chapter_name?.toString().trim()
      : null;
  const subjectName =
    scope === "EXAM" && !resolvedTopicId
      ? row.subject_name?.toString().trim()
      : null;

  if (scope === "CHAPTER" && !topicName && !resolvedTopicId) {
    errors.push("topic_name is required for CHAPTER scope");
  }
  if (scope === "SUBJECT") {
    if (!chapterName && !resolvedTopicId)
      errors.push("chapter_name is required for SUBJECT scope");
    if (!topicName && !resolvedTopicId)
      errors.push("topic_name is required for SUBJECT scope");
  }
  if (scope === "EXAM") {
    if (!subjectName && !resolvedTopicId)
      errors.push("subject_name is required for EXAM scope");
    if (!chapterName && !resolvedTopicId)
      errors.push("chapter_name is required for EXAM scope");
    if (!topicName && !resolvedTopicId)
      errors.push("topic_name is required for EXAM scope");
  }

  // ── Options & correctAnswer (only if type is valid) ───
  let options = null;
  let correctAnswer = null;

  if (type) {
    const optionsResult = parseOptions(row, type);
    if (optionsResult.error) {
      errors.push(optionsResult.error);
    } else {
      options = optionsResult.value;

      // Validate options are filled for option-based types
      if (["MCQ", "MULTIPLE_CORRECT"].includes(type)) {
        const emptyOptions = options
          .slice(0, 4)
          .filter((o) => !o.trim()).length;
        if (emptyOptions > 0) {
          errors.push(
            `option_a, option_b, option_c, option_d are all required for ${type}`,
          );
        }
      }
    }

   const answerResult = parseCorrectAnswer(
     row.correct_answer,
     type,
     Array.isArray(options) ? options.length : 4,
   );
    if (answerResult.error) {
      errors.push(answerResult.error);
    } else {
      correctAnswer = answerResult.value;
    }
  }

  // ── Difficulty ────────────────────────────────────────
  const difficulty = row.difficulty
    ? normalizeEnum(row.difficulty, VALID_DIFFICULTIES) || "MEDIUM"
    : "MEDIUM";

  if (row.difficulty && !normalizeEnum(row.difficulty, VALID_DIFFICULTIES)) {
    warnings.push(
      `Invalid difficulty "${row.difficulty}", defaulting to MEDIUM`,
    );
  }

  // ── Marks & Time ──────────────────────────────────────
  const positiveMarks =
    row.positive_marks !== undefined && row.positive_marks !== ""
      ? parseFloat(row.positive_marks)
      : 4;
  const negativeMarks =
    row.negative_marks !== undefined && row.negative_marks !== ""
      ? parseFloat(row.negative_marks)
      : 1;
  const timeEstimate =
    row.time_estimate !== undefined && row.time_estimate !== ""
      ? parseInt(row.time_estimate, 10)
      : 120;

  if (isNaN(positiveMarks) || positiveMarks < 0) {
    errors.push("positive_marks must be a non-negative number");
  }
  if (isNaN(negativeMarks) || negativeMarks < 0) {
    errors.push("negative_marks must be a non-negative number");
  }
  if (isNaN(timeEstimate) || timeEstimate < 0) {
    errors.push("time_estimate must be a non-negative integer (seconds)");
  }

  // ── Tags ──────────────────────────────────────────────
  const tags = parseTags(row.tags);

  // ── Explanation ───────────────────────────────────────
  const explanation = row.explanation?.toString().trim() || null;

  return {
    rowIndex,
    isValid: errors.length === 0,
    errors,
    warnings,
    parsed: {
      text,
      type,
      options,
      correctAnswer,
      explanation,
      difficulty,
      positiveMarks: isNaN(positiveMarks) ? 4 : positiveMarks,
      negativeMarks: isNaN(negativeMarks) ? 1 : negativeMarks,
      timeEstimate: isNaN(timeEstimate) ? 120 : timeEstimate,
      tags,
      images: [], // bulk upload doesn't support images
      // scope resolution fields (used later)
      _topicName: topicName,
      _chapterName: chapterName,
      _subjectName: subjectName,
      _resolvedTopicId: resolvedTopicId,
    },
  };
}

// Parse file buffer to array of row objects
function parseFileToRows(buffer, filename) {
  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const rawRows = XLSX.utils.sheet_to_json(sheet, {
      defval: "",
      raw: false,
      blankrows: false,
    });

    const rows = rawRows
      .map(normalizeRowKeys)
      .filter((row) => !isEmptyRow(row))
      .filter((row) => !isInstructionRow(row));

    return { rows, error: null };
  } catch (err) {
    return {
      rows: [],
      error: `Failed to parse file: ${err.message}`,
    };
  }
}

// Resolve topicId from name path based on scope
async function resolveTopicIds(validatedRows, scope, scopeIds) {
  // For TOPIC scope – all rows use same topicId
  if (scope === "TOPIC") {
    return validatedRows.map((vr) => ({
      ...vr,
      parsed: { ...vr.parsed, _resolvedTopicId: scopeIds.topicId },
    }));
  }

  // For other scopes – build lookup maps from DB
  // Fetch all topics under the scope with their full path
  let whereClause = {};

  if (scope === "CHAPTER") {
    whereClause = { chapterId: scopeIds.chapterId };
  } else if (scope === "SUBJECT") {
    whereClause = { chapter: { subjectId: scopeIds.subjectId } };
  } else if (scope === "EXAM") {
    whereClause = {
      chapter: { subject: { examId: scopeIds.examId } },
    };
  }

  const allTopics = await db.topic.findMany({
    where: whereClause,
    include: {
      chapter: {
        include: {
          subject: true,
        },
      },
    },
  });

  // Build lookup: normalized path → topicId
  // Key format depends on scope
  const topicLookup = new Map();

  for (const topic of allTopics) {
    const topicKey = normalizeText(topic.name);
    const chapterKey = normalizeText(topic.chapter.name);
    const subjectKey = normalizeText(topic.chapter.subject.name);

    if (scope === "CHAPTER") {
      // Key: topicName
      topicLookup.set(topicKey, topic.id);
    } else if (scope === "SUBJECT") {
      // Key: chapterName|topicName
      topicLookup.set(`${chapterKey}|${topicKey}`, topic.id);
    } else if (scope === "EXAM") {
      // Key: subjectName|chapterName|topicName
      topicLookup.set(`${subjectKey}|${chapterKey}|${topicKey}`, topic.id);
    }
  }

  // Resolve each row
  return validatedRows.map((vr) => {
    if (!vr.isValid) return vr; // skip already errored rows

    const { _topicName, _chapterName, _subjectName } = vr.parsed;
    let lookupKey = "";

    if (scope === "CHAPTER") {
      lookupKey = normalizeText(_topicName);
    } else if (scope === "SUBJECT") {
      lookupKey = `${normalizeText(_chapterName)}|${normalizeText(_topicName)}`;
    } else if (scope === "EXAM") {
      lookupKey = `${normalizeText(_subjectName)}|${normalizeText(_chapterName)}|${normalizeText(_topicName)}`;
    }

    const resolvedTopicId = topicLookup.get(lookupKey);

    if (!resolvedTopicId) {
      return {
        ...vr,
        isValid: false,
        errors: [
          ...vr.errors,
          `Could not find topic "${_topicName}"${_chapterName ? ` in chapter "${_chapterName}"` : ""}${_subjectName ? ` in subject "${_subjectName}"` : ""}`,
        ],
      };
    }

    return {
      ...vr,
      parsed: { ...vr.parsed, _resolvedTopicId: resolvedTopicId },
    };
  });
}

// Detect duplicates within the uploaded file
function detectIntraFileDuplicates(validatedRows) {
  const seen = new Map(); // "normalizedText|topicId" → first rowIndex

  return validatedRows.map((vr) => {
    if (!vr.isValid) return vr;

    const key = `${normalizeText(vr.parsed.text)}|${vr.parsed._resolvedTopicId}`;

    if (seen.has(key)) {
      return {
        ...vr,
        isValid: false,
        isDuplicate: true,
        errors: [
          ...vr.errors,
          `Duplicate of row ${seen.get(key)} in this file`,
        ],
      };
    }

    seen.set(key, vr.rowIndex);
    return vr;
  });
}

// Detect duplicates against existing DB questions
async function detectDbDuplicates(validatedRows) {
  // Group valid rows by topicId
  const topicIds = [
    ...new Set(
      validatedRows
        .filter((vr) => vr.isValid)
        .map((vr) => vr.parsed._resolvedTopicId)
        .filter(Boolean),
    ),
  ];

  if (topicIds.length === 0) return validatedRows;

  // Fetch all existing questions for these topics
  const existingQuestions = await db.question.findMany({
    where: {
      topicId: { in: topicIds },
      isActive: true,
    },
    select: {
      text: true,
      topicId: true,
    },
  });

  // Build lookup set: "normalizedText|topicId"
  const existingSet = new Set(
    existingQuestions.map((q) => `${normalizeText(q.text)}|${q.topicId}`),
  );

  return validatedRows.map((vr) => {
    if (!vr.isValid) return vr;

    const key = `${normalizeText(vr.parsed.text)}|${vr.parsed._resolvedTopicId}`;

    if (existingSet.has(key)) {
      return {
        ...vr,
        isValid: false,
        isDuplicate: true,
        errors: [...vr.errors, "Already exists in the database for this topic"],
      };
    }

    return vr;
  });
}

function normalizeHeaderKey(key) {
  return key
    ?.toString()
    .replace(/^\uFEFF/, "") // remove BOM from CSV headers
    .trim()
    .toLowerCase()
    .replace(/[^\w]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeRowKeys(row) {
  const normalized = {};

  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = normalizeHeaderKey(key);

    if (!normalizedKey) continue;

    normalized[normalizedKey] = value;
  }

  return normalized;
}

function isEmptyRow(row) {
  return Object.values(row).every(
    (value) =>
      value === null || value === undefined || value.toString().trim() === "",
  );
}

function isInstructionRow(row) {
  const typeValue = normalizeText(row.type);
  const textValue = normalizeText(row.text);

  return (
    typeValue.includes("question type") ||
    textValue.includes("full question text") ||
    typeValue === "type" ||
    textValue === "text"
  );
}

async function validateScopeEntity(scope, ids) {
  const { examId, subjectId, chapterId, topicId } = ids;

  if (scope === "EXAM") {
    const exam = await db.exam.findUnique({
      where: { id: examId },
      select: { id: true },
    });

    if (!exam) return "Selected exam does not exist";
  }

  if (scope === "SUBJECT") {
    const subject = await db.subject.findUnique({
      where: { id: subjectId },
      select: {
        id: true,
        examId: true,
      },
    });

    if (!subject) return "Selected subject does not exist";

    if (examId && subject.examId !== examId) {
      return "Selected subject does not belong to selected exam";
    }
  }

  if (scope === "CHAPTER") {
    const chapter = await db.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        subjectId: true,
        subject: {
          select: {
            examId: true,
          },
        },
      },
    });

    if (!chapter) return "Selected chapter does not exist";

    if (subjectId && chapter.subjectId !== subjectId) {
      return "Selected chapter does not belong to selected subject";
    }

    if (examId && chapter.subject.examId !== examId) {
      return "Selected chapter does not belong to selected exam";
    }
  }

  if (scope === "TOPIC") {
    const topic = await db.topic.findUnique({
      where: { id: topicId },
      select: {
        id: true,
        chapterId: true,
        chapter: {
          select: {
            subjectId: true,
            subject: {
              select: {
                examId: true,
              },
            },
          },
        },
      },
    });

    if (!topic) return "Selected topic does not exist";

    if (chapterId && topic.chapterId !== chapterId) {
      return "Selected topic does not belong to selected chapter";
    }

    if (subjectId && topic.chapter.subjectId !== subjectId) {
      return "Selected topic does not belong to selected subject";
    }

    if (examId && topic.chapter.subject.examId !== examId) {
      return "Selected topic does not belong to selected exam";
    }
  }

  return null;
}
// ==================== MAIN HANDLER ====================

export async function POST(request) {
  try {
    await requireAdmin();

    // ── Parse multipart form data ──────────────────────
    const formData = await request.formData();
    const dryRun = formData.get("dryRun")?.toString() === "true";
    const file = formData.get("file");
    const scope = formData.get("scope")?.toString().toUpperCase();
    const examId = formData.get("examId")?.toString() || null;
    const subjectId = formData.get("subjectId")?.toString() || null;
    const chapterId = formData.get("chapterId")?.toString() || null;
    const topicId = formData.get("topicId")?.toString() || null;

    // ── Validate scope ─────────────────────────────────
    if (!scope || !VALID_SCOPES.includes(scope)) {
      return NextResponse.json(
        {
          error: `Invalid scope. Must be one of: ${VALID_SCOPES.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // ── Validate required scope IDs ────────────────────
    const scopeValidation = {
      TOPIC: !topicId ? "topicId is required for TOPIC scope" : null,
      CHAPTER: !chapterId ? "chapterId is required for CHAPTER scope" : null,
      SUBJECT: !subjectId ? "subjectId is required for SUBJECT scope" : null,
      EXAM: !examId ? "examId is required for EXAM scope" : null,
    };

    const scopeError = scopeValidation[scope];
    if (scopeError) {
      return NextResponse.json({ error: scopeError }, { status: 400 });
    }

    const entityError = await validateScopeEntity(scope, {
      examId,
      subjectId,
      chapterId,
      topicId,
    });

    if (entityError) {
      return NextResponse.json({ error: entityError }, { status: 400 });
    }

    // ── Validate file ──────────────────────────────────
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const filename = file.name?.toLowerCase() || "";
    const isValidFormat =
      filename.endsWith(".csv") ||
      filename.endsWith(".xlsx") ||
      filename.endsWith(".xls");

    if (!isValidFormat) {
      return NextResponse.json(
        { error: "File must be .csv, .xlsx, or .xls" },
        { status: 400 },
      );
    }

    // ── Check file size ────────────────────────────────
    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 5MB limit" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(arrayBuffer);

    // ── Parse file ─────────────────────────────────────
    const { rows, error: parseError } = parseFileToRows(buffer, filename);

    if (parseError) {
      return NextResponse.json({ error: parseError }, { status: 400 });
    }

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "File is empty or has no data rows" },
        { status: 400 },
      );
    }

    if (rows.length > MAX_ROWS) {
      return NextResponse.json(
        {
          error: `File has ${rows.length} rows. Maximum allowed is ${MAX_ROWS} rows per upload`,
        },
        { status: 400 },
      );
    }

    // ── Validate each row ──────────────────────────────
    const scopeIds = { examId, subjectId, chapterId, topicId };

    let validatedRows = rows.map((row, index) =>
      validateRow(
        row,
        index + 2, // +2 because row 1 = header, data starts at row 2
        scope,
        scope === "TOPIC" ? topicId : null,
      ),
    );

    // ── Resolve topicIds for non-TOPIC scopes ──────────
    validatedRows = await resolveTopicIds(validatedRows, scope, scopeIds);

    // ── Intra-file duplicate detection ─────────────────
    validatedRows = detectIntraFileDuplicates(validatedRows);

    // ── DB duplicate detection ─────────────────────────
    validatedRows = await detectDbDuplicates(validatedRows);

    // ── Separate results ───────────────────────────────
    const toInsert = validatedRows.filter(
      (vr) => vr.isValid && !vr.isDuplicate,
    );
    const duplicates = validatedRows.filter((vr) => vr.isDuplicate);
    const errors = validatedRows.filter((vr) => !vr.isValid && !vr.isDuplicate);

    const previewRows = toInsert.map((vr) => ({
      row: vr.rowIndex,
      id: null,
      text:
        vr.parsed.text?.substring(0, 80) +
        (vr.parsed.text?.length > 80 ? "..." : ""),
      type: vr.parsed.type,
    }));

    if (dryRun) {
      return NextResponse.json({
        success: true,
        dryRun: true,
        summary: {
          total: rows.length,
          valid: toInsert.length,
          inserted: 0,
          duplicates: duplicates.length,
          errors: errors.length,
        },
        inserted: previewRows,
        duplicates: duplicates.map((vr) => ({
          row: vr.rowIndex,
          text:
            vr.parsed.text?.substring(0, 80) +
            (vr.parsed.text?.length > 80 ? "..." : ""),
          reasons: vr.errors,
        })),
        errors: errors.map((vr) => ({
          row: vr.rowIndex,
          text:
            vr.parsed.text?.substring(0, 80) +
            (vr.parsed.text?.length > 80 ? "..." : ""),
          reasons: vr.errors,
          warnings: vr.warnings,
        })),
      });
    }

    // ── Bulk insert in transaction ─────────────────────
    let insertedQuestions = [];

    if (toInsert.length > 0) {
      insertedQuestions = await db.$transaction(async (tx) => {
        const created = [];

        for (const vr of toInsert) {
          const { parsed } = vr;
          const question = await tx.question.create({
            data: {
              text: parsed.text,
              type: parsed.type,
              options: parsed.options ?? undefined,
              correctAnswer: parsed.correctAnswer,
              explanation: parsed.explanation,
              difficulty: parsed.difficulty,
              positiveMarks: parsed.positiveMarks,
              negativeMarks: parsed.negativeMarks,
              timeEstimate: parsed.timeEstimate,
              tags: parsed.tags,
              images: [],
              topicId: parsed._resolvedTopicId,
              isActive: true,
            },
            select: {
              id: true,
              text: true,
              type: true,
              topicId: true,
            },
          });
          created.push({ rowIndex: vr.rowIndex, ...question });
        }

        return created;
      });
    }

    // ── Build response ─────────────────────────────────
    return NextResponse.json({
      success: true,
      summary: {
        total: rows.length,
        inserted: insertedQuestions.length,
        duplicates: duplicates.length,
        errors: errors.length,
      },
      inserted: insertedQuestions.map((q) => ({
        row: q.rowIndex,
        id: q.id,
        text: q.text?.substring(0, 80) + (q.text?.length > 80 ? "..." : ""),
        type: q.type,
      })),
      duplicates: duplicates.map((vr) => ({
        row: vr.rowIndex,
        text:
          vr.parsed.text?.substring(0, 80) +
          (vr.parsed.text?.length > 80 ? "..." : ""),
        reasons: vr.errors,
      })),
      errors: errors.map((vr) => ({
        row: vr.rowIndex,
        text:
          vr.parsed.text?.substring(0, 80) +
          (vr.parsed.text?.length > 80 ? "..." : ""),
        reasons: vr.errors,
        warnings: vr.warnings,
      })),
    });
  } catch (error) {
    console.error("Bulk upload error:", error);
    return NextResponse.json(
      { error: error.message || "Bulk upload failed" },
      { status: 500 },
    );
  }
}
