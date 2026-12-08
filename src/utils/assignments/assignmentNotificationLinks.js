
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
});

const ASSIGNMENTS_ROUTE = "/assignments";

const MENTOR_SUBMISSIONS_ROUTE =
    "/assignments/mentor/submissions";

const STUDENT_EVENTS = new Set([
    ASSIGNMENT_NOTIFICATION_EVENTS.PUBLISHED,
    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_STARTED,
    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_ACCEPTED,
    ASSIGNMENT_NOTIFICATION_EVENTS.REVIEW_CHANGES_REQUESTED,
]);

const MAX_RESOURCE_ID = "9223372036854775807";

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{1,180}$/;

const RESOURCE_ID_PATTERN = /^[1-9][0-9]{0,18}$/;

// =========================================================
// RESOURCE ID VALIDATION
// =========================================================

export const normalizeNotificationResourceId = (id) => {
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
//
// Returns:
//
// - Assignment detail route
// - Mentor submission review route
// - Safe assignment fallback
// - null for unrelated notifications
//
// Never trust external URLs supplied through metadata.
//
// =========================================================

export const getAssignmentNotificationUrl = (
    notification
) => {
    // Backend assignment notifications use "task".

    if (notification?.content_type !== "task") {
        return null;
    }

    const metadata = notification.metadata;

    if (
        !metadata ||
        typeof metadata !== "object" ||
        Array.isArray(metadata)
    ) {
        return null;
    }

    const source = metadata.source;

    // =====================================================
    // STUDENT SUBMITTED A SOLUTION
    // =====================================================
    //
    // The notification recipient is the assignment mentor.
    //
    // Use submission_id, not assignment_id or attempt_id.
    //
    // =====================================================

    if (
        source === ASSIGNMENT_NOTIFICATION_EVENTS.SUBMITTED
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
    // STUDENT NOTIFICATIONS
    // =====================================================
    //
    // Published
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
