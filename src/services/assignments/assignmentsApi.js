// src/services/assignments/assignmentsApi.js

import api from "../api";


// =========================================================
// FSOCIETY — ASSIGNMENTS API SERVICE
// =========================================================
//
// Features:
//
// - Assignment catalog
// - Assignment lifecycle
// - Topic and language catalog
// - Student submissions
// - Private draft autosave
// - Immutable submission attempts
// - Daily task submission integration
// - Mentor dashboard
// - Mentor code review
// - Review history
// - Request cancellation
// - Structured error handling
//
// =========================================================


// =========================================================
// BASE CONFIGURATION
// =========================================================

const BASE_PATH = "/assignments/";

const SLUG_PATTERN = /^[a-zA-Z0-9_-]+$/;

const ID_PATTERN = /^[1-9]\d*$/;


// =========================================================
// ASSIGNMENT STATUS
// =========================================================

export const ASSIGNMENT_STATUS = Object.freeze({
    DRAFT: "draft",

    PUBLISHED: "published",

    CLOSED: "closed",

    ARCHIVED: "archived",
});


// =========================================================
// SUBMISSION STATUS
// =========================================================

export const SUBMISSION_STATUS = Object.freeze({
    DRAFT: "draft",

    SUBMITTED: "submitted",

    UNDER_REVIEW: "under_review",

    CHANGES_REQUESTED: "changes_requested",

    ACCEPTED: "accepted",
});


// =========================================================
// ASSIGNMENT DIFFICULTY
// =========================================================

export const ASSIGNMENT_DIFFICULTY = Object.freeze({
    EASY: "easy",

    MEDIUM: "medium",

    HARD: "hard",
});


// =========================================================
// ASSIGNMENT AUDIENCE
// =========================================================

export const ASSIGNMENT_AUDIENCE = Object.freeze({
    ALL: "all",

    SELECTED: "selected",
});


// =========================================================
// REVIEW DECISION
// =========================================================

export const REVIEW_DECISION = Object.freeze({
    ACCEPTED: "accepted",

    CHANGES_REQUESTED: "changes_requested",
});


// =========================================================
// REVIEW NOTE TYPE
// =========================================================

export const REVIEW_NOTE_TYPE = Object.freeze({
    GENERAL: "general",

    LINE: "line",
});


// =========================================================
// REVIEW NOTE SEVERITY
// =========================================================

export const REVIEW_NOTE_SEVERITY = Object.freeze({
    INFO: "info",

    SUGGESTION: "suggestion",

    WARNING: "warning",

    ERROR: "error",

    PRAISE: "praise",
});


// =========================================================
// ERROR MESSAGES
// =========================================================

const ERROR_MESSAGES = Object.freeze({
    400: "Kiritilgan ma’lumotlarni tekshiring.",

    401: "Tizimga qayta kirish talab qilinadi.",

    403: "Bu amalni bajarish uchun ruxsat yo‘q.",

    404: "So‘ralgan ma’lumot topilmadi.",

    405: "Ushbu amal mavjud emas.",

    409: "Ma’lumotlar o‘zgargan. Qaytadan tekshiring.",

    413: "Yuborilgan ma’lumot hajmi juda katta.",

    429: "Juda ko‘p so‘rov yuborildi.",

    500: "Serverda xatolik yuz berdi.",

    502: "Server vaqtincha ishlamayapti.",

    503: "Xizmat vaqtincha mavjud emas.",

    504: "Server javob berishga ulgurmagan.",
});


// =========================================================
// OBJECT VALIDATION
// =========================================================

const isRecord = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);


// =========================================================
// SLUG VALIDATION
// =========================================================

export const normalizeAssignmentSlug = (slug) => {
    if (typeof slug !== "string") {
        throw new TypeError(
            "Topshiriq slug qiymati matn bo‘lishi kerak."
        );
    }

    const normalized = slug.trim();

    if (
        !normalized ||
        !SLUG_PATTERN.test(normalized)
    ) {
        throw new TypeError(
            "Topshiriq slug formati noto‘g‘ri."
        );
    }

    return normalized;
};


// =========================================================
// RESOURCE ID VALIDATION
// =========================================================

