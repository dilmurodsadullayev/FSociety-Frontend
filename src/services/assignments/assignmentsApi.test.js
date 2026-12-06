// src/services/assignments/assignmentsApi.test.js

import api from "../api";

import AssignmentService, {
    ASSIGNMENT_STATUS,
    SUBMISSION_STATUS,
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_AUDIENCE,
    REVIEW_DECISION,
    REVIEW_NOTE_TYPE,
    REVIEW_NOTE_SEVERITY,
    normalizeAssignmentSlug,
    normalizeAssignmentResourceId,
    validateDraftRevision,
    getAssignmentDetailPath,
    getAssignmentError,
} from "./assignmentsApi";


// =========================================================
// FSOCIETY — ASSIGNMENTS API TESTS
// =========================================================
//
// Coverage:
//
// - All 27 HTTP operations
// - URL construction
// - HTTP method validation
// - Query parameters
// - Request payloads
// - AbortSignal forwarding
// - Source code preservation
// - Slug and ID validation
// - Draft revision validation
// - Review score validation
// - Structured API errors
// - Protected field exclusion
// - Duplicate HTTP request prevention
//
// No real HTTP requests are sent.
//
// =========================================================


// =========================================================
// AXIOS MOCK
// =========================================================

jest.mock("../api", () => ({
    __esModule: true,

    default: {
        get: jest.fn(),
        post: jest.fn(),
        patch: jest.fn(),
    },
}));


// =========================================================
// TEST CONSTANTS
// =========================================================

const SLUG = "python-mini-bankomat";

const SUBMISSION_ID = 15;

const ATTEMPT_ID = 21;

const BASE = "/assignments/";

const ASSIGNMENT_PATH = `${BASE}${SLUG}/`;

const WORKSPACE_PATH = `${ASSIGNMENT_PATH}submission/`;

const STUDENT_PATH =
    `${BASE}my-submissions/${SUBMISSION_ID}/`;

const STUDENT_ATTEMPT_PATH =
    `${STUDENT_PATH}attempts/${ATTEMPT_ID}/`;

const MENTOR_PATH =
    `${BASE}mentor/submissions/${SUBMISSION_ID}/`;

const MENTOR_ATTEMPT_PATH =
    `${MENTOR_PATH}attempts/${ATTEMPT_ID}/`;


// =========================================================
// TEST FIXTURES
// =========================================================

const LIST_PARAMS = {
    page: 2,
    page_size: 6,
    search: "Python",
};

const ASSIGNMENT_PAYLOAD = {
    title: "Python Mini Bankomat",
    summary: "Bankomat dasturini yarating.",
    description: "Python orqali bankomat yarating.",
    reward_coins: 30,
};

const SOURCE_CODE = (
    "# Python solution\n"
    + "def main():\n"
    + "    print('Salom, FSociety!')\n"
    + "\n"
    + "main()\n"
);

const DRAFT_PAYLOAD = {
    draft_code: SOURCE_CODE,
    expected_revision: 4,
};

const SUBMIT_PAYLOAD = {
    expected_revision: 5,
    student_note: "Topshiriq bajarildi.",
};

const REVIEW_PAYLOAD = {
    score: 95,
    decision: REVIEW_DECISION.ACCEPTED,
    feedback: "Ajoyib natija!",
    notes: [
        {
            note_type: "line",
            severity: "praise",
            start_line: 2,
            end_line: 3,
            message: "Funksiya yaxshi yozilgan.",
        },
    ],
};

const RESPONSE_DATA = {
    id: 100,
    slug: SLUG,
    title: "Python Mini Bankomat",
};


// =========================================================
// TEST SETUP
// =========================================================

beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
    api.patch.mockReset();

    api.get.mockResolvedValue({
        data: RESPONSE_DATA,
    });

    api.post.mockResolvedValue({
        data: RESPONSE_DATA,
    });

    api.patch.mockResolvedValue({
        data: RESPONSE_DATA,
    });
});


// =========================================================
// HTTP CALL COUNT HELPER
// =========================================================

const getTotalHttpCalls = () =>
    api.get.mock.calls.length
    + api.post.mock.calls.length
    + api.patch.mock.calls.length;


