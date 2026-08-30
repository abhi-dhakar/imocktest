import { db } from "./db.js";

/**
 * Generates the next sequential roll number in format:
 * IMT{YY}-{SEQUENCE} (e.g. IMT26-0000001)
 *
 * Structure:
 * IMT  26   0000001
 * │    │    └── 7-digit unique student sequence (padded with zeros)
 * │    └─────── 2-digit registration year (e.g. 2026 -> 26)
 * └──────────── iMockTest prefix
 *
 * @param {Date | number | string} [dateOrYear=new Date()] - Registration date or 2/4 digit year
 * @returns {Promise<string>}
 */
export async function generateRollNo(dateOrYear = new Date()) {
  let yearDigits;

  if (dateOrYear instanceof Date) {
    yearDigits = dateOrYear.getFullYear().toString().slice(-2);
  } else if (typeof dateOrYear === "number" || typeof dateOrYear === "string") {
    const yrStr = String(dateOrYear).trim();
    yearDigits = yrStr.length === 4 ? yrStr.slice(-2) : yrStr.slice(-2).padStart(2, "0");
  } else {
    yearDigits = new Date().getFullYear().toString().slice(-2);
  }

  const prefix = `IMT${yearDigits}-`;

  // Find the user with the highest roll number for this prefix
  const latestUser = await db.user.findFirst({
    where: {
      rollNo: {
        startsWith: prefix,
      },
    },
    orderBy: {
      rollNo: "desc",
    },
    select: {
      rollNo: true,
    },
  });

  let nextSequence = 1;

  if (latestUser?.rollNo) {
    const parts = latestUser.rollNo.split("-");
    if (parts.length === 2) {
      const parsedSeq = parseInt(parts[1], 10);
      if (!isNaN(parsedSeq) && parsedSeq >= 1) {
        nextSequence = parsedSeq + 1;
      }
    }
  }

  const paddedSeq = String(nextSequence).padStart(7, "0");
  return `${prefix}${paddedSeq}`;
}

/**
 * Validates whether a roll number matches the IMT standard format: IMT{YY}-{7 digits}
 * Example: IMT26-0000001
 *
 * @param {string} rollNo
 * @returns {boolean}
 */
export function isValidRollNo(rollNo) {
  if (!rollNo || typeof rollNo !== "string") return false;
  return /^IMT\d{2}-\d{7}$/.test(rollNo.trim().toUpperCase());
}

/**
 * Formats a sequence number and year into standard IMT roll number format
 *
 * @param {number|string} sequence - Number e.g. 1, 2, 42
 * @param {number|string} [year=new Date().getFullYear()] - 2 or 4 digit year
 * @returns {string} e.g. "IMT26-0000001"
 */
export function formatRollNo(sequence, year = new Date().getFullYear()) {
  const yrStr = String(year).trim();
  const yearDigits = yrStr.length === 4 ? yrStr.slice(-2) : yrStr.slice(-2).padStart(2, "0");
  const parsedSeq = parseInt(sequence, 10) || 1;
  const paddedSeq = String(parsedSeq).padStart(7, "0");
  return `IMT${yearDigits}-${paddedSeq}`;
}