export const normalizeAssignmentResourceId = (
    value,
    fieldName = "ID"
) => {

    if (
        typeof value === "number" &&
        (
            !Number.isSafeInteger(value) ||
            value <= 0
        )
    ) {
        throw new TypeError(
            `${fieldName} noto‘g‘ri.`
        );
    }

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        throw new TypeError(
            `${fieldName} noto‘g‘ri.`
        );
    }

    const normalized =
        String(value).trim();

    if (!ID_PATTERN.test(normalized)) {
        throw new TypeError(
            `${fieldName} musbat butun son bo‘lishi kerak.`
        );
    }

    return normalized;
};


// =========================================================
// REVISION VALIDATION
// =========================================================

export const validateDraftRevision = (revision) => {
    if (
        !Number.isSafeInteger(revision) ||
        revision < 0
    ) {
        throw new TypeError(
            "Draft revision noto‘g‘ri."
        );
    }

    return revision;
};


// =========================================================
// ASSIGNMENT PATHS
// =========================================================

export const getAssignmentDetailPath = (slug) =>
    `${BASE_PATH}${normalizeAssignmentSlug(slug)}/`;


const getAssignmentSubmissionPath = (slug) =>
    `${getAssignmentDetailPath(slug)}submission/`;


// =========================================================
// STUDENT SUBMISSION PATHS
// =========================================================

const getStudentSubmissionsPath = () =>
    `${BASE_PATH}my-submissions/`;


const getStudentSubmissionPath = (submissionId) =>
    `${getStudentSubmissionsPath()}${normalizeAssignmentResourceId(
        submissionId,
        "Submission ID"
    )}/`;


const getStudentAttemptsPath = (submissionId) =>
    `${getStudentSubmissionPath(submissionId)}attempts/`;


const getStudentAttemptPath = (
    submissionId,
    attemptId
) =>
    `${getStudentAttemptsPath(submissionId)}${normalizeAssignmentResourceId(
        attemptId,
        "Attempt ID"
    )}/`;


// =========================================================
// MENTOR SUBMISSION PATHS
// =========================================================

const getMentorSubmissionsPath = () =>
    `${BASE_PATH}mentor/submissions/`;


const getMentorSubmissionPath = (submissionId) =>
    `${getMentorSubmissionsPath()}${normalizeAssignmentResourceId(
        submissionId,
        "Submission ID"
    )}/`;


const getMentorAttemptsPath = (submissionId) =>
    `${getMentorSubmissionPath(submissionId)}attempts/`;


const getMentorAttemptPath = (
    submissionId,
    attemptId
) =>
    `${getMentorAttemptsPath(submissionId)}${normalizeAssignmentResourceId(
        attemptId,
        "Attempt ID"
    )}/`;


// =========================================================
// HTTP GET
// =========================================================

const get = async (
    path,
    params = {},
    { signal } = {}
) => {

    const response = await api.get(
        path,

        {
            params,

            signal,
        }
    );

    return response.data;
};


// =========================================================
// HTTP POST
// =========================================================

const post = async (
    path,
    data = {},
    { signal } = {}
) => {

    const response = await api.post(
        path,

        data,

        {
            signal,
        }
    );

    return response.data;
};


// =========================================================
// HTTP PATCH
// =========================================================

const patch = async (
    path,
    data,
    { signal } = {}
) => {

    const response = await api.patch(
        path,

        data,

        {
            signal,
        }
    );

    return response.data;
};


// =========================================================
// STRUCTURED ASSIGNMENT ERROR
// =========================================================

