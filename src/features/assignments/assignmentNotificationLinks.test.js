
// src/features/assignments/assignmentNotificationLinks.test.js

import {
    ASSIGNMENT_NOTIFICATION_EVENTS,
    getAssignmentNotificationUrl,
    normalizeNotificationResourceId,
    normalizeNotificationAssignmentSlug,
} from "../../utils/assignments/assignmentNotificationLinks";

import {
    getNotificationUrl as getPageNotificationUrl,
} from "../../utils/notificationUtils";

import {
    getNotificationUrl as getDropdownNotificationUrl,
} from "../../components/notifications/dropdown/notificationUtils";

jest.mock("../../services/config", () => ({
    BACKEND_URL: "https://api.example.com",
}));

// =========================================================
// FSOCIETY — ASSIGNMENT NOTIFICATION LINK TESTS
// =========================================================

const EVENTS = ASSIGNMENT_NOTIFICATION_EVENTS;

const ASSIGNMENT_SLUG = "python-mini-bankomat-123abc";

const ASSIGNMENT_ROUTE =
    `/assignments/${ASSIGNMENT_SLUG}`;

const MENTOR_ROUTE =
    "/assignments/mentor/submissions";

const createNotification = (
    source,
    metadata = {},
    extra = {}
) => ({
    id: 100,
    content_type: "task",
    object_id: 10,
    message: "Topshiriq bildirishnomasi.",

    metadata: {
        source,
        assignment_id: 10,
        assignment_slug: ASSIGNMENT_SLUG,
        ...metadata,
    },

    ...extra,
});

// =========================================================
// STUDENT NOTIFICATION LINKS
// =========================================================

