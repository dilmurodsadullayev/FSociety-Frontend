
// =========================================================
// FSOCIETY — BIRTHDAY UTILITIES
// =========================================================
//
// Location:
// src/utils/birthdayUtils.js
//
// Exports:
//
// parseBirthdayDate
// formatBirthdayDate
// getDaysUntilBirthday
// getTurningAge
// formatDaysUntilBirthday
// getBirthdaySummary
//
// Features:
//
// - YYYY-MM-DD
// - ISO datetime
// - DD.MM.YYYY
// - DD/MM/YYYY
// - YYYY-MM-DD birth dates
// - Separate birth_day / birth_month
// - Leap year handling
// - Next birthday calculation
// - Uzbek month names
// - Asia/Tashkent calendar
// - Unknown age handled safely
//
// =========================================================

// =========================================================
// CONSTANTS
// =========================================================

const DAY_MS = 24 * 60 * 60 * 1000;

const DEFAULT_TIME_ZONE = "Asia/Tashkent";

const MONTHS = Object.freeze([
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

const BIRTH_DATE_FIELDS = [
  "birth_date",
  "birthday",
  "birthday_date",
  "birthdate",
  "date_of_birth",
  "dateOfBirth",
  "dob",
];

const NEXT_DATE_FIELDS = [
  "next_birthday",
  "next_birthday_date",
];

const REMAINING_DAY_FIELDS = [
  "days_until_birthday",
  "days_until_next_birthday",
  "days_to_birthday",
  "days_until",
  "days_left",
  "remaining_days",
  "days_remaining",
];

// =========================================================
// DATE VALIDATION
// =========================================================

function isLeapYear(year) {
  return (
    year % 4 === 0 &&
    (year % 100 !== 0 || year % 400 === 0)
  );
}

function isValidBirthdayParts(year, month, day) {
  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return false;
  }

  if (
    year !== null &&
    (
      !Number.isInteger(year) ||
      year < 100 ||
      year > 9999
    )
  ) {
    return false;
  }

  const validationYear = year ?? 2000;

  const daysInMonth = [
    31,
    isLeapYear(validationYear) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

// =========================================================
// PARSE RAW DATE
// =========================================================

function parseRawDate(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
    };
  }

  if (typeof value !== "string") {
    return null;
  }

  const input = value.trim();

  if (!input) {
    return null;
  }

  let year = null;
  let month = null;
  let day = null;

  // YYYY-MM-DD or ISO datetime

  const iso = input.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|[Tt\s])/
  );

  // DD.MM.YYYY or DD/MM/YYYY
  // Also supports DD.MM and DD/MM

  const dmy = input.match(
    /^(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?$/
  );

  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
    year = dmy[3] ? Number(dmy[3]) : null;
  } else {
    return null;
  }

  if (!isValidBirthdayParts(year, month, day)) {
    return null;
  }

  return { year, month, day };
}

// =========================================================
// PARSE USER BIRTHDAY
// =========================================================

export function parseBirthdayDate(value) {
  const direct = parseRawDate(value);

  if (direct) {
    return direct;
  }

  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return null;
  }

  // Already parsed object: { day, month, year }

  if (
    value.day !== undefined &&
    value.month !== undefined
  ) {
    const day = Number(value.day);
    const month = Number(value.month);

    const year =
      value.year === undefined ||
      value.year === null
        ? null
        : Number(value.year);

    if (isValidBirthdayParts(year, month, day)) {
      return { year, month, day };
    }
  }

  // Prefer original birth date.
  // Its year is required to calculate age.

  for (const field of BIRTH_DATE_FIELDS) {
    const parsed = parseRawDate(value[field]);

    if (parsed) {
      return parsed;
    }
  }

  // Support separate day / month / year fields.

  const day = Number(
    value.birth_day ??
    value.birthday_day
  );

  const month = Number(
    value.birth_month ??
    value.birthday_month
  );

  const rawYear =
    value.birth_year ??
    value.birthday_year;

  const year =
    rawYear === undefined ||
    rawYear === null ||
    rawYear === ""
      ? null
      : Number(rawYear);

  if (isValidBirthdayParts(year, month, day)) {
    return { year, month, day };
  }

  // Backend may only provide the next occurrence.
  // Its year is NOT the user's birth year.

  for (const field of NEXT_DATE_FIELDS) {
    const parsed = parseRawDate(value[field]);

    if (parsed) {
      return {
        year: null,
        month: parsed.month,
        day: parsed.day,
      };
    }
  }

  return null;
}

// =========================================================
// FORMAT BIRTHDAY DATE
// =========================================================

export function formatBirthdayDate(value) {
  const birthday = parseBirthdayDate(value);

  if (!birthday) {
    return "Sana ko‘rsatilmagan";
  }

  return `${birthday.day}-${MONTHS[birthday.month - 1]}`;
}