export const getAssignmentError = (error) => {

    // =====================================================
    // RESPONSE STATUS
    // =====================================================

    const status = Number.isInteger(
        error?.response?.status
    )
        ? error.response.status
        : null;


    // =====================================================
    // RESPONSE DATA
    // =====================================================

    const responseData =
        error?.response?.data;

    const data = isRecord(responseData)
        ? responseData
        : null;


    // =====================================================
    // REQUEST CANCELLATION
    // =====================================================

    const aborted =
        error?.code === "ERR_CANCELED" ||
        error?.name === "AbortError" ||
        error?.name === "CanceledError";


    // =====================================================
    // ERROR MESSAGE
    // =====================================================

    let message;

    if (aborted) {

        message = "So‘rov bekor qilindi.";

    } else if (
        typeof data?.detail === "string" &&
        data.detail.trim()
    ) {

        message = data.detail;

    } else if (
        typeof data?.message === "string" &&
        data.message.trim()
    ) {

        message = data.message;

    } else if (status) {

        message =
            ERROR_MESSAGES[status] ||
            "So‘rovni bajarishda xatolik yuz berdi.";

    } else if (error instanceof TypeError) {

        message = error.message;

    } else {

        message =
            "Server bilan bog‘lanib bo‘lmadi. Internetni tekshiring.";
    }


    // =====================================================
    // NORMALIZED ERROR RESPONSE
    // =====================================================

    return {
        status,

        message,

        code:
            typeof data?.code === "string"
                ? data.code
                : null,

        details:
            status === 400 ||
            status === 409
                ? data
                : null,

        currentRevision:
            Number.isSafeInteger(
                data?.current_revision
            )
                ? data.current_revision
                : null,

        currentStatus:
            typeof data?.current_status === "string"
                ? data.current_status
                : null,

        isConflict:
            status === 409,

        isValidationError:
            status === 400,

        isUnauthorized:
            status === 401,

        isForbidden:
            status === 403,

        isNotFound:
            status === 404,

        isAborted:
            aborted,

        isNetworkError:
            status === null &&
            !aborted &&
            Boolean(error?.isAxiosError),
    };
};


// =========================================================
// ASSIGNMENT SERVICE
// =========================================================

