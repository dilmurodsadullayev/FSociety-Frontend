// src/components/assignments/mentor/review/MentorReviewActions.jsx

import React, { memo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    AlertCircle,
    CheckCircle2,
    ClipboardCheck,
    GitPullRequest,
    Loader2,
    LockKeyhole,
    RefreshCw,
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

import MentorReviewConfirmModal from "./MentorReviewConfirmModal";

// =========================================================
// FSOCIETY — COMPACT MENTOR REVIEW ACTIONS
// =========================================================

const EMPTY_NOTES = Object.freeze([]);

const PANEL_CLASS = `
    w-full min-w-0 overflow-hidden
    rounded-xl border shadow-sm
    border-slate-200/90 bg-white
    dark:border-white/[0.09]
    dark:bg-[#141b28]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[42px] min-w-0
    items-center justify-center gap-2
    rounded-lg px-3 py-2.5
    text-center text-xs font-semibold
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500
    focus-visible:ring-offset-2
    dark:focus-visible:ring-offset-[#141b28]
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border border-violet-500/20
    bg-violet-500/10 text-violet-700
    hover:bg-violet-500/[0.15]
    dark:text-violet-300
`;

const DECISION_CONFIG = Object.freeze({
    [REVIEW_DECISION.ACCEPTED]: {
        label: "Tasdiqlash",
        buttonLabel: "Yechimni tasdiqlash",
        icon: CheckCircle2,
        textClass: "text-emerald-700 dark:text-emerald-400",
        buttonClass: "bg-emerald-700 hover:bg-emerald-800",
    },

    [REVIEW_DECISION.CHANGES_REQUESTED]: {
        label: "Qayta ishlash",
        buttonLabel: "Qayta ishlashga yuborish",
        icon: RotateCcw,
        textClass: "text-amber-700 dark:text-amber-400",
        buttonClass: "bg-amber-700 hover:bg-amber-800",
    },
});

const DEFAULT_DECISION = {
    label: "Tanlanmagan",
    buttonLabel: "Tekshiruvni yakunlash",
    icon: Send,
    textClass: "text-slate-500 dark:text-slate-400",
    buttonClass: "bg-violet-600 hover:bg-violet-700",
};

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
        refresh: !condition && status !== 400,
        finalized: false,
    };
};

// =========================================================
// BACKEND RESPONSE VALIDATION
// =========================================================