// =========================================================
// TODAY IN TARGET TIME ZONE
// =========================================================

function getTodayParts(
  now = new Date(),
  timeZone = DEFAULT_TIME_ZONE
) {
  const date =
    now instanceof Date &&
    !Number.isNaN(now.getTime())
      ? now
      : new Date();

  const formatter = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }
  );

  const parts = formatter.formatToParts(date);

  const getPart = (type) =>
    Number(
      parts.find((part) => part.type === type)?.value
    );

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  };
}

// =========================================================
// NEXT BIRTHDAY OCCURRENCE
// =========================================================

function getNextOccurrence(birthday, today) {
  if (!birthday) {
    return null;
  }

  const todayUTC = Date.UTC(
    today.year,
    today.month - 1,
    today.day
  );

  let year = today.year;

  // February 29 is observed on February 28
  // in non-leap years. The original birth date
  // remains February 29.

  const occurrenceDay = (targetYear) => {
    if (
      birthday.month === 2 &&
      birthday.day === 29 &&
      !isLeapYear(targetYear)
    ) {
      return 28;
    }

    return birthday.day;
  };

  let day = occurrenceDay(year);

  let targetUTC = Date.UTC(
    year,
    birthday.month - 1,
    day
  );

  if (targetUTC < todayUTC) {
    year += 1;

    day = occurrenceDay(year);

    targetUTC = Date.UTC(
      year,
      birthday.month - 1,
      day
    );
  }

  const daysRemaining = Math.round(
    (targetUTC - todayUTC) / DAY_MS
  );

  return {
    year,
    month: birthday.month,
    day,
    daysRemaining,
  };
}

// =========================================================
// BACKEND REMAINING DAYS FALLBACK
// =========================================================

function getBackendRemainingDays(user) {
  if (
    !user ||
    typeof user !== "object" ||
    user instanceof Date
  ) {
    return null;
  }

  for (const field of REMAINING_DAY_FIELDS) {
    const raw = user[field];

    if (
      raw === null ||
      raw === undefined ||
      raw === ""
    ) {
      continue;
    }

    const days = Number(raw);

    if (
      Number.isInteger(days) &&
      days >= 0 &&
      days <= 366
    ) {
      return days;
    }
  }

  return null;
}

// =========================================================
// REMAINING DAYS LABEL
// =========================================================

export function formatDaysUntilBirthday(days) {
  if (
    !Number.isInteger(days) ||
    days < 0
  ) {
    return "—";
  }

  if (days === 0) {
    return "Bugun!";
  }

  if (days === 1) {
    return "Ertaga";
  }

  return `${days} kun qoldi`;
}

// =========================================================
// BIRTHDAY SUMMARY
// =========================================================
//
// Returns:
//
// {
//   dateLabel: "12-may",
//   daysRemaining: 161,
//   daysLabel: "161 kun qoldi",
//   turningAge: 23,
//   ageLabel: "23 yoshga to‘ladi",
//   isToday: false
// }
//
// If birth year is missing:
// turningAge = null
//
// =========================================================

export function getBirthdaySummary(
  userOrDate,
  {
    now = new Date(),
    timeZone = DEFAULT_TIME_ZONE,
  } = {}
) {
  const birthday =
    parseBirthdayDate(userOrDate);

  const today = getTodayParts(
    now,
    timeZone
  );

  const next = getNextOccurrence(
    birthday,
    today
  );

  const backendDays =
    getBackendRemainingDays(userOrDate);

  const daysRemaining =
    next?.daysRemaining ??
    backendDays;

  let turningAge = null;

  if (
    birthday?.year !== null &&
    birthday?.year !== undefined &&
    next
  ) {
    const age =
      next.year - birthday.year;

    if (age >= 0) {
      turningAge = age;
    }
  }

  return {
    dateLabel: formatBirthdayDate(
      userOrDate
    ),

    daysRemaining,

    daysLabel:
      formatDaysUntilBirthday(
        daysRemaining
      ),

    turningAge,

    ageLabel:
      turningAge === null
        ? "Yoshi ko‘rsatilmagan"
        : `${turningAge} yoshga to‘ladi`,

    isToday: daysRemaining === 0,
  };
}

// =========================================================
// DAYS UNTIL BIRTHDAY
// =========================================================

export function getDaysUntilBirthday(
  userOrDate,
  options
) {
  return getBirthdaySummary(
    userOrDate,
    options
  ).daysRemaining;
}

// =========================================================
// TURNING AGE
// =========================================================

export function getTurningAge(
  userOrDate,
  options
) {
  return getBirthdaySummary(
    userOrDate,
    options
  ).turningAge;
}
