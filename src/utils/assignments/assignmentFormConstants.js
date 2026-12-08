
// src/utils/assignments/assignmentFormConstants.js


// =========================================================
// FSOCIETY — ASSIGNMENT FORM CONSTANTS
// =========================================================
//
// Backend source:
//
// assignments/validators.py
//
// Keep these values synchronized with Django validators.
//
// Verified backend values:
// 2026-12-08
//
// =========================================================


// =========================================================
// TEXT LIMITS
// =========================================================

export const MAX_TITLE_LENGTH = 200;

export const MAX_SUMMARY_LENGTH = 500;

export const MAX_DESCRIPTION_LENGTH = 50000;

export const MAX_SOURCE_CODE_LENGTH = 50000;


// =========================================================
// NUMERIC LIMITS
// =========================================================

export const MAX_REWARD_COINS = 100000;

export const MAX_SUBMISSION_ATTEMPTS = 100;

export const MIN_REWARD_COINS = 0;

export const MIN_SUBMISSION_ATTEMPTS = 1;


// =========================================================
// FORM LIMITS
// =========================================================

export const ASSIGNMENT_FORM_LIMITS = Object.freeze({

    maxTitleLength: MAX_TITLE_LENGTH,

    maxSummaryLength: MAX_SUMMARY_LENGTH,

    maxDescriptionLength: MAX_DESCRIPTION_LENGTH,

    maxSourceCodeLength: MAX_SOURCE_CODE_LENGTH,

    maxRewardCoins: MAX_REWARD_COINS,

    maxSubmissionAttempts: MAX_SUBMISSION_ATTEMPTS,

});


// =========================================================
// ASSIGNMENT DIFFICULTY
// =========================================================

export const ASSIGNMENT_DIFFICULTY_OPTIONS =
    Object.freeze([

        Object.freeze({
            value: "easy",
            label: "Oson",
        }),

        Object.freeze({
            value: "medium",
            label: "O‘rta",
        }),

        Object.freeze({
            value: "hard",
            label: "Qiyin",
        }),

    ]);


// =========================================================
// ASSIGNMENT AUDIENCE
// =========================================================

export const ASSIGNMENT_AUDIENCE_OPTIONS =
    Object.freeze([

        Object.freeze({
            value: "all",
            label: "Barcha foydalanuvchilar",
        }),

        Object.freeze({
            value: "selected",
            label: "Tanlangan o‘quvchilar",
        }),

    ]);


// =========================================================
// TIMEZONE
// =========================================================

export const ASSIGNMENT_TIMEZONE =
    "Asia/Tashkent";

export const ASSIGNMENT_TIMEZONE_OFFSET =
    "+05:00";


// =========================================================
// STUDENT CATALOG SETTINGS
// =========================================================

export const ASSIGNMENT_STUDENTS_PAGE_SIZE = 12;

export const ASSIGNMENT_STUDENT_SEARCH_DELAY = 350;

export const ASSIGNMENT_STUDENT_SEARCH_MAX_LENGTH = 120;


// =========================================================
// FRONTEND ROUTES
// =========================================================

export const ASSIGNMENT_ROUTES = Object.freeze({

    catalog: "/assignments",

    mentor: "/assignments/mentor",

    create: "/assignments/mentor/create",

});


// =========================================================
// SAFE ROUTE BUILDERS
// =========================================================

const normalizeSlug = (slug) => {

    if (
        typeof slug !== "string" ||
        slug.length > 180 ||
        !/^[a-zA-Z0-9_-]+$/.test(slug)
    ) {
        throw new TypeError(
            "Topshiriq identifikatori noto‘g‘ri."
        );
    }

    return slug;
};


export const getAssignmentEditRoute = (slug) =>

    `${ASSIGNMENT_ROUTES.mentor}/${normalizeSlug(slug)}/edit`;


export const getAssignmentDetailRoute = (slug) =>

    `${ASSIGNMENT_ROUTES.catalog}/${normalizeSlug(slug)}`;


export const getAssignmentWorkspaceRoute = (slug) =>

    `${getAssignmentDetailRoute(slug)}/workspace`;


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default ASSIGNMENT_FORM_LIMITS;