// =========================================================
// EXPECTED HTTP ARGUMENTS HELPER
// =========================================================
//
// Avoid conditional expect() calls.
//
// GET:
//
// api.get(path, { params, signal })
//
// POST / PATCH:
//
// api.post(path, data, { signal })
// api.patch(path, data, { signal })
//
// =========================================================

const buildExpectedHttpArguments = (
    method,
    path,
    payload,
    signal
) => {
    if (method === "get") {
        return [
            path,
            {
                params: payload,
                signal,
            },
        ];
    }

    return [
        path,
        payload,
        {
            signal,
        },
    ];
};


// =========================================================
// ASSIGNMENT CONSTANTS
// =========================================================

describe("Assignment constants", () => {

    test("assignment statuses are stable", () => {
        expect(
            Object.values(ASSIGNMENT_STATUS)
        ).toEqual([
            "draft",
            "published",
            "closed",
            "archived",
        ]);
    });

    test("submission statuses are stable", () => {
        expect(
            Object.values(SUBMISSION_STATUS)
        ).toEqual([
            "draft",
            "submitted",
            "under_review",
            "changes_requested",
            "accepted",
        ]);
    });

    test("difficulty values are stable", () => {
        expect(
            Object.values(ASSIGNMENT_DIFFICULTY)
        ).toEqual([
            "easy",
            "medium",
            "hard",
        ]);
    });

    test("audience values are stable", () => {
        expect(
            Object.values(ASSIGNMENT_AUDIENCE)
        ).toEqual([
            "all",
            "selected",
        ]);
    });

    test("review decisions are stable", () => {
        expect(
            Object.values(REVIEW_DECISION)
        ).toEqual([
            "accepted",
            "changes_requested",
        ]);
    });

    test("review note types are stable", () => {
        expect(
            Object.values(REVIEW_NOTE_TYPE)
        ).toEqual([
            "general",
            "line",
        ]);
    });

    test("review note severities are stable", () => {
        expect(
            Object.values(REVIEW_NOTE_SEVERITY)
        ).toEqual([
            "info",
            "suggestion",
            "warning",
            "error",
            "praise",
        ]);
    });
});


// =========================================================
// SLUG VALIDATION
// =========================================================

describe("Assignment slug validation", () => {

    test("valid slug is preserved", () => {
        expect(
            normalizeAssignmentSlug(SLUG)
        ).toBe(SLUG);
    });

    test("surrounding whitespace is removed", () => {
        expect(
            normalizeAssignmentSlug(` ${SLUG} `)
        ).toBe(SLUG);
    });

    test("assignment detail path is constructed correctly", () => {
        expect(
            getAssignmentDetailPath(SLUG)
        ).toBe(ASSIGNMENT_PATH);
    });

    test.each([
        "",
        " ",
        null,
        undefined,
        123,
        true,
        "../admin",
        "python/test",
        "python?test=1",
        "python#test",
        "python test",
        "https://example.com",
    ])(
        "invalid slug is rejected: %p",
        (slug) => {
            expect(
                () => normalizeAssignmentSlug(slug)
            ).toThrow(TypeError);
        }
    );
});


// =========================================================
// RESOURCE ID VALIDATION
// =========================================================

describe("Assignment resource ID validation", () => {

    test("positive numeric ID is supported", () => {
        expect(
            normalizeAssignmentResourceId(15)
        ).toBe("15");
    });

    test("string ID is supported", () => {
        expect(
            normalizeAssignmentResourceId("15")
        ).toBe("15");
    });

    test.each([
        0,
        -1,
        1.5,
        NaN,
        Infinity,
        Number.MAX_SAFE_INTEGER + 1,
        "",
        "0",
        "-1",
        "1.5",
        "abc",
        "15/21",
        "15?user=2",
        "../15",
        true,
        null,
        undefined,
    ])(
        "invalid resource ID is rejected: %p",
        (id) => {
            expect(
                () => normalizeAssignmentResourceId(id)
            ).toThrow(TypeError);
        }
    );
});


// =========================================================
// DRAFT REVISION VALIDATION
// =========================================================