const AssignmentService = {

    // =====================================================
    // ASSIGNMENT CATALOG
    // =====================================================


    // =====================================================
    // 1. GET ASSIGNMENTS
    // =====================================================

    getAssignments(
        params = {},
        options = {}
    ) {
        return get(
            BASE_PATH,
            params,
            options
        );
    },


    // =====================================================
    // 2. GET ASSIGNMENT DETAIL
    // =====================================================

    getAssignment(
        slug,
        options = {}
    ) {
        return get(
            getAssignmentDetailPath(slug),
            {},
            options
        );
    },


    // =====================================================
    // 3. GET TOPICS
    // =====================================================

    getTopics(
        params = {},
        options = {}
    ) {
        return get(
            `${BASE_PATH}topics/`,
            params,
            options
        );
    },


    // =====================================================
    // 4. GET LANGUAGES
    // =====================================================

    getLanguages(
        params = {},
        options = {}
    ) {
        return get(
            `${BASE_PATH}languages/`,
            params,
            options
        );
    },


    // =====================================================
    // ASSIGNMENT MANAGEMENT
    // =====================================================


    // =====================================================
    // 5. CREATE ASSIGNMENT
    // =====================================================

    createAssignment(
        data,
        options = {}
    ) {
        return post(
            BASE_PATH,
            data,
            options
        );
    },


    // =====================================================
    // 6. UPDATE ASSIGNMENT
    // =====================================================

    updateAssignment(
        slug,
        data,
        options = {}
    ) {
        return patch(
            getAssignmentDetailPath(slug),
            data,
            options
        );
    },


    // =====================================================
    // 7. PUBLISH ASSIGNMENT
    // =====================================================

    publishAssignment(
        slug,
        options = {}
    ) {
        return post(
            `${getAssignmentDetailPath(slug)}publish/`,
            {},
            options
        );
    },


    // =====================================================
    // 8. CLOSE ASSIGNMENT
    // =====================================================

    closeAssignment(
        slug,
        options = {}
    ) {
        return post(
            `${getAssignmentDetailPath(slug)}close/`,
            {},
            options
        );
    },


    // =====================================================
    // 9. ARCHIVE ASSIGNMENT
    // =====================================================

    archiveAssignment(
        slug,
        options = {}
    ) {
        return post(
            `${getAssignmentDetailPath(slug)}archive/`,
            {},
            options
        );
    },


    // =====================================================
    // STUDENT — ASSIGNMENT WORKSPACE
    // =====================================================


    // =====================================================
    // 10. GET ASSIGNMENT SUBMISSION
    // =====================================================

    getAssignmentSubmission(
        slug,
        options = {}
    ) {
        return get(
            getAssignmentSubmissionPath(slug),
            {},
            options
        ).catch((error) => {

            const status =
                error?.response?.status;

            const detail =
                error?.response?.data?.detail;


            // Missing submission means an empty workspace.

            if (
                !options.signal?.aborted &&

                status === 404 &&

                detail ===
                    "No AssignmentSubmission matches the given query."
            ) {
                return {
                    submission: null,
                };
            }


            // Preserve all other errors.

            throw error;
        });
    },


    // =====================================================
    // 11. START SUBMISSION
    // =====================================================

    startSubmission(
        slug,
        options = {}
    ) {
        return post(
            `${getAssignmentSubmissionPath(slug)}start/`,
            {},
            options
        );
    },


    // =====================================================
    // 12. SAVE PRIVATE DRAFT
    // =====================================================

    saveDraft(
        slug,
        {
            draft_code,
            expected_revision,
        },
        options = {}
    ) {

        // Validate source code

        if (typeof draft_code !== "string") {
            throw new TypeError(
                "Dastur kodi matn bo‘lishi kerak."
            );
        }


        // Save draft

        return patch(
            `${getAssignmentSubmissionPath(slug)}draft/`,

            {
                draft_code,

                expected_revision:
                    validateDraftRevision(
                        expected_revision
                    ),
            },

            options
        );
    },


    // =====================================================
    // 13. SUBMIT IMMUTABLE ATTEMPT
    // =====================================================
    //
    // Supports:
    //
    // - Regular assignment submission
    // - Daily task submission
    // - Draft revision validation
    // - Student note validation
    // - Daily item ID validation
    // - AbortController
    //
    // =====================================================

    submitSolution(
        slug,
        {
            expected_revision,
            student_note = "",
        },
        options = {}
    ) {

        // =================================================
        // VALIDATE STUDENT NOTE
        // =================================================

        if (typeof student_note !== "string") {
            throw new TypeError(
                "O‘quvchi izohi matn bo‘lishi kerak."
            );
        }


        // =================================================
        // DAILY TASK CONTEXT
        // =================================================

        const id = options.daily_item_id;

        let query = "";


        // =================================================
        // DAILY ITEM ID VALIDATION
        // =================================================

        if (id !== undefined) {

            const raw = String(id);

            if (
                (
                    typeof id !== "string" &&
                    !Number.isSafeInteger(id)
                ) ||

                !/^[0-9]{1,19}$/.test(raw) ||

                /^0+$/.test(raw) ||

                (
                    raw.length === 19 &&
                    raw > "9223372036854775807"
                )
            ) {
                throw new TypeError(
                    "Kunlik topshiriq ID si noto‘g‘ri."
                );
            }


            // Build daily task query parameter

            query = "?daily_item_id=" + raw;
        }


        // =================================================
        // SUBMIT SOLUTION
        // =================================================

        return post(
            `${getAssignmentSubmissionPath(slug)}submit/${query}`,

            {
                expected_revision:
                    validateDraftRevision(
                        expected_revision
                    ),

                student_note,
            },

            options
        );
    },


    // =====================================================
    // STUDENT — SUBMISSION HISTORY
    // =====================================================


    // =====================================================
    // 14. MY SUBMISSIONS
    // =====================================================

    getMySubmissions(
        params = {},
        options = {}
    ) {
        return get(
            getStudentSubmissionsPath(),
            params,
            options
        );
    },


    // =====================================================
    // 15. MY SUBMISSION DETAIL
    // =====================================================

    getMySubmission(
        submissionId,
        options = {}
    ) {
        return get(
            getStudentSubmissionPath(submissionId),
            {},
            options
        );
    },


    // =====================================================
    // 16. MY ATTEMPT HISTORY
    // =====================================================

    getMyAttempts(
        submissionId,
        params = {},
        options = {}
    ) {
        return get(
            getStudentAttemptsPath(submissionId),
            params,
            options
        );
    },


    // =====================================================
    // 17. MY ATTEMPT DETAIL
    // =====================================================

    getMyAttempt(
        submissionId,
        attemptId,
        options = {}
    ) {
        return get(
            getStudentAttemptPath(
                submissionId,
                attemptId
            ),
            {},
            options
        );
    },


    // =====================================================
    // 18. MY REVIEW HISTORY
    // =====================================================

    getMyReviews(
        submissionId,
        params = {},
        options = {}
    ) {
        return get(
            `${getStudentSubmissionPath(submissionId)}reviews/`,
            params,
            options
        );
    },


    // =====================================================
    // 19. MY ATTEMPT REVIEW
    // =====================================================

    getMyAttemptReview(
        submissionId,
        attemptId,
        options = {}
    ) {
        return get(
            `${getStudentAttemptPath(
                submissionId,
                attemptId
            )}review/`,
            {},
            options
        );
    },


    // =====================================================
    // MENTOR — SUBMISSION MANAGEMENT
    // =====================================================


    // =====================================================
    // 20. MENTOR SUBMISSIONS
    // =====================================================

    getMentorSubmissions(
        params = {},
        options = {}
    ) {
        return get(
            getMentorSubmissionsPath(),
            params,
            options
        );
    },


    // =====================================================
    // 21. MENTOR SUBMISSION DETAIL
    // =====================================================

    getMentorSubmission(
        submissionId,
        options = {}
    ) {
        return get(
            getMentorSubmissionPath(submissionId),
            {},
            options
        );
    },


    // =====================================================
    // 22. MENTOR ATTEMPTS
    // =====================================================

    getMentorAttempts(
        submissionId,
        params = {},
        options = {}
    ) {
        return get(
            getMentorAttemptsPath(submissionId),
            params,
            options
        );
    },


    // =====================================================
    // 23. MENTOR ATTEMPT DETAIL
    // =====================================================

    getMentorAttempt(
        submissionId,
        attemptId,
        options = {}
    ) {
        return get(
            getMentorAttemptPath(
                submissionId,
                attemptId
            ),
            {},
            options
        );
    },


    // =====================================================
    // 24. MENTOR REVIEW HISTORY
    // =====================================================

    getMentorReviews(
        submissionId,
        params = {},
        options = {}
    ) {
        return get(
            `${getMentorSubmissionPath(submissionId)}reviews/`,
            params,
            options
        );
    },


    // =====================================================
    // 25. MENTOR ATTEMPT REVIEW
    // =====================================================

    getMentorAttemptReview(
        submissionId,
        attemptId,
        options = {}
    ) {
        return get(
            `${getMentorAttemptPath(
                submissionId,
                attemptId
            )}review/`,
            {},
            options
        );
    },


    // =====================================================
    // 26. START REVIEW
    // =====================================================

    startReview(
        submissionId,
        attemptId,
        options = {}
    ) {
        return post(
            `${getMentorAttemptPath(
                submissionId,
                attemptId
            )}review/start/`,
            {},
            options
        );
    },


    // =====================================================
    // 27. FINALIZE REVIEW
    // =====================================================

    finalizeReview(
        submissionId,
        attemptId,
        {
            score,
            decision,
            feedback = "",
            notes = [],
        },
        options = {}
    ) {

        // =================================================
        // SCORE VALIDATION
        // =================================================

        if (
            !Number.isInteger(score) ||
            score < 0 ||
            score > 100
        ) {
            throw new TypeError(
                "Baho 0 dan 100 gacha butun son bo‘lishi kerak."
            );
        }


        // =================================================
        // DECISION VALIDATION
        // =================================================

        if (
            !Object.values(
                REVIEW_DECISION
            ).includes(decision)
        ) {
            throw new TypeError(
                "Mentor qarori noto‘g‘ri."
            );
        }


        // =================================================
        // FEEDBACK VALIDATION
        // =================================================

        if (typeof feedback !== "string") {
            throw new TypeError(
                "Feedback matn bo‘lishi kerak."
            );
        }


        // =================================================
        // CHANGES REQUESTED VALIDATION
        // =================================================

        if (
            decision === REVIEW_DECISION.CHANGES_REQUESTED &&
            !feedback.trim()
        ) {
            throw new TypeError(
                "Qayta ishlash uchun izoh yozish majburiy."
            );
        }


        // =================================================
        // REVIEW NOTES VALIDATION
        // =================================================

        if (
            !Array.isArray(notes) ||
            notes.length > 100
        ) {
            throw new TypeError(
                "Review izohlari 100 tadan oshmasligi kerak."
            );
        }


        // =================================================
        // FINALIZE REVIEW
        // =====================================================

        return post(
            `${getMentorAttemptPath(
                submissionId,
                attemptId
            )}review/finalize/`,

            {
                score,
                decision,
                feedback,
                notes,
            },

            options
        );
    },
};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentService;