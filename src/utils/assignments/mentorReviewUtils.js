
// src/utils/assignments/mentorReviewUtils.js

import {
    REVIEW_DECISION,
    REVIEW_NOTE_TYPE,
    REVIEW_NOTE_SEVERITY,
    SUBMISSION_STATUS,
} from "../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR REVIEW UTILITIES
// =========================================================

export const MENTOR_REVIEW_LIMITS = Object.freeze({
    MIN_SCORE: 0,
    MAX_SCORE: 100,
    MAX_FEEDBACK_LENGTH: 10000,
    MAX_NOTE_LENGTH: 3000,
    MAX_NOTES: 100,
    MAX_REWARD_COINS: 100000,
});

export const EMPTY_REVIEW_DRAFT = Object.freeze({
    score: "",
    decision: "",
    feedback: "",
});

const REVIEWABLE_STATUSES = new Set([
    SUBMISSION_STATUS.SUBMITTED,
    SUBMISSION_STATUS.UNDER_REVIEW,
]);

const VALID_DECISIONS = new Set(
    Object.values(REVIEW_DECISION)
);

const VALID_NOTE_TYPES = new Set(
    Object.values(REVIEW_NOTE_TYPE)
);

const VALID_NOTE_SEVERITIES = new Set(
    Object.values(REVIEW_NOTE_SEVERITY)
);

// =========================================================
// BASIC HELPERS
// =========================================================

export const isValidReviewResourceId = (value) => {
    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        return false;
    }

    if (
        typeof value === "number" &&
        !Number.isSafeInteger(value)
    ) {
        return false;
    }

    const id = String(value);

    return (
        /^[1-9]\d{0,18}$/.test(id) &&
        (
            id.length < 19 ||
            id <= "9223372036854775807"
        )
    );
};

export const getReviewTextLength = (value) =>
    typeof value === "string"
        ? Array.from(value).length
        : 0;

// =========================================================
// SCORE NORMALIZATION
// =========================================================

export const normalizeReviewScore = (value) => {
    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&
        !/^\d{1,3}$/.test(value.trim())
    ) {
        return null;
    }

    const score = Number(value);

    if (
        !Number.isInteger(score) ||
        score < MENTOR_REVIEW_LIMITS.MIN_SCORE ||
        score > MENTOR_REVIEW_LIMITS.MAX_SCORE
    ) {
        return null;
    }

    return score;
};

// =========================================================
// SCORE PRESENTATION
// =========================================================

export const getReviewScoreInfo = (value) => {
    const score = normalizeReviewScore(value);

    if (score === null) {
        return {
            score: null,
            label: "Baho belgilanmagan",
            color: "#94a3b8",
            className: "text-slate-400",
        };
    }

    if (score >= 90) {
        return {
            score,
            label: "A’lo natija",
            color: "#10b981",
            className: "text-emerald-600 dark:text-emerald-400",
        };
    }

    if (score >= 80) {
        return {
            score,
            label: "Juda yaxshi",
            color: "#22c55e",
            className: "text-green-600 dark:text-green-400",
        };
    }

    if (score >= 60) {
        return {
            score,
            label: "Qoniqarli",
            color: "#f59e0b",
            className: "text-amber-600 dark:text-amber-400",
        };
    }

    return {
        score,
        label: "Takomillashtirish kerak",
        color: "#f43f5e",
        className: "text-rose-600 dark:text-rose-400",
    };
};

// =========================================================
// REVIEW DRAFT
// =========================================================

export const createReviewDraft = () => ({
    ...EMPTY_REVIEW_DRAFT,
});

// =========================================================
// REVIEW TARGET VALIDATION
// =========================================================

export const isValidReviewTarget = (
    submission,
    attempt
) => (
    isValidReviewResourceId(submission?.id) &&
    isValidReviewResourceId(attempt?.id) &&
    String(attempt.submission) === String(submission.id) &&
    typeof attempt.source_code === "string"
);

export const isLatestReviewAttempt = (
    submission,
    attempt
) => (
    isValidReviewTarget(submission, attempt) &&
    Number.isSafeInteger(attempt.attempt_number) &&
    attempt.attempt_number > 0 &&
    Number.isSafeInteger(submission.attempt_count) &&
    submission.attempt_count === attempt.attempt_number
);

export const isReviewableSubmission = (submission) =>
    REVIEWABLE_STATUSES.has(submission?.status);

// =========================================================
// FINALIZED REVIEW VALIDATION
// =========================================================

export const isMatchingFinalizedReview = (
    review,
    submission,
    attempt
) => {
    if (!isValidReviewTarget(submission, attempt)) {
        return false;
    }

    return (
        review !== null &&
        typeof review === "object" &&
        !Array.isArray(review) &&
        isValidReviewResourceId(review.id) &&
        String(review.submission_id) === String(submission.id) &&
        String(review.attempt) === String(attempt.id) &&
        Number.isInteger(review.score) &&
        normalizeReviewScore(review.score) !== null &&
        VALID_DECISIONS.has(review.decision) &&
        typeof review.feedback === "string" &&
        Number.isSafeInteger(review.reward_coins) &&
        review.reward_coins >= 0 &&
        review.reward_coins <= MENTOR_REVIEW_LIMITS.MAX_REWARD_COINS &&
        (
            review.decision !== REVIEW_DECISION.CHANGES_REQUESTED ||
            review.reward_coins === 0
        ) &&
        Array.isArray(review.notes)
    );
};

// =========================================================
// REWARD PREVIEW
// =========================================================
//
// This is only a frontend preview.
// The actual reward is calculated by Django.
//
// =========================================================

export const getReviewRewardPreview = (
    submission,
    decision
) => {
    if (decision === REVIEW_DECISION.CHANGES_REQUESTED) {
        return 0;
    }

    if (decision !== REVIEW_DECISION.ACCEPTED) {
        return null;
    }

    const reward = submission?.assignment?.reward_coins;

    if (
        !Number.isSafeInteger(reward) ||
        reward < 0 ||
        reward > MENTOR_REVIEW_LIMITS.MAX_REWARD_COINS
    ) {
        return null;
    }

    return reward;
};

// =========================================================
// REVIEW NOTE VALIDATION
// =========================================================

export const validateMentorReviewNote = (
    note,
    lineCount
) => {
    if (
        !note ||
        typeof note !== "object" ||
        Array.isArray(note)
    ) {
        return "Izoh formati noto‘g‘ri.";
    }

    if (!VALID_NOTE_TYPES.has(note.note_type)) {
        return "Izoh turi noto‘g‘ri.";
    }

    if (!VALID_NOTE_SEVERITIES.has(note.severity)) {
        return "Izoh darajasi noto‘g‘ri.";
    }

    if (
        typeof note.message !== "string" ||
        !note.message.trim()
    ) {
        return "Izoh matni kiritilmagan.";
    }

    if (
        getReviewTextLength(note.message.trim()) >
        MENTOR_REVIEW_LIMITS.MAX_NOTE_LENGTH
    ) {
        return "Izoh 3000 belgidan oshmasligi kerak.";
    }

    if (note.note_type === REVIEW_NOTE_TYPE.GENERAL) {
        if (
            note.start_line !== null ||
            note.end_line !== null
        ) {
            return "Umumiy izohda qator raqamlari bo‘lmasligi kerak.";
        }

        return "";
    }

    if (
        !Number.isSafeInteger(lineCount) ||
        lineCount < 1
    ) {
        return "Kod qatorlari mavjud emas.";
    }

    if (
        !Number.isSafeInteger(note.start_line) ||
        !Number.isSafeInteger(note.end_line) ||
        note.start_line < 1 ||
        note.end_line < note.start_line ||
        note.end_line > lineCount
    ) {
        return `Izoh qatorlari 1–${lineCount} oralig‘ida bo‘lishi kerak.`;
    }

    return "";
};

// =========================================================
// FULL REVIEW VALIDATION
// =========================================================

export const validateMentorReviewDraft = ({
    draft,
    notes,
    lineCount,
}) => {
    const errors = {};

    const score = normalizeReviewScore(
        draft?.score
    );

    if (score === null) {
        errors.score =
            "0 dan 100 gacha butun son kiriting.";
    }

    if (!VALID_DECISIONS.has(draft?.decision)) {
        errors.decision =
            "Yakuniy qarorni tanlang.";
    }

    if (typeof draft?.feedback !== "string") {
        errors.feedback =
            "Mentor fikri matn bo‘lishi kerak.";
    } else {
        const feedback = draft.feedback.trim();

        if (
            getReviewTextLength(feedback) >
            MENTOR_REVIEW_LIMITS.MAX_FEEDBACK_LENGTH
        ) {
            errors.feedback =
                "Yakuniy fikr 10000 belgidan oshmasligi kerak.";
        }

        if (
            draft.decision === REVIEW_DECISION.CHANGES_REQUESTED &&
            !feedback
        ) {
            errors.feedback =
                "Qayta ishlash sababini tushuntirish majburiy.";
        }
    }

    if (!Array.isArray(notes)) {
        errors.notes = "Izohlar formati noto‘g‘ri.";
    } else if (
        notes.length > MENTOR_REVIEW_LIMITS.MAX_NOTES
    ) {
        errors.notes =
            "100 tadan ortiq izoh yuborish mumkin emas.";
    } else {
        for (let index = 0; index < notes.length; index += 1) {
            const error = validateMentorReviewNote(
                notes[index],
                lineCount
            );

            if (error) {
                errors.notes = `${index + 1}-izoh: ${error}`;
                break;
            }
        }
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
    };
};

// =========================================================
// SAFE FINALIZE PAYLOAD BUILDER
// =========================================================
//
// Only fields supported by ReviewFinalizeSerializer
// are included in the request body.
//
// No reward, mentor ID, student ID or status overrides.
//
// =========================================================

export const buildMentorReviewPayload = ({
    draft,
    notes,
    lineCount,
}) => {
    const validation = validateMentorReviewDraft({
        draft,
        notes,
        lineCount,
    });

    if (!validation.valid) {
        return {
            valid: false,
            errors: validation.errors,
            payload: null,
        };
    }

    return {
        valid: true,
        errors: {},
        payload: {
            score: normalizeReviewScore(draft.score),
            decision: draft.decision,
            feedback: draft.feedback.trim(),

            notes: notes.map((note) => ({
                note_type: note.note_type,
                severity: note.severity,
                start_line: note.start_line,
                end_line: note.end_line,
                message: note.message.trim(),
            })),
        },
    };
};