describe("Draft revision validation", () => {

    test.each([
        0,
        1,
        100,
        Number.MAX_SAFE_INTEGER,
    ])(
        "valid revision is supported: %p",
        (revision) => {
            expect(
                validateDraftRevision(revision)
            ).toBe(revision);
        }
    );

    test.each([
        -1,
        1.5,
        "4",
        true,
        false,
        null,
        undefined,
        Infinity,
        NaN,
        Number.MAX_SAFE_INTEGER + 1,
    ])(
        "invalid revision is rejected: %p",
        (revision) => {
            expect(
                () => validateDraftRevision(revision)
            ).toThrow(TypeError);
        }
    );
});


// =========================================================
// ALL 27 API OPERATIONS
// =========================================================
//
// Each row contains:
//
// - Service method
// - HTTP method
// - Service arguments
// - Expected URL
// - Expected query parameters or request body
//
// =========================================================

const API_CASES = [

    // =====================================================
    // ASSIGNMENT CATALOG
    // =====================================================

    [
        "getAssignments",
        "get",
        [LIST_PARAMS],
        BASE,
        LIST_PARAMS,
    ],

    [
        "getAssignment",
        "get",
        [SLUG],
        ASSIGNMENT_PATH,
        {},
    ],

    [
        "getTopics",
        "get",
        [{}],
        `${BASE}topics/`,
        {},
    ],

    [
        "getLanguages",
        "get",
        [{}],
        `${BASE}languages/`,
        {},
    ],


    // =====================================================
    // ASSIGNMENT LIFECYCLE
    // =====================================================

    [
        "createAssignment",
        "post",
        [ASSIGNMENT_PAYLOAD],
        BASE,
        ASSIGNMENT_PAYLOAD,
    ],

    [
        "updateAssignment",
        "patch",
        [SLUG, ASSIGNMENT_PAYLOAD],
        ASSIGNMENT_PATH,
        ASSIGNMENT_PAYLOAD,
    ],

    [
        "publishAssignment",
        "post",
        [SLUG],
        `${ASSIGNMENT_PATH}publish/`,
        {},
    ],

    [
        "closeAssignment",
        "post",
        [SLUG],
        `${ASSIGNMENT_PATH}close/`,
        {},
    ],

    [
        "archiveAssignment",
        "post",
        [SLUG],
        `${ASSIGNMENT_PATH}archive/`,
        {},
    ],


    // =====================================================
    // STUDENT WORKSPACE
    // =====================================================

    [
        "getAssignmentSubmission",
        "get",
        [SLUG],
        WORKSPACE_PATH,
        {},
    ],

    [
        "startSubmission",
        "post",
        [SLUG],
        `${WORKSPACE_PATH}start/`,
        {},
    ],

    [
        "saveDraft",
        "patch",
        [SLUG, DRAFT_PAYLOAD],
        `${WORKSPACE_PATH}draft/`,
        DRAFT_PAYLOAD,
    ],

    [
        "submitSolution",
        "post",
        [SLUG, SUBMIT_PAYLOAD],
        `${WORKSPACE_PATH}submit/`,
        SUBMIT_PAYLOAD,
    ],


    // =====================================================
    // STUDENT SUBMISSION HISTORY
    // =====================================================

    [
        "getMySubmissions",
        "get",
        [LIST_PARAMS],
        `${BASE}my-submissions/`,
        LIST_PARAMS,
    ],

    [
        "getMySubmission",
        "get",
        [SUBMISSION_ID],
        STUDENT_PATH,
        {},
    ],

    [
        "getMyAttempts",
        "get",
        [SUBMISSION_ID, LIST_PARAMS],
        `${STUDENT_PATH}attempts/`,
        LIST_PARAMS,
    ],

    [
        "getMyAttempt",
        "get",
        [SUBMISSION_ID, ATTEMPT_ID],
        STUDENT_ATTEMPT_PATH,
        {},
    ],

    [
        "getMyReviews",
        "get",
        [SUBMISSION_ID, LIST_PARAMS],
        `${STUDENT_PATH}reviews/`,
        LIST_PARAMS,
    ],

    [
        "getMyAttemptReview",
        "get",
        [SUBMISSION_ID, ATTEMPT_ID],
        `${STUDENT_ATTEMPT_PATH}review/`,
        {},
    ],


    // =====================================================
    // MENTOR DASHBOARD
    // =====================================================

    [
        "getMentorSubmissions",
        "get",
        [{ queue: "pending", page: 1 }],
        `${BASE}mentor/submissions/`,
        { queue: "pending", page: 1 },
    ],

    [
        "getMentorSubmission",
        "get",
        [SUBMISSION_ID],
        MENTOR_PATH,
        {},
    ],

    [
        "getMentorAttempts",
        "get",
        [SUBMISSION_ID, LIST_PARAMS],
        `${MENTOR_PATH}attempts/`,
        LIST_PARAMS,
    ],

    [
        "getMentorAttempt",
        "get",
        [SUBMISSION_ID, ATTEMPT_ID],
        MENTOR_ATTEMPT_PATH,
        {},
    ],

    [
        "getMentorReviews",
        "get",
        [SUBMISSION_ID, LIST_PARAMS],
        `${MENTOR_PATH}reviews/`,
        LIST_PARAMS,
    ],

    [
        "getMentorAttemptReview",
        "get",
        [SUBMISSION_ID, ATTEMPT_ID],
        `${MENTOR_ATTEMPT_PATH}review/`,
        {},
    ],


    // =====================================================
    // MENTOR REVIEW ACTIONS
    // =====================================================

    [
        "startReview",
        "post",
        [SUBMISSION_ID, ATTEMPT_ID],
        `${MENTOR_ATTEMPT_PATH}review/start/`,
        {},
    ],

    [
        "finalizeReview",
        "post",
        [
            SUBMISSION_ID,
            ATTEMPT_ID,
            REVIEW_PAYLOAD,
        ],
        `${MENTOR_ATTEMPT_PATH}review/finalize/`,
        REVIEW_PAYLOAD,
    ],
];


