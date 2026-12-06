// src/utils/assignments/assignmentFormatters.js

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
} from "../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — ASSIGNMENT FORMATTERS
// =========================================================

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

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

const dateFormatter =
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "numeric",
        year: "numeric",

        hour: "2-digit",
        minute: "2-digit",

        hourCycle: "h23",

        timeZone: "Asia/Tashkent",
    });


// =========================================================
// DIFFICULTY LABELS
// =========================================================

const DIFFICULTY_LABELS = Object.freeze({
    [ASSIGNMENT_DIFFICULTY.EASY]: "Oson",

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: "O‘rta",

    [ASSIGNMENT_DIFFICULTY.HARD]: "Qiyin",
});


// =========================================================
// STATUS LABELS
// =========================================================

const STATUS_LABELS = Object.freeze({
    [ASSIGNMENT_STATUS.DRAFT]: "Qoralama",

    [ASSIGNMENT_STATUS.PUBLISHED]: "E’lon qilingan",

    [ASSIGNMENT_STATUS.CLOSED]: "Yopilgan",

    [ASSIGNMENT_STATUS.ARCHIVED]: "Arxivlangan",
});


// =========================================================
// NORMALIZE TEXT
// =========================================================

export const getAssignmentText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


// =========================================================
// CATALOG NAME
// =========================================================

export const getAssignmentCatalogName = (value) => {
    if (typeof value === "string") {
        return value.trim();
    }

    return getAssignmentText(value?.name);
};


// =========================================================
// MISSION ID
// =========================================================

export const formatAssignmentMissionId = (id) => {
    if (
        id === null ||
        id === undefined ||
        !/^[1-9]\d*$/.test(String(id))
    ) {
        return null;
    }

    return String(id).padStart(3, "0");
};


// =========================================================
// DIFFICULTY
// =========================================================

export const getAssignmentDifficultyLabel = (
    difficulty,
    display
) => {
    return (
        getAssignmentText(display) ||
        DIFFICULTY_LABELS[difficulty] ||
        ""
    );
};


// =========================================================
// STATUS
// =========================================================

export const getAssignmentStatusLabel = (
    status,
    display
) => {
    return (
        getAssignmentText(display) ||
        STATUS_LABELS[status] ||
        ""
    );
};


// =========================================================
// MENTOR USERNAME
// =========================================================

export const getAssignmentMentorUsername = (
    assignment
) => {
    return getAssignmentText(
        assignment?.created_by?.username
    ).replace(/^@+/, "");
};


// =========================================================
// NUMBER FORMATTER
// =========================================================

export const formatAssignmentNumber = (value) => {
    if (
        !Number.isSafeInteger(value) ||
        value < 0
    ) {
        return null;
    }

    return numberFormatter.format(value);
};


// =========================================================
// REWARD FORMATTER
// =========================================================

export const formatAssignmentReward = (value) =>
    formatAssignmentNumber(value);


// =========================================================
// DEADLINE FORMATTER
// =========================================================
//
// All dates are explicitly formatted in Asia/Tashkent.
//
// Returns:
// {
//     short: "13-dekabr, 21:30",
//     full: "13-dekabr, 2026-yil, 21:30"
// }
//
// =========================================================

export const formatAssignmentDeadline = (value) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        dateFormatter
            .formatToParts(date)
            .map(({ type, value: partValue }) => [
                type,
                partValue,
            ])
    );

    const month =
        MONTHS[Number(parts.month) - 1];

    if (!month) {
        return null;
    }

    const day = Number(parts.day);

    const time =
        `${parts.hour}:${parts.minute}`;

    return {
        short: `${day}-${month}, ${time}`,

        full: `${day}-${month}, ${parts.year}-yil, ${time}`,
    };
};


// =========================================================
// MAXIMUM ATTEMPTS
// =========================================================
//
// Maximum allowed attempts must not be confused with
// the current student's remaining attempts.
//
// Missing values do not mean unlimited attempts.
//
// =========================================================

export const getAssignmentAttemptInformation = (
    assignment
) => {
    if (
        !assignment ||
        typeof assignment !== "object"
    ) {
        return null;
    }

    if (assignment.allow_resubmission === false) {
        return {
            value: 1,

            label: "1 ta urinish",

            unlimited: false,
        };
    }

    const maxAttempts =
        assignment.effective_max_attempts !== undefined
            ? assignment.effective_max_attempts
            : assignment.max_attempts;

    if (
        Number.isSafeInteger(maxAttempts) &&
        maxAttempts > 0
    ) {
        return {
            value: maxAttempts,

            label: `${numberFormatter.format(maxAttempts)} ta urinish`,

            unlimited: false,
        };
    }

    if (
        assignment.allow_resubmission === true &&
        maxAttempts === null
    ) {
        return {
            value: null,

            label: "Cheklanmagan",

            unlimited: true,
        };
    }

    return null;
};


// =========================================================
// DEADLINE EXPIRATION
// =========================================================
//
// UI helper only.
//
// The backend is responsible for enforcing the
// actual deadline and submission permissions.
//
// =========================================================

export const isAssignmentDeadlineExpired = (
    value,
    now = Date.now()
) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return false;
    }

    const deadline = new Date(value).getTime();

    if (
        !Number.isFinite(deadline) ||
        !Number.isFinite(now)
    ) {
        return false;
    }

    return deadline <= now;
};


// =========================================================
// SUBMISSION AVAILABILITY
// =========================================================
//
// Do not infer student permissions from assignment
// lifecycle status alone.
//
// =========================================================

export const getAssignmentAvailability = (
    assignment,
    now = Date.now()
) => {
    if (!assignment) {
        return {
            available: false,
            reason: "unknown",
            label: "Topshiriq mavjud emas",
        };
    }

    if (
        assignment.status ===
        ASSIGNMENT_STATUS.DRAFT
    ) {
        return {
            available: false,
            reason: "draft",
            label: "Topshiriq hali e’lon qilinmagan",
        };
    }

    if (
        assignment.status ===
        ASSIGNMENT_STATUS.ARCHIVED
    ) {
        return {
            available: false,
            reason: "archived",
            label: "Topshiriq arxivlangan",
        };
    }

    if (
        assignment.status ===
        ASSIGNMENT_STATUS.CLOSED
    ) {
        return {
            available: false,
            reason: "closed",
            label: "Topshiriq yopilgan",
        };
    }

    if (
        isAssignmentDeadlineExpired(
            assignment.deadline,
            now
        )
    ) {
        return {
            available: false,
            reason: "expired",
            label: "Topshirish muddati tugagan",
        };
    }

    if (
        assignment.status ===
            ASSIGNMENT_STATUS.PUBLISHED &&
        assignment.is_accepting_submissions === true
    ) {
        return {
            available: true,
            reason: "available",
            label: "Topshiriq yechimlarni qabul qilmoqda",
        };
    }

    if (
        assignment.is_accepting_submissions === false
    ) {
        return {
            available: false,
            reason: "unavailable",
            label: "Hozir yechimlar qabul qilinmayapti",
        };
    }

    return {
        available: null,
        reason: "unknown",
        label: "Topshirish imkoniyati tekshirilishi kerak",
    };
};


// =========================================================
// SLUG VALIDATION
// =========================================================

export const isValidAssignmentSlug = (value) =>
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 180 &&
    /^[a-zA-Z0-9_-]+$/.test(value);


// =========================================================
// FRONTEND DETAIL ROUTE
// =========================================================

export const getAssignmentDetailRoute = (slug) => {
    if (!isValidAssignmentSlug(slug)) {
        return null;
    }

    return `/assignments/${slug}`;
};