const isValidStartResult = (result, submission) => (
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

const getDecisionConfig = (decision) =>
    Object.prototype.hasOwnProperty.call(
        DECISION_CONFIG,
        decision
    )
        ? DECISION_CONFIG[decision]
        : DEFAULT_DECISION;

// =========================================================
// ACTION PANEL HEADER
// =========================================================

const ActionsHeader = memo(function ActionsHeader({
    busy = false,
}) {
    return (
        <header
            className="
                flex min-w-0 items-center gap-2.5
                border-b border-slate-200/80
                px-3 py-3
                dark:border-white/[0.07]
            "
        >
            <div
                className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-violet-500/10
                    text-violet-600 dark:text-violet-400
                "
            >
                <ClipboardCheck
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <h2
                    className="
                        break-words text-sm font-bold
                        text-slate-900 dark:text-slate-100
                    "
                >
                    Tekshiruvni yakunlash
                </h2>

                <p
                    className="
                        mt-0.5 text-[11px]
                        text-slate-500 dark:text-slate-400
                    "
                >
                    Yakuniy qarorni yuborish
                </p>
            </div>

            {busy && (
                <Loader2
                    size={16}
                    className="
                        shrink-0 text-violet-500
                        motion-safe:animate-spin
                    "
                    aria-hidden="true"
                />
            )}
        </header>
    );
});

// =========================================================
// REVIEW STATUS
// =========================================================

const ReviewProcessStatus = memo(
    function ReviewProcessStatus({
        status,
        canStart,
        starting,
        onStart,
    }) {
        if (status === SUBMISSION_STATUS.UNDER_REVIEW) {
            return (
                <div
                    className="
                        flex min-w-0 items-center gap-2
                        rounded-lg border
                        border-blue-500/15
                        bg-blue-500/[0.05]
                        px-2.5 py-2
                        text-xs font-medium
                        text-blue-700 dark:text-blue-400
                    "
                >
                    <span
                        aria-hidden="true"
                        className="
                            h-2 w-2 shrink-0 rounded-full
                            bg-blue-500
                        "
                    />

                    <span className="min-w-0 flex-1">
                        Tekshiruv jarayonda
                    </span>

                    <GitPullRequest
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />
                </div>
            );
        }

        if (status !== SUBMISSION_STATUS.SUBMITTED) {
            return null;
        }

        return (
            <div
                className="
                    min-w-0 space-y-2.5
                    rounded-lg border
                    border-violet-500/15
                    bg-violet-500/[0.04]
                    p-2.5
                "
            >
                <div className="flex min-w-0 items-start gap-2">
                    <GitPullRequest
                        size={16}
                        className="
                            mt-0.5 shrink-0
                            text-violet-600 dark:text-violet-400
                        "
                        aria-hidden="true"
                    />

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
                                mt-1 break-words
                                text-[11px] leading-relaxed
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            Yechim holatini «Tekshirilmoqda»
                            holatiga o‘tkazing.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={!canStart}
                    onClick={onStart}
                    className={`
                        ${SECONDARY_BUTTON_CLASS}
                        w-full
                    `}
                >
                    {starting ? (
                        <Loader2
                            size={15}
                            className="
                                shrink-0 motion-safe:animate-spin
                            "
                            aria-hidden="true"
                        />
                    ) : (
                        <GitPullRequest
                            size={15}
                            className="shrink-0"
                            aria-hidden="true"
                        />
                    )}

                    <span className="min-w-0 break-words">
                        {starting
                            ? "Boshlanmoqda..."
                            : "Tekshirishni boshlash"}
                    </span>
                </button>
            </div>
        );
    }
);

// =========================================================
// REVIEW SUMMARY METRIC
// =========================================================

const SummaryMetric = memo(function SummaryMetric({
    label,
    value,
    valueClassName = "",
}) {
    return (
        <div className="min-w-0">
            <dt
                className="
                    break-words text-[10px]
                    text-slate-500 dark:text-slate-400
                "
            >
                {label}
            </dt>

            <dd
                className={`
                    mt-1 break-words text-xs
                    font-bold tabular-nums
                    ${valueClassName ||
                        "text-slate-800 dark:text-slate-200"}
                `}
            >
                {value}
            </dd>
        </div>
    );
});

// =========================================================
// REVIEW READINESS
// =========================================================

const ReviewReadiness = memo(function ReviewReadiness({
    validation,
}) {
    const ready = validation.valid;

    const payload = validation.payload;

    const config = getDecisionConfig(
        payload?.decision
    );

    const errorMessage =
        Object.values(validation.errors || {})
            .find(
                (value) =>
                    typeof value === "string" &&
                    value.trim()
            ) ||
        "Review ma’lumotlarini to‘ldiring.";

    return (
        <div
            className={`
                min-w-0 rounded-lg border p-2.5
                ${ready
                    ? `
                        border-emerald-500/20
                        bg-emerald-500/[0.05]
                    `
                    : `
                        border-amber-500/20
                        bg-amber-500/[0.05]
                    `}
            `}
        >
            <div
                role="status"
                className="flex min-w-0 items-start gap-2"
            >
                {ready ? (
                    <CheckCircle2
                        size={16}
                        className="
                            mt-0.5 shrink-0 text-emerald-500
                        "
                        aria-hidden="true"
                    />
                ) : (
                    <AlertCircle
                        size={16}
                        className="
                            mt-0.5 shrink-0 text-amber-500
                        "
                        aria-hidden="true"
                    />
                )}

                <div className="min-w-0 flex-1">
                    <p
                        className={`
                            break-words text-xs font-bold
                            ${ready
                                ? `
                                    text-emerald-700
                                    dark:text-emerald-400
                                `
                                : `
                                    text-amber-700
                                    dark:text-amber-400
                                `}
                        `}
                    >
                        {ready
                            ? "Yuborishga tayyor"
                            : "Baholash tugallanmagan"}
                    </p>

                    {!ready && (
                        <p
                            className="
                                mt-1 break-words
                                text-[11px] leading-relaxed
                                text-slate-600 dark:text-slate-400
                            "
                        >
                            {errorMessage}
                        </p>
                    )}
                </div>
            </div>

            {ready && (
                <dl
                    className="
                        mt-2.5 grid min-w-0
                        grid-cols-2 gap-x-2 gap-y-2
                        border-t border-emerald-500/15 pt-2.5
                    "
                    style={{
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(64px, 1fr))",
                    }}
                >
                    <SummaryMetric
                        label="Baho"
                        value={`${payload.score}/100`}
                    />

                    <SummaryMetric
                        label="Izohlar"
                        value={`${payload.notes.length} ta`}
                    />

                    <SummaryMetric
                        label="Qaror"
                        value={config.label}
                        valueClassName={config.textClass}
                    />
                </dl>
            )}
        </div>
    );
});