// =========================================================
// API ENDPOINT CONTRACT TESTS
// =========================================================

describe("Assignments API endpoints", () => {

    test("all 27 service operations are covered", () => {
        expect(API_CASES).toHaveLength(27);
    });

    test("all service operations have unique test cases", () => {
        const methodNames = API_CASES.map(
            ([method]) => method
        );

        expect(
            new Set(methodNames).size
        ).toBe(API_CASES.length);

        expect(
            [...methodNames].sort()
        ).toEqual(
            Object.keys(AssignmentService).sort()
        );
    });

    test.each(API_CASES)(
        "%s uses the correct HTTP endpoint",
        async (
            method,
            httpMethod,
            args,
            expectedPath,
            expectedPayload
        ) => {
            const controller = new AbortController();

            const signal = controller.signal;

            const expectedArguments =
                buildExpectedHttpArguments(
                    httpMethod,
                    expectedPath,
                    expectedPayload,
                    signal
                );

            // Execute the service operation.

            const result = await AssignmentService[method](
                ...args,
                { signal }
            );

            // Verify the actual HTTP call.
            //
            // All assertions run unconditionally.

            expect(
                api[httpMethod]
            ).toHaveBeenCalledWith(
                ...expectedArguments
            );

            expect(
                api[httpMethod]
            ).toHaveBeenCalledTimes(1);

            // No unexpected extra HTTP requests.

            expect(
                getTotalHttpCalls()
            ).toBe(1);

            // Preserve the backend response.

            expect(result).toBe(RESPONSE_DATA);

            // Axios baseURL already includes /api.

            const actualPath =
                api[httpMethod].mock.calls[0][0];

            expect(actualPath).toBe(expectedPath);

            expect(actualPath).not.toContain(
                "/api/api/"
            );

            expect(actualPath).not.toMatch(
                /^\/api\//
            );
        }
    );
});


// =========================================================
// SOURCE CODE AND PAYLOAD SECURITY
// =========================================================

