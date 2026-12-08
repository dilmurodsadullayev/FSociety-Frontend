
// src/components/assignments/mentor/review/MentorReviewActions.jsx

import React, {
    memo,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    CheckCircle2,
    ClipboardCheck,
    GitPullRequest,
    Info,
    Loader2,
    LockKeyhole,
    RotateCcw,
    Send,
} from "lucide-react";

import {
    REVIEW_DECISION,
    SUBMISSION_STATUS,
} from "../../../../services/assignments/assignmentsApi";

import {
    MENTOR_REQUEST_STATUS,
    fetchMentorAttemptReview,
    startMentorReview,
    finalizeMentorReview,
    selectMentorAttemptReviewState,
    selectMentorMutationState,
} from "../../../../features/assignments/assignmentMentorSlice";

import {
    EMPTY_REVIEW_DRAFT,
    isValidReviewTarget,
    isLatestReviewAttempt,
    isReviewableSubmission,
    isMatchingFinalizedReview,
    buildMentorReviewPayload,
} from "../../../../utils/assignments/mentorReviewUtils";

import MentorReviewConfirmModal
    from "./MentorReviewConfirmModal";

// =========================================================
// FSOCIETY — MENTOR REVIEW ACTIONS
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const PANEL_CLASS = `
    min-w-0 rounded-2xl border p-4 sm:p-5
    border-slate-200/90 bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#141b28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[42px]
    items-center justify-center gap-2
    rounded-xl px-4 py-2.5
    text-xs font-semibold
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    border border-violet-500/20
    bg-violet-500/10 text-violet-700
    hover:bg-violet-500/15
    dark:text-violet-300
`;

// =========================================================
// ERROR HANDLING
// =========================================================

const getErrorMessage = (error) => {
    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    if (typeof error === "string" && error.trim()) {
        return error;
    }

    return "Review amalini bajarib bo‘lmadi.";
};

const getValidationDetails = (error) => {
    if (
        error?.status !== 400 ||
        !error.details ||
        typeof error.details !== "object"
    ) {
        return [];
    }

    const messages = [];

    const visit = (value, path, depth = 0) => {
        if (depth > 6 || messages.length >= 8) {
            return;
        }

        if (typeof value === "string") {
            const text = value.trim();

            if (text) {
                messages.push(
                    path ? `${path}: ${text}` : text
                );
            }

            return;
        }

        if (Array.isArray(value)) {
            value.forEach((item, index) => {
                visit(
                    item,
                    typeof item === "string"
                        ? path
                        : `${path}[${index + 1}]`,
                    depth + 1
                );
            });

            return;
        }

        if (value && typeof value === "object") {
            Object.entries(value).forEach(([key, item]) => {
                visit(
                    item,
                    path ? `${path}.${key}` : key,
                    depth + 1
                );
            });
        }
    };

    visit(error.details, "");

    return messages.slice(0, 8);
};

// =========================================================
// REVIEW ACTION ERROR RESULT
// =========================================================

const createFailureResult = ({
    error,
    operation,
    attemptId,
    condition = false,
}) => {
    const status = Number.isInteger(error?.status)
        ? error.status
        : null;

    const conflict =
        status === 409 ||
        error?.isConflict === true;

    const uncertain =
        !condition &&
        (
            status === null ||
            status >= 500 ||
            error?.isUncertain === true ||
            error?.isAborted === true
        );

    let message = getErrorMessage(error);

    if (condition) {
        message =
            "Amal boshlanmadi. Sessiyani yoki boshqa faol " +
            "so‘rovni tekshiring.";
    } else if (conflict) {
        message =
            "Yechim holati o‘zgargan. Serverdagi " +
            "ma’lumotlar qayta yuklanadi.";
    } else if (uncertain) {
        message =
            "Amalning yakuniy natijasi noma’lum. " +
            "Avval serverdagi holat qayta tekshiriladi. " +
            "So‘rov avtomatik takrorlanmaydi.";
    } else if (
        status === 401 ||
        status === 403 ||
        status === 404
    ) {
        message =
            "Yechimga kirish huquqi yoki uning holati o‘zgargan.";
    }

    return {
        kind: "error",
        operation,
        attemptId,
        message,

        details: getValidationDetails(error),

        refresh:
            !condition && status !== 400,

        finalized: false,
    };
};

