// src/utils/assignments/assignmentNotificationLinks.js

// =========================================================
// FSOCIETY — ASSIGNMENT NOTIFICATION NAVIGATION
// =========================================================

export const ASSIGNMENT_NOTIFICATION_EVENTS = Object.freeze({
    PUBLISHED: "assignment_published",

    SUBMITTED: "assignment_submitted",

    REVIEW_STARTED: "assignment_review_started",

    REVIEW_ACCEPTED: "assignment_review_accepted",

    REVIEW_CHANGES_REQUESTED:
        "assignment_review_changes_requested",

    DAILY_PLAN_PUBLISHED:
        "daily_plan_published",
});


// =========================================================
// ROUTES
// =========================================================

const ASSIGNMENTS_ROUTE =
    "/assignments";

const MENTOR_SUBMISSIONS_ROUTE =
    "/assignments/mentor/submissions";

const DAILY_TASKS_ROUTE =
    "/daily-tasks";


// =========================================================
// STUDENT EVENTS
// =========================================================

const STUDENT_EVENTS = new Set([
    ASSIGNMENT_NOTIFICATION_EVENTS.PUBLISHED,

    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_STARTED,

    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_ACCEPTED,

    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_CHANGES_REQUESTED,
]);


// =========================================================
// VALIDATION CONSTANTS
// =========================================================

const MAX_RESOURCE_ID =
    "9223372036854775807";

const SLUG_PATTERN =
    /^[a-zA-Z0-9_-]{1,180}$/;

const RESOURCE_ID_PATTERN =
    /^[1-9][0-9]{0,18}$/;


// =========================================================
// RESOURCE ID VALIDATION
// =========================================================

export const normalizeNotificationResourceId = (
    id
) => {

    const value =
        typeof id === "string"
            ? id
            : Number.isSafeInteger(id)
                ? String(id)
                : "";

    if (
        !RESOURCE_ID_PATTERN.test(value) ||

        value.trim() !== value ||

        (
            value.length === 19 &&

            value > MAX_RESOURCE_ID
        )
    ) {
        return null;
    }

    return value;
};


// =========================================================
// ASSIGNMENT SLUG VALIDATION
// =========================================================

export const normalizeNotificationAssignmentSlug = (
    slug
) => {

    if (
        typeof slug !== "string" ||

        !SLUG_PATTERN.test(slug) ||

        slug.trim() !== slug ||

        slug.toLowerCase() === "mentor"
    ) {
        return null;
    }

    return slug;
};


// =========================================================
// ASSIGNMENT NOTIFICATION URL
// =========================================================

export const getAssignmentNotificationUrl = (
    notification
) => {

    // =====================================================
    // CONTENT TYPE VALIDATION
    // =====================================================

    if (
        notification?.content_type !== "task"
    ) {
        return null;
    }


    // =====================================================
    // METADATA VALIDATION
    // =====================================================

    const { metadata } = notification;

    if (
        !metadata ||

        typeof metadata !== "object" ||

        Array.isArray(metadata)
    ) {
        return null;
    }


    // =====================================================
    // DAILY TASKS — PLAN PUBLISHED
    // =====================================================
    //
    // Backend kunlik reja turini metadata.event
    // orqali yuboradi.
    //
    // Tashqi URL ishlatilmaydi.
    // O‘quvchi bugungi rejalar sahifasiga o'tadi.
    //
    // =====================================================

    if (
        metadata.event ===
        ASSIGNMENT_NOTIFICATION_EVENTS.DAILY_PLAN_PUBLISHED
    ) {
        return DAILY_TASKS_ROUTE;
    }


    // =====================================================
    // ASSIGNMENT SOURCE
    // =====================================================

    const { source } = metadata;


    // =====================================================
    // STUDENT SUBMITTED A SOLUTION
    // =====================================================
    //
    // Mentor yuborilgan yechimni tekshirish
    // sahifasiga o'tadi.
    //
    // =====================================================

    if (
        source ===
        ASSIGNMENT_NOTIFICATION_EVENTS.SUBMITTED
    ) {

        const submissionId =
            normalizeNotificationResourceId(
                metadata.submission_id
            );

        if (!submissionId) {
            return MENTOR_SUBMISSIONS_ROUTE;
        }

        return (
            `${MENTOR_SUBMISSIONS_ROUTE}/${submissionId}`
        );
    }


    // =====================================================
    // STUDENT ASSIGNMENT NOTIFICATIONS
    // =====================================================
    //
    // Assignment published
    // Review started
    // Review accepted
    // Changes requested
    //
    // =====================================================

    if (STUDENT_EVENTS.has(source)) {

        const slug =
            normalizeNotificationAssignmentSlug(
                metadata.assignment_slug
            );

        if (!slug) {
            return ASSIGNMENTS_ROUTE;
        }

        return `${ASSIGNMENTS_ROUTE}/${slug}`;
    }


    // =====================================================
    // UNRELATED NOTIFICATION
    // =====================================================

    return null;
};