describe("Student assignment notification links", () => {
    test.each([
        EVENTS.PUBLISHED,
        EVENTS.REVIEW_STARTED,
        EVENTS.REVIEW_ACCEPTED,
        EVENTS.REVIEW_CHANGES_REQUESTED,
    ])("opens assignment detail for %s", (source) => {
        const notification = createNotification(source);

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(ASSIGNMENT_ROUTE);
    });

    test("review result uses assignment slug", () => {
        const notification = createNotification(
            EVENTS.REVIEW_ACCEPTED,
            {
                submission_id: 15,
                attempt_id: 25,
                review_id: 35,
                score: 95,
                reward_coins: 30,
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(ASSIGNMENT_ROUTE);
    });
});

// =========================================================
// MENTOR NOTIFICATION LINKS
// =========================================================

describe("Mentor submission notification links", () => {
    test("opens the mentor review workspace", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED,
            {
                submission_id: 15,
                attempt_id: 25,
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(`${MENTOR_ROUTE}/15`);
    });

    test("uses submission ID instead of object or attempt ID", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED,
            {
                submission_id: 15,
                assignment_id: 10,
                attempt_id: 99,
            },
            {
                object_id: 500,
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(`${MENTOR_ROUTE}/15`);
    });

    test("accepts a string submission ID", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED,
            {
                submission_id: "15",
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(`${MENTOR_ROUTE}/15`);
    });

    test("missing submission ID opens mentor queue", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(MENTOR_ROUTE);
    });
});

// =========================================================
// RESOURCE ID SECURITY
// =========================================================

describe("Notification resource ID validation", () => {
    test.each([
        [1, "1"],
        [15, "15"],
        ["15", "15"],
        [
            "9223372036854775807",
            "9223372036854775807",
        ],
    ])("accepts resource ID %p", (value, expected) => {
        expect(
            normalizeNotificationResourceId(value)
        ).toBe(expected);
    });

    test.each([
        null,
        undefined,
        true,
        false,
        0,
        -1,
        1.5,
        NaN,
        Infinity,
        "",
        "0",
        "01",
        " 15",
        "15 ",
        "15\n",
        "../15",
        "1/2",
        "15?redirect=test",
        "15#fragment",
        "9223372036854775808",
        Number.MAX_SAFE_INTEGER + 1,
        [],
        {},
    ])("rejects unsafe resource ID %p", (value) => {
        expect(
            normalizeNotificationResourceId(value)
        ).toBeNull();
    });
});

// =========================================================
// ASSIGNMENT SLUG SECURITY
// =========================================================

describe("Notification assignment slug validation", () => {
    test.each([
        "python",
        "python-mini-bankomat-123",
        "python_core",
        "a".repeat(180),
    ])("accepts slug %p", (value) => {
        expect(
            normalizeNotificationAssignmentSlug(value)
        ).toBe(value);
    });

    test.each([
        null,
        undefined,
        15,
        "",
        "mentor",
        "MENTOR",
        "../admin",
        "/admin",
        "python/test",
        "python\\test",
        "python?redirect=test",
        "python#fragment",
        "python%2Fadmin",
        "python\n",
        "<script>",
        "hello world",
        "https://evil.example.com",
        "a".repeat(181),
    ])("rejects unsafe slug %p", (value) => {
        expect(
            normalizeNotificationAssignmentSlug(value)
        ).toBeNull();
    });
});

// =========================================================
// SAFE FALLBACKS
// =========================================================

describe("Notification navigation fallback", () => {
    test("missing slug opens assignments catalog", () => {
        const notification = createNotification(
            EVENTS.PUBLISHED,
            {
                assignment_slug: null,
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe("/assignments");
    });

    test("unsafe slug cannot navigate outside assignments", () => {
        const notification = createNotification(
            EVENTS.PUBLISHED,
            {
                assignment_slug: "../admin",
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe("/assignments");
    });

    test("invalid submission ID opens mentor queue", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED,
            {
                submission_id: "../admin",
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(MENTOR_ROUTE);
    });

    test("metadata URL cannot override the route", () => {
        const notification = createNotification(
            EVENTS.PUBLISHED,
            {
                url: "https://evil.example.com",
                target_url: "https://evil.example.com",
                redirect_url: "https://evil.example.com",
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBe(ASSIGNMENT_ROUTE);
    });

    test.each([
        null,
        undefined,
        [],
        {},
        "",
        123,
    ])("ignores invalid notifications %p", (value) => {
        expect(
            getAssignmentNotificationUrl(value)
        ).toBeNull();
    });

    test("ignores unknown task event", () => {
        const notification = createNotification(
            "unknown_event"
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBeNull();
    });

    test("does not intercept unrelated notification types", () => {
        const notification = createNotification(
            EVENTS.PUBLISHED,
            {},
            {
                content_type: "problem",
            }
        );

        expect(
            getAssignmentNotificationUrl(notification)
        ).toBeNull();
    });
});

// =========================================================
// WEBSITE NAVIGATION INTEGRATION
// =========================================================

describe.each([
    ["Notifications page", getPageNotificationUrl],
    ["Navbar dropdown", getDropdownNotificationUrl],
])("%s navigation", (name, getUrl) => {
    test.each([
        EVENTS.PUBLISHED,
        EVENTS.REVIEW_STARTED,
        EVENTS.REVIEW_ACCEPTED,
        EVENTS.REVIEW_CHANGES_REQUESTED,
    ])("opens assignment for %s", (source) => {
        const notification = createNotification(source);

        expect(
            getUrl(notification)
        ).toBe(ASSIGNMENT_ROUTE);
    });

    test("opens mentor review for a submitted solution", () => {
        const notification = createNotification(
            EVENTS.SUBMITTED,
            {
                submission_id: 15,
            }
        );

        expect(
            getUrl(notification)
        ).toBe(`${MENTOR_ROUTE}/15`);
    });

    test("preserves problem navigation", () => {
        const notification = {
            content_type: "problem",
            object_id: 25,
        };

        expect(
            getUrl(notification)
        ).toBe("/problem/25/detail");
    });

    test("preserves solution navigation", () => {
        const notification = {
            content_type: "solution",
            object_id: 25,
        };

        expect(
            getUrl(notification)
        ).toBe("/problem/25/detail");
    });

    test("preserves FCoin navigation", () => {
        expect(
            getUrl({
                content_type: "coin",
            })
        ).toBe("/fcoin-history");
    });

    test("preserves post navigation", () => {
        const notification = {
            content_type: "post",
            sender: {
                username: "anakin",
            },
            slug: "python-post",
        };

        expect(
            getUrl(notification)
        ).toBe("/anakin/post/python-post/");
    });

    test("preserves Community Tree navigation", () => {
        const notification = {
            content_type: "info",
            metadata: {
                category: "community_tree",
                source: "community_tree_moderation_result",
                moderation_status: "approved",
            },
        };

        expect(
            getUrl(notification)
        ).toBe("/community-tree");
    });

    test("preserves unrelated task fallback", () => {
        expect(
            getUrl({
                content_type: "task",
                metadata: {
                    source: "unknown_event",
                },
            })
        ).toBe("/notifications");
    });
});
