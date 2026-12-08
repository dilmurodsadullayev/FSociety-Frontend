
// src/features/assignments/mentorReviewUtils.test.js

import {
    MENTOR_REVIEW_LIMITS,
    createReviewDraft,
    normalizeReviewScore,
    getReviewScoreInfo,
    isValidReviewResourceId,
    isValidReviewTarget,
    isLatestReviewAttempt,
    isReviewableSubmission,
    isMatchingFinalizedReview,
    getReviewRewardPreview,
    validateMentorReviewNote,
    validateMentorReviewDraft,
    buildMentorReviewPayload,
} from "../../utils/assignments/mentorReviewUtils";

import {
    REVIEW_DECISION,
    REVIEW_NOTE_TYPE,
    REVIEW_NOTE_SEVERITY,
    SUBMISSION_STATUS,
} from "../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR REVIEW UTILITIES TESTS
// =========================================================

const SUBMISSION = {
    id: 20,
    status: SUBMISSION_STATUS.SUBMITTED,
    attempt_count: 2,
    remaining_attempts: 1,
    awarded_coins: 0,

    assignment: {
        id: 10,
        slug: "python-mini-bankomat",
        title: "Python Mini Bankomat",
        reward_coins: 30,
    },
};

const ATTEMPT = {
    id: 30,
    submission: 20,
    attempt_number: 2,
    source_code: "balance = 100\nprint(balance)",
    line_count: 2,
};

const DRAFT = {
    score: "85",
    decision: REVIEW_DECISION.ACCEPTED,
    feedback: "Yaxshi bajarilgan.",
};

const LINE_NOTE = {
    note_type: REVIEW_NOTE_TYPE.LINE,
    severity: REVIEW_NOTE_SEVERITY.SUGGESTION,
    start_line: 1,
    end_line: 2,
    message: "O‘zgaruvchiga tushunarli nom bering.",
};

const GENERAL_NOTE = {
    note_type: REVIEW_NOTE_TYPE.GENERAL,
    severity: REVIEW_NOTE_SEVERITY.PRAISE,
    start_line: null,
    end_line: null,
    message: "Ajoyib natija!",
};

const REVIEW = {
    id: 40,
    submission_id: 20,
    attempt: 30,
    score: 85,
    decision: REVIEW_DECISION.ACCEPTED,
    feedback: DRAFT.feedback,
    reward_coins: 30,
    notes: [LINE_NOTE],
};

const validateDraft = (
    draft = DRAFT,
    notes = [],
    lineCount = ATTEMPT.line_count
) => validateMentorReviewDraft({
    draft,
    notes,
    lineCount,
});

// =========================================================
// REVIEW SCORE
// =========================================================

describe("Mentor review score", () => {
    test.each([
        [0, 0],
        [100, 100],
        [85, 85],
        ["0", 0],
        ["85", 85],
        ["100", 100],
        [" 85 ", 85],
    ])("normalizes score %p", (value, expected) => {
        expect(
            normalizeReviewScore(value)
        ).toBe(expected);
    });

    test.each([
        -1,
        101,
        85.5,
        NaN,
        Infinity,
        null,
        undefined,
        true,
        false,
        "",
        " ",
        "85.5",
        "abc",
        "1e2",
        [],
        {},
    ])("rejects invalid score %p", (value) => {
        expect(
            normalizeReviewScore(value)
        ).toBeNull();
    });

    test("zero is a valid score", () => {
        expect(
            getReviewScoreInfo(0).score
        ).toBe(0);
    });

    test("empty score is not converted into zero", () => {
        expect(
            getReviewScoreInfo("").score
        ).toBeNull();
    });
});

// =========================================================
// REVIEW DRAFT
// =========================================================