// =========================================================
// FINAL REVIEW BUTTON
// =========================================================

const FinalizeButton = memo(function FinalizeButton({
    validation,
    canFinalize,
    busy,
    onClick,
}) {
    const config = validation.valid
        ? getDecisionConfig(validation.payload.decision)
        : DEFAULT_DECISION;

    const Icon = busy
        ? Loader2
        : config.icon;

    return (
        <button
            type="button"
            disabled={!canFinalize || busy}
            aria-busy={busy}
            onClick={onClick}
            className={`
                ${BUTTON_CLASS}
                ${config.buttonClass}
                w-full text-white shadow-sm
            `}
        >
            <Icon
                size={16}
                className={`
                    shrink-0
                    ${busy
                        ? "motion-safe:animate-spin"
                        : ""}
                `}
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {busy
                    ? "So‘rov bajarilmoqda..."
                    : config.buttonLabel}
            </span>
        </button>
    );
});

// =========================================================
// SERVER NOTICE
// =========================================================

const ServerNotice = memo(function ServerNotice() {
    return (
        <div
            className="
                flex min-w-0 items-start
                justify-center gap-1.5
                text-[10px] leading-relaxed
                text-slate-500 dark:text-slate-400
            "
        >
            <LockKeyhole
                size={12}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            <p className="min-w-0 break-words">
                Mukofot va bildirishnomalarni
                backend boshqaradi.
            </p>
        </div>
    );
});

// =========================================================
// LOADING STATE
// =========================================================

const ActionsLoading = memo(function ActionsLoading() {
    return (
        <section
            aria-label="Tekshiruv amallari"
            aria-busy="true"
            className={PANEL_CLASS}
        >
            <ActionsHeader busy />

            <div
                role="status"
                className="
                    flex min-w-0 items-center gap-2
                    p-3 text-xs
                    text-slate-500 dark:text-slate-400
                "
            >
                <Loader2
                    size={17}
                    className="
                        shrink-0 text-violet-500
                        motion-safe:animate-spin
                    "
                    aria-hidden="true"
                />

                Review amallari yuklanmoqda...
            </div>
        </section>
    );
});

// =========================================================
// READ-ONLY ACTION STATE
// =========================================================

const ReadOnlyActions = memo(function ReadOnlyActions({
    latest,
    disabled,
    onRetry,
}) {
    return (
        <section
            aria-label="Review amallari cheklangan"
            className={PANEL_CLASS}
        >
            <ActionsHeader />

            <div className="min-w-0 space-y-3 p-3">
                <div className="flex min-w-0 items-start gap-2">
                    <LockKeyhole
                        size={17}
                        className="
                            mt-0.5 shrink-0 text-slate-400
                        "
                        aria-hidden="true"
                    />

                    <div className="min-w-0 flex-1">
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
                                mt-1 break-words
                                text-[11px] leading-relaxed
                                text-slate-500 dark:text-slate-400
                            "
                        >
                            {!latest
                                ? "Faqat eng so‘nggi urinishni yakunlash mumkin."
                                : "Ushbu yechimni hozir yakunlab bo‘lmaydi. Review holatini tekshiring."}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={disabled}
                    onClick={onRetry}
                    className={`
                        ${SECONDARY_BUTTON_CLASS}
                        w-full
                    `}
                >
                    <RefreshCw
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span className="min-w-0 break-words">
                        Review holatini tekshirish
                    </span>
                </button>
            </div>
        </section>
    );
});