// =========================================================
// FINAL RESPONSE VALIDATION
// =========================================================

const isValidStartResult = (
    result,
    submission
) => (
    result &&
    String(result.id) === String(submission.id) &&
    result.status === SUBMISSION_STATUS.UNDER_REVIEW
);

const isValidFinalizeResult = (
    result,
    submission,
    attempt,
    payload
) => (
    result &&
    result.submission &&
    String(result.submission.id) === String(submission.id) &&

    result.submission.status === (
        payload.decision === REVIEW_DECISION.ACCEPTED
            ? SUBMISSION_STATUS.ACCEPTED
            : SUBMISSION_STATUS.CHANGES_REQUESTED
    ) &&

    isMatchingFinalizedReview(
        result.review,
        submission,
        attempt
    ) &&

    result.review.score === payload.score &&
    result.review.decision === payload.decision &&
    result.review.notes.length === payload.notes.length
);

// =========================================================
// MAIN REVIEW ACTIONS
// =========================================================

function MentorReviewActions({
    submission,
    attempt,
    draft = EMPTY_REVIEW_DRAFT,
    notes = EMPTY_NOTES,
    disabled = false,
    onResult,
}) {
    const dispatch = useDispatch();

    const reviewState = useSelector(
        selectMentorAttemptReviewState
    );

    const mutationState = useSelector(
        selectMentorMutationState
    );

    const requestLockRef = useRef(false);

    const [confirmation, setConfirmation] =
        useState(null);

    const [localBusy, setLocalBusy] =
        useState(false);

    // =====================================================
    // RESOURCE AND REQUEST VALIDATION
    // =====================================================

    const validTarget = isValidReviewTarget(
        submission,
        attempt
    );

    const submissionId = validTarget
        ? String(submission.id)
        : null;

    const attemptId = validTarget
        ? String(attempt.id)
        : null;

    const matchesReview =
        validTarget &&
        String(reviewState?.params?.submissionId) === submissionId &&
        String(reviewState?.params?.attemptId) === attemptId;

    const reviewNotFound =
        matchesReview &&
        reviewState.status === MENTOR_REQUEST_STATUS.FAILED &&
        (
            reviewState.error?.status === 404 ||
            reviewState.error?.isNotFound === true
        );

    const existingReview =
        matchesReview &&
        reviewState.status === MENTOR_REQUEST_STATUS.SUCCEEDED &&
        isMatchingFinalizedReview(
            reviewState.data,
            submission,
            attempt
        );

    const reviewLoading =
        validTarget &&
        (
            !matchesReview ||
            reviewState.status === MENTOR_REQUEST_STATUS.IDLE ||
            reviewState.status === MENTOR_REQUEST_STATUS.LOADING
        );

    const busy =
        localBusy ||
        mutationState.status === MENTOR_REQUEST_STATUS.LOADING;

    const reviewable =
        validTarget &&
        reviewNotFound &&
        !existingReview &&
        isLatestReviewAttempt(submission, attempt) &&
        isReviewableSubmission(submission);

    const canOperate =
        reviewable &&
        !disabled &&
        !busy &&
        typeof onResult === "function";

    const canStart =
        canOperate &&
        submission.status === SUBMISSION_STATUS.SUBMITTED;

    // =====================================================
    // FINALIZE PAYLOAD
    // =====================================================

    const lineCount =
        Number.isSafeInteger(attempt?.line_count) &&
        attempt.line_count >= 0
            ? attempt.line_count
            : 0;

    const validation = buildMentorReviewPayload({
        draft,
        notes,
        lineCount,
    });

    const canFinalize =
        canOperate &&
        validation.valid;

    const accepted =
        draft.decision === REVIEW_DECISION.ACCEPTED;

    const FinalizeIcon = accepted
        ? CheckCircle2
        : RotateCcw;

    // =====================================================
    // REPORT RESULT TO THE WORKSPACE
    // =====================================================

    const report = (result) => {
        onResult?.({
            ...result,
            submissionId,
            attemptId,
        });
    };

    // =====================================================
    // EXECUTE BACKEND MUTATION
    // =====================================================

    const runOperation = async (
        operation,
        payload = null
    ) => {
        if (
            requestLockRef.current ||
            !canOperate
        ) {
            return;
        }

        if (
            operation === "start" &&
            !canStart
        ) {
            return;
        }

        if (
            operation === "finalize" &&
            (
                !canFinalize ||
                !payload ||
                JSON.stringify(payload) !==
                    JSON.stringify(validation.payload)
            )
        ) {
            setConfirmation(null);

            report({
                kind: "error",
                message:
                    "Qoralama o‘zgargan. Ma’lumotlarni " +
                    "tekshirib, qaytadan tasdiqlang.",
                refresh: false,
                finalized: false,
            });

            return;
        }

        requestLockRef.current = true;
        setLocalBusy(true);

        let outcome;

        try {
            // Do not automatically abort write requests
            // when the component unmounts.

            const action = operation === "start"
                ? await dispatch(
                    startMentorReview({
                        submissionId,
                        attemptId,
                    })
                )
                : await dispatch(
                    finalizeMentorReview({
                        submissionId,
                        attemptId,
                        ...payload,
                    })
                );

            const thunk = operation === "start"
                ? startMentorReview
                : finalizeMentorReview;

            if (thunk.fulfilled.match(action)) {
                const result = action.payload;

                const validResponse = operation === "start"
                    ? isValidStartResult(result, submission)
                    : isValidFinalizeResult(
                        result,
                        submission,
                        attempt,
                        payload
                    );

                if (!validResponse) {
                    outcome = {
                        kind: "error",
                        message:
                            "Server javobi kutilgan formatga mos emas. " +
                            "Amal saqlangan bo‘lishi mumkin. " +
                            "Serverdagi holat qayta tekshiriladi.",
                        refresh: true,
                        finalized: false,
                    };
                } else if (operation === "start") {
                    outcome = {
                        kind: "success",
                        message: "Tekshiruv muvaffaqiyatli boshlandi.",
                        refresh: true,
                        finalized: false,
                    };
                } else {
                    outcome = {
                        kind: "success",

                        message:
                            result.review.decision === REVIEW_DECISION.ACCEPTED
                                ? "Yechim muvaffaqiyatli tasdiqlandi."
                                : "Yechim qayta ishlashga yuborildi.",

                        refresh: true,
                        finalized: true,
                    };
                }
            } else {
                outcome = createFailureResult({
                    error: action.payload || action.error,
                    operation,
                    attemptId,
                    condition:
                        action.meta?.condition === true,
                });
            }

        } catch (error) {
            outcome = createFailureResult({
                error,
                operation,
                attemptId,
            });

        } finally {
            requestLockRef.current = false;
            setLocalBusy(false);
            setConfirmation(null);
        }

        report({
            ...outcome,
            operation,
        });
    };

    // =====================================================
    // START REVIEW
    // =====================================================

    const handleStart = () => {
        if (!canStart) return;

        void runOperation("start");
    };

    // =====================================================
    // OPEN CONFIRMATION
    // =====================================================

    const handleOpenConfirm = () => {
        if (
            !canFinalize ||
            requestLockRef.current
        ) {
            return;
        }

        // The modal receives an immutable snapshot
        // of the current validated payload.

        setConfirmation(validation.payload);
    };

    // =====================================================
    // CONFIRM FINAL REVIEW
    // =====================================================

    const handleConfirm = (payload) => {
        if (requestLockRef.current || busy) {
            return;
        }

        void runOperation("finalize", payload);
    };

    // =====================================================
    // INVALID OR FINALIZED TARGET
    // =====================================================

    if (!validTarget || existingReview) {
        return null;
    }

    // =====================================================
    // LOADING
    // =====================================================

    if (reviewLoading && !busy) {
        return (
            <section
                role="status"
                className={PANEL_CLASS}
            >
                <div
                    className="
                        flex items-center gap-3
                        text-xs text-slate-500 dark:text-slate-400
                    "
                >
                    <Loader2
                        size={19}
                        className="
                            shrink-0 text-violet-500
                            motion-safe:animate-spin
                        "
                    />

                    Review amallari yuklanmoqda...
                </div>
            </section>
        );
    }

    // =====================================================
    // READ-ONLY TARGET
    // =====================================================

    if (!reviewable && !busy) {
        return (
            <section className={PANEL_CLASS}>
                <div className="flex items-start gap-3">
                    <LockKeyhole
                        size={19}
                        className="shrink-0 text-slate-400"
                    />

                    <div className="min-w-0">
                        <h3
                            className="
                                text-xs font-bold
                                text-slate-700 dark:text-slate-200
                            "
                        >
                            Yakuniy qaror mavjud emas
                        </h3>

                        <p
                            className="
                                mt-1 text-xs leading-relaxed
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            Ushbu urinishni hozir yakunlab
                            bo‘lmaydi. Yechim va review
                            holatini tekshiring.
                        </p>

                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                                dispatch(
                                    fetchMentorAttemptReview({
                                        submissionId,
                                        attemptId,
                                    })
                                );
                            }}
                            className={`
                                mt-3 ${BUTTON_CLASS}
                                ${SECONDARY_BUTTON_CLASS}
                            `}
                        >
                            <RotateCcw size={14} />
                            Review holatini tekshirish
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    // =====================================================
    // MAIN ACTION PANEL
    // =====================================================

    return (
        <>
            <section
                aria-label="Review yakuniy amallari"
                aria-busy={busy}
                className={`${PANEL_CLASS} space-y-4`}
            >
                {/* HEADER */}

                <div className="flex items-start gap-3">
                    <div
                        className="
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl bg-violet-500/10
                            text-violet-600 dark:text-violet-400
                        "
                    >
                        <ClipboardCheck size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2
                            className="
                                text-sm font-bold
                                text-slate-900 dark:text-slate-100
                                sm:text-base
                            "
                        >
                            Tekshiruvni yakunlash
                        </h2>

                        <p
                            className="
                                mt-1 text-xs leading-relaxed
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            Baho, izohlar va qarorni tekshiring.
                            Tayyor bo‘lgach, serverga yuboring.
                        </p>
                    </div>
                </div>

                {/* START REVIEW */}

                {submission.status === SUBMISSION_STATUS.SUBMITTED && (
                    <div
                        className="
                            flex flex-wrap items-center
                            justify-between gap-3
                            rounded-xl border p-3.5
                            border-violet-500/15
                            bg-violet-500/[0.04]
                        "
                    >
                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    text-xs font-bold
                                    text-slate-800 dark:text-slate-200
                                "
                            >
                                Tekshiruv hali boshlanmagan
                            </p>

                            <p
                                className="
                                    mt-1 text-[11px] leading-relaxed
                                    text-slate-500 dark:text-slate-400
                                "
                            >
                                Ushbu amal yechim holatini
                                «Tekshirilmoqda» holatiga o‘tkazadi.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={!canStart}
                            onClick={handleStart}
                            className={`
                                ${BUTTON_CLASS}
                                ${SECONDARY_BUTTON_CLASS}
                            `}
                        >
                            <GitPullRequest size={16} />
                            Tekshirishni boshlash
                        </button>
                    </div>
                )}

                {/* CURRENT REVIEW STATUS */}

                {submission.status === SUBMISSION_STATUS.UNDER_REVIEW && (
                    <div
                        className="
                            flex items-center gap-2
                            rounded-xl border p-3
                            border-blue-500/15
                            bg-blue-500/[0.05]
                            text-xs font-semibold
                            text-blue-700 dark:text-blue-400
                        "
                    >
                        <GitPullRequest size={16} />
                        Tekshiruv jarayonda
                    </div>
                )}

                {/* VALIDATION NOTICE */}

                {!validation.valid && (
                    <div
                        className="
                            flex items-start gap-2.5
                            rounded-xl border p-3
                            border-amber-500/20
                            bg-amber-500/[0.05]
                        "
                    >
                        <AlertCircle
                            size={17}
                            className="shrink-0 text-amber-500"
                        />

                        <p
                            className="
                                text-xs leading-relaxed
                                text-amber-700 dark:text-amber-400
                            "
                        >
                            {
                                Object.values(
                                    validation.errors
                                )[0] ||
                                "Review ma’lumotlarini to‘ldiring."
                            }
                        </p>
                    </div>
                )}

                {/* READY STATE */}

                {validation.valid && (
                    <div
                        className="
                            flex items-start gap-2.5
                            rounded-xl border p-3
                            border-emerald-500/15
                            bg-emerald-500/[0.05]
                        "
                    >
                        <CheckCircle2
                            size={17}
                            className="shrink-0 text-emerald-500"
                        />

                        <p
                            className="
                                text-xs leading-relaxed
                                text-emerald-700 dark:text-emerald-400
                            "
                        >
                            {validation.payload.score} ball,
                            {" "}
                            {validation.payload.notes.length} ta izoh
                            va yakuniy qaror tayyor.
                        </p>
                    </div>
                )}

                {/* FINAL ACTION */}

                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                        border-t border-slate-200/80 pt-4
                        dark:border-white/[0.07]
                    "
                >
                    <div
                        className="
                            flex min-w-0 flex-1 items-start
                            gap-1.5 text-[11px] leading-relaxed
                            text-slate-500 dark:text-slate-400
                        "
                    >
                        <Info
                            size={14}
                            className="
                                mt-0.5 shrink-0 text-violet-500
                            "
                        />

                        Mukofot va bildirishnomalarni
                        backend boshqaradi.
                    </div>

                    <button
                        type="button"
                        disabled={!canFinalize}
                        onClick={handleOpenConfirm}
                        className={`
                            ${BUTTON_CLASS} text-white
                            ${!validation.valid
                                ? "bg-violet-600"
                                : accepted
                                    ? "bg-emerald-600 hover:bg-emerald-700"
                                    : "bg-amber-600 hover:bg-amber-700"}
                        `}
                    >
                        {busy ? (
                            <Loader2
                                size={16}
                                className="motion-safe:animate-spin"
                            />
                        ) : validation.valid ? (
                            <FinalizeIcon size={16} />
                        ) : (
                            <Send size={16} />
                        )}

                        {busy
                            ? "So‘rov bajarilmoqda..."
                            : !validation.valid
                                ? "Tekshiruvni yakunlash"
                                : accepted
                                    ? "Yechimni tasdiqlash"
                                    : "Qayta ishlashga yuborish"}
                    </button>
                </div>
            </section>

            {/* CONFIRMATION MODAL */}

            {confirmation && (
                <MentorReviewConfirmModal
                    submission={submission}
                    attempt={attempt}
                    payload={confirmation}
                    busy={busy}
                    onClose={() => setConfirmation(null)}
                    onConfirm={handleConfirm}
                />
            )}
        </>
    );
}

export default memo(MentorReviewActions);
