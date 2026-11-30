
const MONTHS_UZ = Object.freeze([
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
]);

const TIME_ZONE = "Asia/Tashkent";

const DATE_PARTS_FORMATTER = new Intl.DateTimeFormat(
  "en-GB",
  {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }
);

// =========================================================
// FSOCIETY — COMMUNITY TREE DATE UTILITIES
// =========================================================
//
// Examples:
//
// 2026-11-29T18:26:00Z
//       -> 29 noyabr 2026, 23:26
//
// 2026-11-29T23:26:00+05:00
//       -> 29 noyabr 2026, 23:26
//
// Handles:
// - ISO date strings
// - Django timezone-aware datetimes
// - Date objects
// - Unix timestamps
// - Missing and invalid dates
//
// No locale-dependent month names.
// =========================================================

// =========================================================
// PARSE DATE
// =========================================================

export function parseCommunityTreeDate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : new Date(value.getTime());
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      return null;
    }

    const milliseconds =
      Math.abs(value) < 1e11
        ? value * 1000
        : value;

    const result = new Date(milliseconds);

    return Number.isNaN(result.getTime())
      ? null
      : result;
  }

  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();

  if (!text) {
    return null;
  }

  // Django values without a timezone are
  // interpreted as Uzbekistan local time.

  const naiveDateTime =
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?$/;

  const dateOnly =
    /^\d{4}-\d{2}-\d{2}$/;

  let normalized = text;

  if (naiveDateTime.test(text)) {
    normalized =
      text.replace(" ", "T") + "+05:00";
  } else if (dateOnly.test(text)) {
    normalized = `${text}T00:00:00+05:00`;
  }

  const result = new Date(normalized);

  return Number.isNaN(result.getTime())
    ? null
    : result;
}

// =========================================================
// GET UZBEKISTAN DATE PARTS
// =========================================================

export function getCommunityTreeDateParts(value) {
  const date = parseCommunityTreeDate(value);

  if (!date) {
    return null;
  }

  try {
    const parts = {};

    for (const part of DATE_PARTS_FORMATTER.formatToParts(date)) {
      if (part.type !== "literal") {
        parts[part.type] = part.value;
      }
    }

    const year = Number(parts.year);
    const month = Number(parts.month);
    const day = Number(parts.day);

    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      !Number.isInteger(day) ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    ) {
      return null;
    }

    return {
      year,
      month,
      day,
      hour: parts.hour || "00",
      minute: parts.minute || "00",
      monthName: MONTHS_UZ[month - 1],
    };
  } catch (_error) {
    return null;
  }
}

// =========================================================
// DATE: 29 noyabr 2026
// =========================================================

export function formatCommunityTreeDateShort(
  value,
  fallback = "Sana belgilanmagan"
) {
  const parts = getCommunityTreeDateParts(value);

  if (!parts) {
    return fallback;
  }

  return (
    `${parts.day} ${parts.monthName} ` +
    `${parts.year}`
  );
}

// =========================================================
// TIME: 23:26
// =========================================================

export function formatCommunityTreeTime(
  value,
  fallback = "--:--"
) {
  const parts = getCommunityTreeDateParts(value);

  if (!parts) {
    return fallback;
  }

  return `${parts.hour}:${parts.minute}`;
}

// =========================================================
// DATE + TIME: 29 noyabr 2026, 23:26
// =========================================================

export function formatCommunityTreeDateTime(
  value,
  fallback = "Sana belgilanmagan"
) {
  const parts = getCommunityTreeDateParts(value);

  if (!parts) {
    return fallback;
  }

  return (
    `${parts.day} ${parts.monthName} ${parts.year}, ` +
    `${parts.hour}:${parts.minute}`
  );
}

// =========================================================
// PRETTY DATE ALIASES
// =========================================================

export function formatCommunityTreeDate(value, fallback) {
  return formatCommunityTreeDateTime(
    value,
    fallback
  );
}

export function formatCommunityTreeDatePretty(value, fallback) {
  return formatCommunityTreeDateTime(
    value,
    fallback
  );
}

// =========================================================
// DATE RANGE
// =========================================================

export function formatCommunityTreeDateRange(
  start,
  end
) {
  return (
    `${formatCommunityTreeDateTime(start)} — ` +
    `${formatCommunityTreeDateTime(end)}`
  );
}
