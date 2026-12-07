import api from "../api";

import AssignmentService, {
    getAssignmentError,
} from "./assignmentsApi";


// =========================================================
// FSOCIETY — ASSIGNMENT WORKSPACE API TESTS
// =========================================================
//
// Regression tests:
//
// - Existing student submission
// - Empty student workspace
// - Missing submission HTTP 404
// - Unrelated HTTP 404
// - Authentication and permissions
// - Request cancellation
// - Explicit workspace initialization
// - Draft source preservation
// - Revision validation
// - Solution submission
//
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

const WORKSPACE_PATH =
    `/assignments/${SLUG}/submission/`;

const MISSING_SUBMISSION_MESSAGE =
    "No AssignmentSubmission matches the given query.";

const SUBMISSION = Object.freeze({
    id: 1,

    status: "draft",

    draft_code: "balance = 100000\n",

    draft_revision: 0,

    can_edit_draft: true,

    can_submit: true,

    attempt_count: 0,

    remaining_attempts: 3,

    has_remaining_attempts: true,
});


// =========================================================
// ERROR FACTORY
// =========================================================

const createHttpError = (
    status,
    detail,
    extra = {}
) => ({
    isAxiosError: true,

    response: {
        status,

        data: {
            detail,

            ...extra,
        },
    },
});


// =========================================================
// MAIN TEST SUITE
// =========================================================

describe("Assignment workspace API", () => {

    beforeEach(() => {
        jest.resetAllMocks();
    });


    // =====================================================
    // 01. EXISTING STUDENT SUBMISSION
    // =====================================================

    describe("Existing submission", () => {

        test("returns the existing private submission", async () => {

            api.get.mockResolvedValueOnce({
                data: SUBMISSION,
            });

            const result =
                await AssignmentService
                    .getAssignmentSubmission(SLUG);

            expect(result).toEqual(SUBMISSION);

            expect(api.get).toHaveBeenCalledTimes(1);

            expect(api.get).toHaveBeenCalledWith(
                WORKSPACE_PATH,

                {
                    params: {},

                    signal: undefined,
                }
            );

            expect(api.post).not.toHaveBeenCalled();

            expect(api.patch).not.toHaveBeenCalled();
        });


        test("preserves an enveloped submission response", async () => {

            const response = {
                submission: SUBMISSION,
            };

            api.get.mockResolvedValueOnce({
                data: response,
            });

            const result =
                await AssignmentService
                    .getAssignmentSubmission(SLUG);

            expect(result).toEqual(response);
        });

    });


    // =====================================================
    // 02. EMPTY STUDENT WORKSPACE
    // =====================================================

    describe("Empty workspace", () => {

        test("normalizes the specific missing submission error", async () => {

            api.get.mockRejectedValueOnce(
                createHttpError(
                    404,

                    MISSING_SUBMISSION_MESSAGE
                )
            );

            const result =
                await AssignmentService
                    .getAssignmentSubmission(SLUG);

            expect(result).toEqual({
                submission: null,
            });

            expect(api.post).not.toHaveBeenCalled();

            expect(api.patch).not.toHaveBeenCalled();
        });


        test("preserves a successful empty workspace response", async () => {

            api.get.mockResolvedValueOnce({
                data: {
                    submission: null,
                },
            });

            const result =
                await AssignmentService
                    .getAssignmentSubmission(SLUG);

            expect(result).toEqual({
                submission: null,
            });
        });


        test("preserves a successful null response", async () => {

            api.get.mockResolvedValueOnce({
                data: null,
            });

            const result =
                await AssignmentService
                    .getAssignmentSubmission(SLUG);

            expect(result).toBeNull();
        });


        test("does not automatically create a submission", async () => {

            api.get.mockRejectedValueOnce(
                createHttpError(
                    404,

                    MISSING_SUBMISSION_MESSAGE
                )
            );

            await AssignmentService
                .getAssignmentSubmission(SLUG);

            expect(api.get).toHaveBeenCalledTimes(1);

            expect(api.post).not.toHaveBeenCalled();
        });

    });


    // =====================================================
    // 03. UNRELATED HTTP ERRORS
    // =====================================================

    describe("HTTP error isolation", () => {

        test("does not hide a missing assignment error", async () => {

            const error =
                createHttpError(
                    404,

                    "No Assignment matches the given query."
                );

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignmentSubmission(SLUG)
            ).rejects.toBe(error);
        });


        test("does not hide a generic 404 error", async () => {

            const error =
                createHttpError(
                    404,

                    "Not found."
                );

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignmentSubmission(SLUG)
            ).rejects.toBe(error);
        });


        test.each([
            400,
            401,
            403,
            409,
            429,
            500,
            503,
        ])(
            "preserves HTTP %i errors",

            async (status) => {

                const error =
                    createHttpError(
                        status,

                        MISSING_SUBMISSION_MESSAGE
                    );

                api.get.mockRejectedValueOnce(error);

                await expect(
                    AssignmentService
                        .getAssignmentSubmission(SLUG)
                ).rejects.toBe(error);

                expect(api.post).not.toHaveBeenCalled();
            }
        );


        test("preserves network errors", async () => {

            const error = {
                code: "ERR_NETWORK",

                isAxiosError: true,
            };

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignmentSubmission(SLUG)
            ).rejects.toBe(error);
        });


        test("does not normalize errors from assignment detail", async () => {

            const error =
                createHttpError(
                    404,

                    MISSING_SUBMISSION_MESSAGE
                );

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignment(SLUG)
            ).rejects.toBe(error);
        });


        test("does not normalize errors from review endpoints", async () => {

            const error =
                createHttpError(
                    404,

                    MISSING_SUBMISSION_MESSAGE
                );

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService.getMyAttemptReview(
                    1,
                    2
                )
            ).rejects.toBe(error);
        });

    });


    // =====================================================
    // 04. REQUEST CANCELLATION
    // =====================================================

    describe("Request cancellation", () => {

        test("passes the AbortSignal to Axios", async () => {

            const controller =
                new AbortController();

            api.get.mockResolvedValueOnce({
                data: SUBMISSION,
            });

            await AssignmentService
                .getAssignmentSubmission(
                    SLUG,

                    {
                        signal: controller.signal,
                    }
                );

            expect(api.get).toHaveBeenCalledWith(
                WORKSPACE_PATH,

                {
                    params: {},

                    signal: controller.signal,
                }
            );
        });


        test("preserves Axios cancellation errors", async () => {

            const error = {
                name: "CanceledError",

                code: "ERR_CANCELED",

                isAxiosError: true,
            };

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignmentSubmission(SLUG)
            ).rejects.toBe(error);

            expect(
                getAssignmentError(error).isAborted
            ).toBe(true);
        });


        test("does not normalize a 404 after cancellation", async () => {

            const controller =
                new AbortController();

            const error =
                createHttpError(
                    404,

                    MISSING_SUBMISSION_MESSAGE
                );

            controller.abort();

            api.get.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .getAssignmentSubmission(
                        SLUG,

                        {
                            signal: controller.signal,
                        }
                    )
            ).rejects.toBe(error);
        });

    });


    // =====================================================
    // 05. EXPLICIT WORKSPACE INITIALIZATION
    // =====================================================

    describe("Start submission", () => {

        test("starts a private submission using POST", async () => {

            api.post.mockResolvedValueOnce({
                data: SUBMISSION,
            });

            const result =
                await AssignmentService
                    .startSubmission(SLUG);

            expect(result).toEqual(SUBMISSION);

            expect(api.post).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}start/`,

                {},

                {
                    signal: undefined,
                }
            );
        });


        test("passes cancellation options when starting", async () => {

            const controller =
                new AbortController();

            api.post.mockResolvedValueOnce({
                data: SUBMISSION,
            });

            await AssignmentService.startSubmission(
                SLUG,

                {
                    signal: controller.signal,
                }
            );

            expect(api.post).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}start/`,

                {},

                {
                    signal: controller.signal,
                }
            );
        });


        test("preserves initialization permission errors", async () => {

            const error =
                createHttpError(
                    403,

                    "Permission denied."
                );

            api.post.mockRejectedValueOnce(error);

            await expect(
                AssignmentService
                    .startSubmission(SLUG)
            ).rejects.toBe(error);
        });


        test("rejects invalid assignment slugs", () => {

            expect(() =>
                AssignmentService.startSubmission(
                    "../invalid"
                )
            ).toThrow(TypeError);

            expect(api.post).not.toHaveBeenCalled();
        });

    });


    // =====================================================
    // 06. SAVE PRIVATE DRAFT
    // =====================================================

    describe("Private draft saving", () => {

        test("preserves source code whitespace", async () => {

            const source =
                "\nwhile True:\n    print('FSociety')\n\n";

            const response = {
                ...SUBMISSION,

                draft_code: source,

                draft_revision: 1,
            };

            api.patch.mockResolvedValueOnce({
                data: response,
            });

            const result =
                await AssignmentService.saveDraft(
                    SLUG,

                    {
                        draft_code: source,

                        expected_revision: 0,
                    }
                );

            expect(api.patch).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}draft/`,

                {
                    draft_code: source,

                    expected_revision: 0,
                },

                {
                    signal: undefined,
                }
            );

            expect(result).toEqual(response);

            expect(result.draft_code).toBe(source);
        });


        test("allows an empty draft", async () => {

            api.patch.mockResolvedValueOnce({
                data: {
                    ...SUBMISSION,

                    draft_code: "",

                    draft_revision: 1,
                },
            });

            await AssignmentService.saveDraft(
                SLUG,

                {
                    draft_code: "",

                    expected_revision: 0,
                }
            );

            expect(api.patch).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}draft/`,

                {
                    draft_code: "",

                    expected_revision: 0,
                },

                {
                    signal: undefined,
                }
            );
        });


        test.each([
            -1,
            1.5,
            "1",
            null,
            undefined,
            NaN,
            Infinity,
        ])(
            "rejects invalid revision: %p",

            (revision) => {

                expect(() =>
                    AssignmentService.saveDraft(
                        SLUG,

                        {
                            draft_code: "print('Hello')",

                            expected_revision: revision,
                        }
                    )
                ).toThrow(TypeError);

                expect(api.patch).not.toHaveBeenCalled();
            }
        );


        test("rejects non-string source code", () => {

            expect(() =>
                AssignmentService.saveDraft(
                    SLUG,

                    {
                        draft_code: {
                            code: "print(1)",
                        },

                        expected_revision: 0,
                    }
                )
            ).toThrow(TypeError);

            expect(api.patch).not.toHaveBeenCalled();
        });


        test("preserves revision conflict information", async () => {

            const error =
                createHttpError(
                    409,

                    "Draft revision conflict.",

                    {
                        code: "revision_conflict",

                        current_revision: 5,
                    }
                );

            api.patch.mockRejectedValueOnce(error);

            await expect(
                AssignmentService.saveDraft(
                    SLUG,

                    {
                        draft_code: "print(1)",

                        expected_revision: 3,
                    }
                )
            ).rejects.toBe(error);

            const normalized =
                getAssignmentError(error);

            expect(normalized).toMatchObject({
                status: 409,

                isConflict: true,

                currentRevision: 5,

                code: "revision_conflict",
            });
        });

    });


    // =====================================================
    // 07. SUBMIT SOLUTION
    // =====================================================

    describe("Solution submission", () => {

        test("submits only the confirmed revision and note", async () => {

            const response = {
                submission: {
                    ...SUBMISSION,

                    status: "submitted",

                    draft_revision: 2,

                    attempt_count: 1,
                },

                attempt: {
                    id: 10,

                    attempt_number: 1,
                },

                created: true,
            };

            api.post.mockResolvedValueOnce({
                data: response,
            });

            const result =
                await AssignmentService.submitSolution(
                    SLUG,

                    {
                        expected_revision: 2,

                        student_note: "Topshiriq bajarildi.",

                        // Extra fields must not be transmitted.

                        draft_code: "print(123)",

                        score: 100,

                        reward_coins: 999,
                    }
                );

            expect(api.post).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}submit/`,

                {
                    expected_revision: 2,

                    student_note: "Topshiriq bajarildi.",
                },

                {
                    signal: undefined,
                }
            );

            expect(result).toEqual(response);
        });


        test("uses an empty note by default", async () => {

            api.post.mockResolvedValueOnce({
                data: {
                    submission: SUBMISSION,

                    created: true,
                },
            });

            await AssignmentService.submitSolution(
                SLUG,

                {
                    expected_revision: 0,
                }
            );

            expect(api.post).toHaveBeenCalledWith(
                `${WORKSPACE_PATH}submit/`,

                {
                    expected_revision: 0,

                    student_note: "",
                },

                {
                    signal: undefined,
                }
            );
        });


        test("preserves an idempotent submission response", async () => {

            const response = {
                submission: SUBMISSION,

                attempt: {
                    id: 10,
                },

                created: false,
            };

            api.post.mockResolvedValueOnce({
                data: response,
            });

            const result =
                await AssignmentService.submitSolution(
                    SLUG,

                    {
                        expected_revision: 0,
                    }
                );

            expect(result.created).toBe(false);

            expect(result).toEqual(response);

            expect(api.post).toHaveBeenCalledTimes(1);
        });


        test("rejects invalid submission revisions", () => {

            expect(() =>
                AssignmentService.submitSolution(
                    SLUG,

                    {
                        expected_revision: -1,
                    }
                )
            ).toThrow(TypeError);

            expect(api.post).not.toHaveBeenCalled();
        });


        test("rejects non-string student notes", () => {

            expect(() =>
                AssignmentService.submitSolution(
                    SLUG,

                    {
                        expected_revision: 0,

                        student_note: 123,
                    }
                )
            ).toThrow(TypeError);

            expect(api.post).not.toHaveBeenCalled();
        });


        test("does not automatically retry failed submissions", async () => {

            const error =
                createHttpError(
                    503,

                    "Service unavailable."
                );

            api.post.mockRejectedValueOnce(error);

            await expect(
                AssignmentService.submitSolution(
                    SLUG,

                    {
                        expected_revision: 0,
                    }
                )
            ).rejects.toBe(error);

            expect(api.post).toHaveBeenCalledTimes(1);
        });

    });

});