// =========================================================
// MAIN MENTOR REVIEW ACTIONS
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

    const [localOperation, setLocalOperation] =
        useState(null);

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
        localOperation !== null ||
        mutationState?.status === MENTOR_REQUEST_STATUS.LOADING;

    const starting =
        localOperation === "start";

    const latest = isLatestReviewAttempt(
        submission,
        attempt
    );

    const reviewable =
        validTarget &&
        reviewNotFound &&
        !existingReview &&
        latest &&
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

    // Confirmation belongs only to its original target.

    const activeConfirmation =
        confirmation &&
        confirmation.submissionId === submissionId &&
        confirmation.attemptId === attemptId
            ? confirmation
            : null;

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
            !canOperate ||
            !["start", "finalize"].includes(operation)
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
                !activeConfirmation ||
                !payload ||
                JSON.stringify(payload) !==
                    JSON.stringify(activeConfirmation.payload) ||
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

        // Prevent duplicate write requests.

        requestLockRef.current = true;
        setLocalOperation(operation);

        let outcome;

        try {
            // Never automatically abort write requests
            // when this component unmounts.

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
                    ? isValidStartResult(
                        result,
                        submission
                    )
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
                        message:
                            "Tekshiruv muvaffaqiyatli boshlandi.",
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
            setLocalOperation(null);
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
        if (
            !canStart ||
            requestLockRef.current
        ) {
            return;
        }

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

        // Capture the validated payload and target.

        const payload = {
            ...validation.payload,
            notes: validation.payload.notes.map(
                (note) => ({ ...note })
            ),
        };

        setConfirmation({
            submissionId,
            attemptId,
            payload,
        });
    };

    // =====================================================
    // CLOSE CONFIRMATION
    // =====================================================

    const handleCloseConfirm = () => {
        if (
            busy ||
            requestLockRef.current
        ) {
            return;
        }

        setConfirmation(null);
    };

    // =====================================================
    // CONFIRM FINAL REVIEW
    // =====================================================

    const handleConfirm = (payload) => {
        if (
            requestLockRef.current ||
            busy ||
            !activeConfirmation
        ) {
            return;
        }

        void runOperation("finalize", payload);
    };

    // =====================================================
    // RETRY REVIEW STATE
    // =====================================================

    const handleRetry = () => {
        if (
            !validTarget ||
            disabled ||
            busy ||
            requestLockRef.current
        ) {
            return;
        }

        dispatch(
            fetchMentorAttemptReview({
                submissionId,
                attemptId,
            })
        );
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
        return <ActionsLoading />;
    }

    // =====================================================
    // READ-ONLY TARGET
    // =====================================================

    if (!reviewable && !busy) {
        return (
            <ReadOnlyActions
                latest={latest}
                disabled={disabled}
                onRetry={handleRetry}
            />
        );
    }

    // =====================================================
    // MAIN ACTION WORKSPACE
    // =====================================================

    return (
        <>
            <section
                aria-label="Review yakuniy amallari"
                aria-busy={busy}
                className={PANEL_CLASS}
            >
                <ActionsHeader busy={busy} />

                <div className="min-w-0 space-y-3 p-3">
                    {/* REVIEW PROCESS */}

                    <ReviewProcessStatus
                        status={submission.status}
                        canStart={canStart}
                        starting={starting}
                        onStart={handleStart}
                    />

                    {/* VALIDATION AND SUMMARY */}

                    <ReviewReadiness
                        validation={validation}
                    />

                    {/* FINAL ACTION */}

                    <FinalizeButton
                        validation={validation}
                        canFinalize={canFinalize}
                        busy={busy}
                        onClick={handleOpenConfirm}
                    />

                    {/* SERVER NOTICE */}

                    <ServerNotice />
                </div>
            </section>

            {/* FINAL REVIEW CONFIRMATION */}

            {activeConfirmation && (
                <MentorReviewConfirmModal
                    submission={submission}
                    attempt={attempt}
                    payload={activeConfirmation.payload}
                    busy={busy}
                    onClose={handleCloseConfirm}
                    onConfirm={handleConfirm}
                />
            )}
        </>
    );
}

export default memo(MentorReviewActions);