describe("Mentor review draft", () => {
    test("creates independent empty drafts", () => {
        const first = createReviewDraft();
        const second = createReviewDraft();

        first.score = "100";

        expect(second).toEqual({
            score: "",
            decision: "",
            feedback: "",
        });
    });

    test("accepts a valid review", () => {
        expect(
            validateDraft(DRAFT, [LINE_NOTE])
        ).toEqual({
            valid: true,
            errors: {},
        });
    });

    test("requires explicit score and decision", () => {
        const result = validateDraft(
            createReviewDraft()
        );

        expect(result.valid).toBe(false);
        expect(result.errors.score).toBeTruthy();
        expect(result.errors.decision).toBeTruthy();
    });

    test("allows empty feedback when accepted", () => {
        const result = validateDraft({
            ...DRAFT,
            feedback: "",
        });

        expect(result.valid).toBe(true);
    });

    test("requires feedback when requesting changes", () => {
        const result = validateDraft({
            ...DRAFT,
            decision: REVIEW_DECISION.CHANGES_REQUESTED,
            feedback: " ",
        });

        expect(result.valid).toBe(false);
        expect(result.errors.feedback).toBeTruthy();
    });

    test("rejects unsupported review decision", () => {
        const result = validateDraft({
            ...DRAFT,
            decision: "approved",
        });

        expect(result.valid).toBe(false);
        expect(result.errors.decision).toBeTruthy();
    });

    test("accepts maximum feedback length", () => {
        const result = validateDraft({
            ...DRAFT,
            feedback: "a".repeat(
                MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH
            ),
        });

        expect(result.valid).toBe(true);
    });

    test("rejects oversized feedback", () => {
        const result = validateDraft({
            ...DRAFT,
            feedback: "a".repeat(
                MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH + 1
            ),
        });

        expect(result.valid).toBe(false);
        expect(result.errors.feedback).toBeTruthy();
    });

    test("rejects non-string feedback", () => {
        expect(
            validateDraft({
                ...DRAFT,
                feedback: 123,
            }).valid
        ).toBe(false);
    });
});

// =========================================================
// REVIEW NOTE VALIDATION
// =========================================================

describe("Mentor review notes", () => {
    test("accepts valid line note", () => {
        expect(
            validateMentorReviewNote(
                LINE_NOTE,
                2
            )
        ).toBe("");
    });

    test("accepts a note on a single line", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                start_line: 2,
                end_line: 2,
            }, 2)
        ).toBe("");
    });

    test("accepts general note without source lines", () => {
        expect(
            validateMentorReviewNote(
                GENERAL_NOTE,
                0
            )
        ).toBe("");
    });

    test.each([
        [0, 1],
        [-1, 1],
        [2, 1],
        [1, 3],
        [1.5, 2],
        [1, 2.5],
        ["1", 2],
        [1, null],
        [null, 2],
    ])(
        "rejects invalid line range %p to %p",
        (startLine, endLine) => {
            const result = validateMentorReviewNote({
                ...LINE_NOTE,
                start_line: startLine,
                end_line: endLine,
            }, 2);

            expect(result).toBeTruthy();
        }
    );

    test("rejects general notes containing line numbers", () => {
        expect(
            validateMentorReviewNote({
                ...GENERAL_NOTE,
                start_line: 1,
                end_line: 2,
            }, 2)
        ).toBeTruthy();
    });

    test("rejects line notes for empty code", () => {
        expect(
            validateMentorReviewNote(
                LINE_NOTE,
                0
            )
        ).toBeTruthy();
    });

    test("rejects empty note messages", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                message: " ",
            }, 2)
        ).toBeTruthy();
    });

    test("rejects unknown note severity", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                severity: "critical",
            }, 2)
        ).toBeTruthy();
    });

    test("rejects unknown note type", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                note_type: "unknown",
            }, 2)
        ).toBeTruthy();
    });

    test("accepts maximum note length", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                message: "a".repeat(
                    MENTOR_REVIEW_LIMITS.MAX_NOTE_LENGTH
                ),
            }, 2)
        ).toBe("");
    });

    test("rejects oversized notes", () => {
        expect(
            validateMentorReviewNote({
                ...LINE_NOTE,
                message: "a".repeat(
                    MENTOR_REVIEW_LIMITS.MAX_NOTE_LENGTH + 1
                ),
            }, 2)
        ).toBeTruthy();
    });

    test("accepts 100 notes", () => {
        const notes = Array.from(
            { length: 100 },
            () => ({ ...GENERAL_NOTE })
        );

        expect(
            validateDraft(DRAFT, notes).valid
        ).toBe(true);
    });

    test("rejects 101 notes", () => {
        const notes = Array.from(
            { length: 101 },
            () => ({ ...GENERAL_NOTE })
        );

        const result = validateDraft(DRAFT, notes);

        expect(result.valid).toBe(false);
        expect(result.errors.notes).toBeTruthy();
    });

    test("rejects invalid note collection", () => {
        expect(
            validateDraft(DRAFT, null).valid
        ).toBe(false);
    });

    test("reports the position of an invalid note", () => {
        const result = validateDraft(DRAFT, [
            GENERAL_NOTE,
            {
                ...LINE_NOTE,
                end_line: 999,
            },
        ]);

        expect(result.valid).toBe(false);

        expect(result.errors.notes)
            .toContain("2-izoh");
    });
});

// =========================================================
// RESOURCE VALIDATION
// =========================================================

describe("Mentor review resource validation", () => {
    test.each([
        1,
        "30",
        "9223372036854775807",
    ])("accepts resource ID %p", (value) => {
        expect(
            isValidReviewResourceId(value)
        ).toBe(true);
    });

    test.each([
        0,
        -1,
        1.5,
        null,
        undefined,
        "",
        "01",
        "../30",
        "1/2",
        "9223372036854775808",
        Number.MAX_SAFE_INTEGER + 1,
    ])("rejects resource ID %p", (value) => {
        expect(
            isValidReviewResourceId(value)
        ).toBe(false);
    });

    test("accepts matching submission and attempt", () => {
        expect(
            isValidReviewTarget(
                SUBMISSION,
                ATTEMPT
            )
        ).toBe(true);
    });

    test("rejects attempts belonging to another submission", () => {
        expect(
            isValidReviewTarget(
                SUBMISSION,
                {
                    ...ATTEMPT,
                    submission: 999,
                }
            )
        ).toBe(false);
    });

    test("rejects missing source code", () => {
        expect(
            isValidReviewTarget(
                SUBMISSION,
                {
                    ...ATTEMPT,
                    source_code: null,
                }
            )
        ).toBe(false);
    });

    test("recognizes the latest attempt", () => {
        expect(
            isLatestReviewAttempt(
                SUBMISSION,
                ATTEMPT
            )
        ).toBe(true);
    });

    test("rejects old attempts for review", () => {
        expect(
            isLatestReviewAttempt(
                SUBMISSION,
                {
                    ...ATTEMPT,
                    attempt_number: 1,
                }
            )
        ).toBe(false);
    });

    test.each([
        SUBMISSION_STATUS.SUBMITTED,
        SUBMISSION_STATUS.UNDER_REVIEW,
    ])("allows review for %s", (status) => {
        expect(
            isReviewableSubmission({
                ...SUBMISSION,
                status,
            })
        ).toBe(true);
    });

    test.each([
        SUBMISSION_STATUS.DRAFT,
        SUBMISSION_STATUS.ACCEPTED,
        SUBMISSION_STATUS.CHANGES_REQUESTED,
    ])("disallows review for %s", (status) => {
        expect(
            isReviewableSubmission({
                ...SUBMISSION,
                status,
            })
        ).toBe(false);
    });
});

// =========================================================
// REWARD PREVIEW
// =========================================================

describe("Mentor review reward preview", () => {
    test("accepted review uses configured reward", () => {
        expect(
            getReviewRewardPreview(
                SUBMISSION,
                REVIEW_DECISION.ACCEPTED
            )
        ).toBe(30);
    });

    test("changes requested does not award coins", () => {
        expect(
            getReviewRewardPreview(
                SUBMISSION,
                REVIEW_DECISION.CHANGES_REQUESTED
            )
        ).toBe(0);
    });

    test("unknown decision has no reward preview", () => {
        expect(
            getReviewRewardPreview(
                SUBMISSION,
                ""
            )
        ).toBeNull();
    });

    test.each([-1, 1.5, 100001, null, "30"])(
        "rejects invalid reward %p",
        (reward) => {
            expect(
                getReviewRewardPreview({
                    ...SUBMISSION,
                    assignment: {
                        ...SUBMISSION.assignment,
                        reward_coins: reward,
                    },
                }, REVIEW_DECISION.ACCEPTED)
            ).toBeNull();
        }
    );
});

// =========================================================
// FINALIZED REVIEW RESPONSE
// =========================================================

describe("Finalized review response", () => {
    test("accepts matching finalized review", () => {
        expect(
            isMatchingFinalizedReview(
                REVIEW,
                SUBMISSION,
                ATTEMPT
            )
        ).toBe(true);
    });

    test("rejects a different submission review", () => {
        expect(
            isMatchingFinalizedReview({
                ...REVIEW,
                submission_id: 999,
            }, SUBMISSION, ATTEMPT)
        ).toBe(false);
    });

    test("rejects a different attempt review", () => {
        expect(
            isMatchingFinalizedReview({
                ...REVIEW,
                attempt: 999,
            }, SUBMISSION, ATTEMPT)
        ).toBe(false);
    });

    test("rejects an out-of-range review score", () => {
        expect(
            isMatchingFinalizedReview({
                ...REVIEW,
                score: 101,
            }, SUBMISSION, ATTEMPT)
        ).toBe(false);
    });

    test("rejects reward on changes-requested review", () => {
        expect(
            isMatchingFinalizedReview({
                ...REVIEW,
                decision: REVIEW_DECISION.CHANGES_REQUESTED,
                reward_coins: 30,
            }, SUBMISSION, ATTEMPT)
        ).toBe(false);
    });
});

// =========================================================
// SAFE FINALIZE PAYLOAD
// =========================================================

describe("Mentor finalize payload", () => {
    test("builds backend-compatible payload", () => {
        const result = buildMentorReviewPayload({
            draft: DRAFT,
            notes: [LINE_NOTE, GENERAL_NOTE],
            lineCount: 2,
        });

        expect(result.valid).toBe(true);

        expect(result.payload).toEqual({
            score: 85,
            decision: REVIEW_DECISION.ACCEPTED,
            feedback: DRAFT.feedback,
            notes: [
                LINE_NOTE,
                GENERAL_NOTE,
            ],
        });
    });

    test("removes client-controlled sensitive fields", () => {
        const result = buildMentorReviewPayload({
            draft: {
                ...DRAFT,
                reward_coins: 100000,
                awarded_coins: 100000,
                reviewer: 999,
                student: 999,
                status: "accepted",
            },
            notes: [{
                ...LINE_NOTE,
                id: 999,
                reviewer: 999,
                submission: 999,
            }],
            lineCount: 2,
        });

        expect(result.valid).toBe(true);

        expect(result.payload).toEqual({
            score: 85,
            decision: REVIEW_DECISION.ACCEPTED,
            feedback: DRAFT.feedback,
            notes: [LINE_NOTE],
        });
    });

    test("trims review and note messages", () => {
        const result = buildMentorReviewPayload({
            draft: {
                ...DRAFT,
                feedback: "  Yaxshi!  ",
            },
            notes: [{
                ...GENERAL_NOTE,
                message: "  Ajoyib!  ",
            }],
            lineCount: 2,
        });

        expect(result.payload.feedback)
            .toBe("Yaxshi!");

        expect(result.payload.notes[0].message)
            .toBe("Ajoyib!");
    });

    test("never produces payload for invalid draft", () => {
        const result = buildMentorReviewPayload({
            draft: {
                ...DRAFT,
                score: 101,
            },
            notes: [],
            lineCount: 2,
        });

        expect(result.valid).toBe(false);
        expect(result.payload).toBeNull();
        expect(result.errors.score).toBeTruthy();
    });
});
