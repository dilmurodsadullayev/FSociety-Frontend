// src/services/assignments.js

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
// - Mentor dashboard
// - Mentor code review
// - Review history
// - Request cancellation
// - Structured error handling
//
// Authentication and CSRF are handled by the
// existing FSociety Axios client.
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const BASE_PATH = "/assignments/";

const SLUG_PATTERN = /^[a-zA-Z0-9_-]+$/;

const ID_PATTERN = /^[1-9]\d*$/;

export const ASSIGNMENT_STATUS = Object.freeze({
    DRAFT: "draft",
    PUBLISHED: "published",
    CLOSED: "closed",
    ARCHIVED: "archived",
});

export const SUBMISSION_STATUS = Object.freeze({
    DRAFT: "draft",
    SUBMITTED: "submitted",
    UNDER_REVIEW: "under_review",
    CHANGES_REQUESTED: "changes_requested",
    ACCEPTED: "accepted",
});

export const ASSIGNMENT_DIFFICULTY = Object.freeze({
    EASY: "easy",
    MEDIUM: "medium",
    HARD: "hard",
});

export const ASSIGNMENT_AUDIENCE = Object.freeze({
    ALL: "all",
    SELECTED: "selected",
});

export const REVIEW_DECISION = Object.freeze({
    ACCEPTED: "accepted",
    CHANGES_REQUESTED: "changes_requested",
});

export const REVIEW_NOTE_TYPE = Object.freeze({
    GENERAL: "general",
    LINE: "line",
});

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

    if (!normalized || !SLUG_PATTERN.test(normalized)) {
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
        (!Number.isSafeInteger(value) || value <= 0)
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

    const normalized = String(value).trim();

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
// HTTP HELPERS
// =========================================================
//
// The Axios baseURL already includes /api.
//
// Do not add /api again.
//
// All responses preserve the backend JSON structure.
//
// =========================================================

const get = async (
    path,
    params = {},
    { signal } = {}
) => {
    const response = await api.get(path, {
        params,
        signal,
    });

    return response.data;
};

const post = async (
    path,
    data = {},
    { signal } = {}
) => {
    const response = await api.post(
        path,
        data,
        { signal }
    );

    return response.data;
};

const patch = async (
    path,
    data,
    { signal } = {}
) => {
    const response = await api.patch(
        path,
        data,
        { signal }
    );

    return response.data;
};


// =========================================================
// STRUCTURED ERROR NORMALIZATION
// =========================================================
//
// Do not store complete Axios errors in Redux.
//
// Axios errors may contain non-serializable request
// objects, headers and authentication information.
//
// Preserve backend validation errors and conflict fields.
//
// =========================================================

export const getAssignmentError = (error) => {
    const status = Number.isInteger(
        error?.response?.status
    )
        ? error.response.status
        : null;

    const responseData = error?.response?.data;

    const data = isRecord(responseData)
        ? responseData
        : null;

    const aborted =
        error?.code === "ERR_CANCELED" ||
        error?.name === "AbortError" ||
        error?.name === "CanceledError";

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
            Number.isSafeInteger(data?.current_revision)
                ? data.current_revision
                : null,

        currentStatus:
            typeof data?.current_status === "string"
                ? data.current_status
                : null,

        isConflict: status === 409,

        isValidationError: status === 400,

        isUnauthorized: status === 401,

        isForbidden: status === 403,

        isNotFound: status === 404,

        isAborted: aborted,

        isNetworkError:
            status === null &&
            !aborted &&
            Boolean(error?.isAxiosError),
    };
};


// =========================================================
// ASSIGNMENTS API
// =========================================================

const AssignmentService = {

    // =====================================================
    // 01. ASSIGNMENT CATALOG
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
    // 02. ASSIGNMENT DETAIL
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
    // 03. ASSIGNMENT TOPICS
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
    // 04. PROGRAMMING LANGUAGES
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
    // 05. CREATE ASSIGNMENT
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
    // 06. UPDATE ASSIGNMENT DRAFT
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
    // 07. PUBLISH ASSIGNMENT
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
    // 08. CLOSE ASSIGNMENT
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
    // 09. ARCHIVE ASSIGNMENT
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
    // STUDENT — CURRENT ASSIGNMENT SUBMISSION
    // =====================================================

    // 10. Get current submission

    getAssignmentSubmission(
        slug,
        options = {}
    ) {
        return get(
            getAssignmentSubmissionPath(slug),
            {},
            options
        );
    },

    // 11. Start private submission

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

    // 12. Save private draft

    saveDraft(
        slug,
        {
            draft_code,
            expected_revision,
        },
        options = {}
    ) {
        if (typeof draft_code !== "string") {
            throw new TypeError(
                "Dastur kodi matn bo‘lishi kerak."
            );
        }

        return patch(
            `${getAssignmentSubmissionPath(slug)}draft/`,
            {
                // Never trim or modify source code.
                draft_code,

                expected_revision:
                    validateDraftRevision(
                        expected_revision
                    ),
            },
            options
        );
    },

    // 13. Submit immutable attempt

    submitSolution(
        slug,
        {
            expected_revision,
            student_note = "",
        },
        options = {}
    ) {
        if (typeof student_note !== "string") {
            throw new TypeError(
                "O‘quvchi izohi matn bo‘lishi kerak."
            );
        }

        return post(
            `${getAssignmentSubmissionPath(slug)}submit/`,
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

    // 14. My submissions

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

    // 15. My submission detail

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

    // 16. My attempt history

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

    // 17. My attempt detail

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

    // 18. My review history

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

    // 19. My attempt review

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
    // MENTOR — SUBMISSION DASHBOARD
    // =====================================================

    // 20. Mentor submission queue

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

    // 21. Mentor submission detail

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

    // 22. Mentor attempt history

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

    // 23. Mentor attempt source code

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

    // 24. Mentor review history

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

    // 25. Mentor attempt review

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
    // MENTOR — REVIEW ACTIONS
    // =====================================================

    // 26. Start review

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

    // 27. Finalize review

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
        if (
            !Number.isInteger(score) ||
            score < 0 ||
            score > 100
        ) {
            throw new TypeError(
                "Baho 0 dan 100 gacha butun son bo‘lishi kerak."
            );
        }

        if (
            !Object.values(REVIEW_DECISION).includes(
                decision
            )
        ) {
            throw new TypeError(
                "Mentor qarori noto‘g‘ri."
            );
        }

        if (typeof feedback !== "string") {
            throw new TypeError(
                "Feedback matn bo‘lishi kerak."
            );
        }

        if (
            decision === REVIEW_DECISION.CHANGES_REQUESTED &&
            !feedback.trim()
        ) {
            throw new TypeError(
                "Qayta ishlash uchun izoh yozish majburiy."
            );
        }

        if (
            !Array.isArray(notes) ||
            notes.length > 100
        ) {
            throw new TypeError(
                "Review izohlari 100 tadan oshmasligi kerak."
            );
        }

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