describe("Assignment write payloads", () => {

    test("draft code whitespace and indentation are preserved", async () => {
        const code = (
            "\n"
            + "# Unicode: O‘zbekiston 🐍\n"
            + "if True:\n"
            + "    print('Salom')\n"
            + "\n"
        );

        await AssignmentService.saveDraft(
            SLUG,
            {
                draft_code: code,
                expected_revision: 0,
            }
        );

        expect(
            api.patch.mock.calls[0][1].draft_code
        ).toBe(code);
    });

    test("draft request excludes protected fields", async () => {
        await AssignmentService.saveDraft(
            SLUG,
            {
                draft_code: SOURCE_CODE,
                expected_revision: 4,
                student: 999,
                awarded_coins: 99999,
                status: "accepted",
            }
        );

        expect(
            api.patch.mock.calls[0][1]
        ).toEqual(DRAFT_PAYLOAD);
    });

    test("submit request excludes direct source code and reward", async () => {
        await AssignmentService.submitSolution(
            SLUG,
            {
                ...SUBMIT_PAYLOAD,
                source_code: "Injected snapshot",
                reward_coins: 99999,
                attempt_number: 100,
            }
        );

        expect(
            api.post.mock.calls[0][1]
        ).toEqual(SUBMIT_PAYLOAD);
    });

    test("review request excludes client-supplied reward amount", async () => {
        await AssignmentService.finalizeReview(
            SUBMISSION_ID,
            ATTEMPT_ID,
            {
                ...REVIEW_PAYLOAD,
                reward_coins: 1000000,
                awarded_coins: 1000000,
                reviewer: 999,
            }
        );

        expect(
            api.post.mock.calls[0][1]
        ).toEqual(REVIEW_PAYLOAD);
    });

    test("student note defaults to an empty string", async () => {
        await AssignmentService.submitSolution(
            SLUG,
            {
                expected_revision: 4,
            }
        );

        expect(
            api.post.mock.calls[0][1]
        ).toEqual({
            expected_revision: 4,
            student_note: "",
        });
    });

    test("invalid draft revision prevents HTTP request", () => {
        expect(
            () => AssignmentService.saveDraft(
                SLUG,
                {
                    draft_code: SOURCE_CODE,
                    expected_revision: -1,
                }
            )
        ).toThrow(TypeError);

        expect(api.patch).not.toHaveBeenCalled();

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("non-string source code prevents HTTP request", () => {
        expect(
            () => AssignmentService.saveDraft(
                SLUG,
                {
                    draft_code: 123,
                    expected_revision: 4,
                }
            )
        ).toThrow(TypeError);

        expect(api.patch).not.toHaveBeenCalled();

        expect(getTotalHttpCalls()).toBe(0);
    });
});


// =========================================================
// ADDITIONAL REQUEST VALIDATION
// =========================================================

describe("Additional assignment request validation", () => {

    test("invalid slug prevents assignment detail request", () => {
        expect(
            () => AssignmentService.getAssignment(
                "../admin"
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("invalid submission ID prevents HTTP request", () => {
        expect(
            () => AssignmentService.getMySubmission(
                -1
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("invalid attempt ID prevents HTTP request", () => {
        expect(
            () => AssignmentService.getMentorAttempt(
                SUBMISSION_ID,
                "invalid"
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("invalid submit revision prevents HTTP request", () => {
        expect(
            () => AssignmentService.submitSolution(
                SLUG,
                {
                    expected_revision: -1,
                    student_note: "",
                }
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("non-string student note prevents HTTP request", () => {
        expect(
            () => AssignmentService.submitSolution(
                SLUG,
                {
                    expected_revision: 1,
                    student_note: 123,
                }
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });
});


// =========================================================
// REVIEW INPUT VALIDATION
// =========================================================

describe("Mentor review validation", () => {

    test.each([
        -1,
        101,
        99.5,
        "95",
        true,
        null,
        NaN,
    ])(
        "invalid review score is rejected: %p",
        (score) => {
            expect(
                () => AssignmentService.finalizeReview(
                    SUBMISSION_ID,
                    ATTEMPT_ID,
                    {
                        ...REVIEW_PAYLOAD,
                        score,
                    }
                )
            ).toThrow(TypeError);

            expect(api.post).not.toHaveBeenCalled();

            expect(getTotalHttpCalls()).toBe(0);
        }
    );

    test.each([0, 100])(
        "score boundary is supported: %p",
        async (score) => {
            await AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    ...REVIEW_PAYLOAD,
                    score,
                }
            );

            expect(
                api.post.mock.calls[0][1].score
            ).toBe(score);
        }
    );

    test("invalid review decision is rejected", () => {
        expect(
            () => AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    ...REVIEW_PAYLOAD,
                    decision: "unknown",
                }
            )
        ).toThrow(TypeError);

        expect(api.post).not.toHaveBeenCalled();

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("changes requested requires feedback", () => {
        expect(
            () => AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    score: 75,
                    decision: "changes_requested",
                    feedback: " \n\t ",
                    notes: [],
                }
            )
        ).toThrow(TypeError);

        expect(api.post).not.toHaveBeenCalled();

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("valid changes requested feedback is supported", async () => {
        const payload = {
            score: 75,
            decision: REVIEW_DECISION.CHANGES_REQUESTED,
            feedback: "Kodni yaxshilang.",
            notes: [],
        };

        await AssignmentService.finalizeReview(
            SUBMISSION_ID,
            ATTEMPT_ID,
            payload
        );

        expect(
            api.post.mock.calls[0][1]
        ).toEqual(payload);
    });

    test("non-string feedback prevents HTTP request", () => {
        expect(
            () => AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    ...REVIEW_PAYLOAD,
                    feedback: 123,
                }
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("non-array review notes are rejected", () => {
        expect(
            () => AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    ...REVIEW_PAYLOAD,
                    notes: {
                        message: "Invalid notes",
                    },
                }
            )
        ).toThrow(TypeError);

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("more than 100 review notes are rejected", () => {
        const notes = Array.from(
            { length: 101 },
            () => ({
                note_type: "general",
                severity: "info",
                message: "Review note",
            })
        );

        expect(
            () => AssignmentService.finalizeReview(
                SUBMISSION_ID,
                ATTEMPT_ID,
                {
                    ...REVIEW_PAYLOAD,
                    notes,
                }
            )
        ).toThrow(TypeError);

        expect(api.post).not.toHaveBeenCalled();

        expect(getTotalHttpCalls()).toBe(0);
    });

    test("exactly 100 review notes are supported", async () => {
        const notes = Array.from(
            { length: 100 },
            (_, index) => ({
                note_type: "general",
                severity: "info",
                message: `Note ${index + 1}`,
            })
        );

        await AssignmentService.finalizeReview(
            SUBMISSION_ID,
            ATTEMPT_ID,
            {
                ...REVIEW_PAYLOAD,
                notes,
            }
        );

        expect(
            api.post.mock.calls[0][1].notes
        ).toHaveLength(100);

        expect(
            api.post.mock.calls[0][1].notes
        ).toEqual(notes);
    });

    test("accepted review supports default feedback and notes", async () => {
        await AssignmentService.finalizeReview(
            SUBMISSION_ID,
            ATTEMPT_ID,
            {
                score: 100,
                decision: REVIEW_DECISION.ACCEPTED,
            }
        );

        expect(
            api.post.mock.calls[0][1]
        ).toEqual({
            score: 100,
            decision: REVIEW_DECISION.ACCEPTED,
            feedback: "",
            notes: [],
        });
    });
});


// =========================================================
// ERROR NORMALIZATION
// =========================================================

describe("Assignment API error normalization", () => {

    test("validation errors preserve field details", () => {
        const details = {
            title: ["Topshiriq nomi majburiy."],
        };

        const error = getAssignmentError({
            response: {
                status: 400,
                data: details,
            },
        });

        expect(error).toMatchObject({
            status: 400,
            details,
            isValidationError: true,
            isConflict: false,
        });
    });

    test("revision conflict preserves server revision", () => {
        const error = getAssignmentError({
            response: {
                status: 409,
                data: {
                    detail: "Revision conflict",
                    code: "revision_conflict",
                    current_revision: 7,
                },
            },
        });

        expect(error).toMatchObject({
            status: 409,
            code: "revision_conflict",
            currentRevision: 7,
            isConflict: true,
        });
    });

    test("review conflict preserves current submission status", () => {
        const error = getAssignmentError({
            response: {
                status: 409,
                data: {
                    detail: "Yechim avval baholangan.",
                    current_status: "accepted",
                },
            },
        });

        expect(error).toMatchObject({
            status: 409,
            isConflict: true,
            currentStatus: "accepted",
        });
    });

    test.each([
        [401, "isUnauthorized"],
        [403, "isForbidden"],
        [404, "isNotFound"],
    ])(
        "HTTP %i exposes the correct error flag",
        (status, flag) => {
            const error = getAssignmentError({
                response: {
                    status,
                    data: {},
                },
            });

            expect(error.status).toBe(status);

            expect(error[flag]).toBe(true);
        }
    );

    test("canceled request is distinguished from network error", () => {
        const error = getAssignmentError({
            code: "ERR_CANCELED",
            isAxiosError: true,
        });

        expect(error).toMatchObject({
            isAborted: true,
            isNetworkError: false,
        });
    });

    test("AbortError is recognized as canceled request", () => {
        const error = getAssignmentError({
            name: "AbortError",
        });

        expect(error).toMatchObject({
            isAborted: true,
            isNetworkError: false,
        });
    });

    test("CanceledError is recognized as canceled request", () => {
        const error = getAssignmentError({
            name: "CanceledError",
            isAxiosError: true,
        });

        expect(error).toMatchObject({
            isAborted: true,
            isNetworkError: false,
        });
    });

    test("network failure is normalized", () => {
        const error = getAssignmentError({
            isAxiosError: true,
            message: "Network Error",
        });

        expect(error).toMatchObject({
            status: null,
            isAborted: false,
            isNetworkError: true,
        });
    });

    test("HTML server response is not stored as validation data", () => {
        const error = getAssignmentError({
            response: {
                status: 502,
                data: "<html>Bad gateway</html>",
            },
        });

        expect(error.details).toBeNull();

        expect(error.message).not.toContain("<html>");
    });

    test("Axios request and config objects are not retained", () => {
        const error = getAssignmentError({
            request: {
                privateData: "PRIVATE_REQUEST",
            },
            config: {
                headers: {
                    Authorization: "PRIVATE_TOKEN",
                },
            },
            response: {
                status: 403,
                data: {
                    detail: "Forbidden",
                },
            },
        });

        const serialized = JSON.stringify(error);

        expect(serialized).not.toContain(
            "PRIVATE_REQUEST"
        );

        expect(serialized).not.toContain(
            "PRIVATE_TOKEN"
        );
    });

    test("local TypeError preserves its validation message", () => {
        const message = "Draft revision noto‘g‘ri.";

        const error = getAssignmentError(
            new TypeError(message)
        );

        expect(error).toMatchObject({
            status: null,
            message,
            isConflict: false,
            isNetworkError: false,
            isAborted: false,
        });
    });

    test("HTTP rejection is propagated to Redux callers", async () => {
        const error = {
            response: {
                status: 403,
                data: {
                    detail: "Forbidden",
                },
            },
        };

        api.get.mockRejectedValueOnce(error);

        await expect(
            AssignmentService.getAssignments()
        ).rejects.toBe(error);
    });
});


// =========================================================
// REQUEST CANCELLATION TESTS
// =========================================================

describe("Assignment request cancellation", () => {

    test("GET forwards AbortSignal to Axios", async () => {
        const controller = new AbortController();

        await AssignmentService.getAssignments(
            {},
            {
                signal: controller.signal,
            }
        );

        expect(api.get).toHaveBeenCalledWith(
            BASE,
            {
                params: {},
                signal: controller.signal,
            }
        );
    });

    test("PATCH forwards AbortSignal to Axios", async () => {
        const controller = new AbortController();

        await AssignmentService.saveDraft(
            SLUG,
            DRAFT_PAYLOAD,
            {
                signal: controller.signal,
            }
        );

        expect(api.patch).toHaveBeenCalledWith(
            `${WORKSPACE_PATH}draft/`,
            DRAFT_PAYLOAD,
            {
                signal: controller.signal,
            }
        );
    });

    test("POST forwards AbortSignal to Axios", async () => {
        const controller = new AbortController();

        await AssignmentService.submitSolution(
            SLUG,
            SUBMIT_PAYLOAD,
            {
                signal: controller.signal,
            }
        );

        expect(api.post).toHaveBeenCalledWith(
            `${WORKSPACE_PATH}submit/`,
            SUBMIT_PAYLOAD,
            {
                signal: controller.signal,
            }
        );
    });

    test("Axios cancellation is propagated to the caller", async () => {
        const controller = new AbortController();

        const canceledError = {
            name: "CanceledError",
            code: "ERR_CANCELED",
            isAxiosError: true,
        };

        controller.abort();

        api.get.mockRejectedValueOnce(
            canceledError
        );

        await expect(
            AssignmentService.getAssignments(
                {},
                {
                    signal: controller.signal,
                }
            )
        ).rejects.toBe(canceledError);

        expect(controller.signal.aborted).toBe(true);

        expect(api.get).toHaveBeenCalledTimes(1);
    });
});