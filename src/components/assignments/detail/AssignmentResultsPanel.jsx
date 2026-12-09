// src/components/assignments/detail/AssignmentResultsPanel.jsx

import React, {
    memo,
    useCallback,
    useEffect,
    useState,
} from "react";

import { useSelector } from "react-redux";

import {
    AlertCircle,
    ArrowUpRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Coins,
    FileCode2,
    GraduationCap,
    History,
    Info,
    Lock,
    RefreshCw,
    Trophy,
} from "lucide-react";

import AssignmentService, {
    SUBMISSION_STATUS,
} from "../../../services/assignments/assignmentsApi";

import {
    ASSIGNMENT_REQUEST_STATUS,
} from "../../../features/assignments/assignmentsSlice";

import {
    selectSubmissionWorkspaceState,
    selectWorkspaceSubmission,
} from "../../../features/assignments/assignmentSubmissionsSlice";

import AssignmentResultModal from "./AssignmentResultModal";

// =========================================================
// FSOCIETY — ASSIGNMENT RESULTS PANEL
// =========================================================

const PAGE_SIZE = 10;

const {
    SUCCEEDED,
    FAILED,
} = ASSIGNMENT_REQUEST_STATUS;

const MONTHS = Object.freeze([
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
]);

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

// =========================================================
// SHARED STYLES
// =========================================================

const CARD_CLASS = `
    min-w-0 overflow-hidden
    rounded-xl border border-slate-200
    bg-white
    dark:border-[#263244]
    dark:bg-[#111925]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[32px] min-w-0
    items-center justify-center gap-1.5
    rounded-md border px-2.5 py-1.5
    border-slate-200 bg-white
    text-[11px] font-semibold text-slate-600

    enabled:hover:border-cyan-300
    enabled:hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-300
    dark:enabled:hover:text-cyan-400

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    transition-colors
    motion-reduce:transition-none
`;

const MUTED_TEXT = `
    text-slate-500 dark:text-slate-400
`;

const TITLE_TEXT = `
    text-slate-800 dark:text-slate-100
`;

// =========================================================
// VALIDATION HELPERS
// =========================================================

const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const isValidId = (value) => {
    if (
        typeof value === "number" &&
        (!Number.isSafeInteger(value) || value < 1)
    ) {
        return false;
    }

    if (
        typeof value !== "number" &&
        typeof value !== "string"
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

const isSameId = (first, second) =>
    isValidId(first) &&
    isValidId(second) &&
    String(first) === String(second);

const getRelatedId = (value) =>
    isObject(value)
        ? value.id ?? value.pk
        : value;

const isCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const isValidScore = (value) =>
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100;

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const formatNumber = (value) =>
    NUMBER_FORMATTER.format(value);

const formatCount = (value) =>
    isCount(value)
        ? formatNumber(value)
        : "—";

// =========================================================
// UZBEK DATE FORMAT
// =========================================================

function formatResultDate(value) {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        DATE_FORMATTER.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[
        Number(parts.month) - 1
    ];

    if (!month) {
        return null;
    }

    return (
        `${Number(parts.day)}-${month}, ` +
        `${parts.year}-yil, ` +
        `${parts.hour}:${parts.minute}`
    );
}

const getAttemptTitle = (attempt) =>
    Number.isSafeInteger(attempt?.attempt_number) &&
    attempt.attempt_number > 0
        ? `${attempt.attempt_number}-urinish`
        : "Yuborilgan yechim";

// =========================================================
// ERROR HELPERS
// =========================================================

function getHttpStatus(error) {
    return (
        error?.response?.status ??
        error?.status ??
        null
    );
}

function getErrorMessage(error) {
    const status = Number(getHttpStatus(error));

    if (status === 401) {
        return "Hisobingizga qaytadan kirish kerak.";
    }

    if (status === 403 || status === 404) {
        return "Ma’lumot mavjud emas yoki unga kirish huquqi yo‘q.";
    }

    return "Ma’lumotlarni yuklab bo‘lmadi. Qayta urinib ko‘ring.";
}

// =========================================================
// PRIVATE READ REQUEST
// =========================================================

function usePrivateRead(load, enabled = true) {
    const [refreshVersion, setRefreshVersion] =
        useState(0);

    const [state, setState] = useState({
        load: null,
        version: -1,
        status: "idle",
        data: null,
        error: null,
    });

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        const controller = new AbortController();
        let active = true;

        const update = (nextState) => {
            if (
                !active ||
                controller.signal.aborted
            ) {
                return;
            }

            setState({
                load,
                version: refreshVersion,
                ...nextState,
            });
        };

        update({
            status: "loading",
            data: null,
            error: null,
        });

        const execute = async () => {
            try {
                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const data = await load(
                    controller.signal
                );

                update({
                    status: "success",
                    data,
                    error: null,
                });
            } catch (error) {
                update({
                    status: "error",
                    data: null,
                    error,
                });
            }
        };

        void execute();

        return () => {
            active = false;
            controller.abort();
        };
    }, [
        load,
        enabled,
        refreshVersion,
    ]);

    const matchesCurrentRequest =
        enabled &&
        state.load === load &&
        state.version === refreshVersion;

    const retry = useCallback(() => {
        setRefreshVersion(
            (current) => current + 1
        );
    }, []);

    return {
        loading:
            enabled &&
            (
                !matchesCurrentRequest ||
                state.status === "loading"
            ),

        loaded:
            matchesCurrentRequest &&
            state.status === "success",

        failed:
            matchesCurrentRequest &&
            state.status === "error",

        data:
            matchesCurrentRequest
                ? state.data
                : null,

        error:
            matchesCurrentRequest
                ? state.error
                : null,

        retry,
    };
}

// =========================================================
// ATTEMPT HISTORY VALIDATION
// =========================================================

function normalizeAttemptPage(response) {
    if (
        !isObject(response) ||
        !Array.isArray(response.results) ||
        !isCount(response.count)
    ) {
        throw new Error(
            "Invalid attempt history response"
        );
    }

    const seen = new Set();

    response.results.forEach((item) => {
        if (
            !isObject(item) ||
            !isValidId(item.id) ||
            seen.has(String(item.id))
        ) {
            throw new Error(
                "Invalid attempt history item"
            );
        }

        seen.add(String(item.id));
    });

    return {
        items: response.results,
        count: response.count,
        hasNext: Boolean(response.next),
        hasPrevious: Boolean(response.previous),
    };
}

// =========================================================
// SUBMISSION STATUS CONFIGURATION
// =========================================================

const SUBMISSION_STATUS_INFO = Object.freeze({
    [SUBMISSION_STATUS.DRAFT]: {
        label: "Qoralama",
        Icon: FileCode2,
        color: "text-slate-500 dark:text-slate-400",
    },

    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Mentorga yuborilgan",
        Icon: Clock3,
        color: "text-cyan-700 dark:text-cyan-400",
    },

    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",
        Icon: Clock3,
        color: "text-amber-700 dark:text-amber-400",
    },

    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",
        Icon: AlertCircle,
        color: "text-amber-700 dark:text-amber-400",
    },

    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        Icon: CheckCircle2,
        color: "text-emerald-700 dark:text-emerald-400",
    },
});

// =========================================================
// LOADING SKELETON
// =========================================================

const ResultsLoading = memo(function ResultsLoading() {
    return (
        <div
            role="status"
            aria-busy="true"
            className="space-y-2.5"
        >
            <span className="sr-only">
                Natijalar yuklanmoqda...
            </span>

            {[0, 1, 2].map((index) => (
                <div
                    key={index}
                    aria-hidden="true"
                    className={`
                        ${CARD_CLASS}
                        flex items-center gap-3 p-3
                        motion-safe:animate-pulse
                    `}
                >
                    <div
                        className="
                            h-10 w-10 shrink-0 rounded-lg
                            bg-slate-200
                            dark:bg-white/[0.06]
                        "
                    />

                    <div className="min-w-0 flex-1 space-y-2">
                        <div
                            className="
                                h-3 w-24 rounded
                                bg-slate-200
                                dark:bg-white/[0.07]
                            "
                        />

                        <div
                            className="
                                h-2.5 w-40 max-w-full rounded
                                bg-slate-100
                                dark:bg-white/[0.04]
                            "
                        />
                    </div>

                    <div
                        className="
                            h-6 w-12 rounded
                            bg-slate-100
                            dark:bg-white/[0.05]
                        "
                    />
                </div>
            ))}
        </div>
    );
});

// =========================================================
// RESULTS ERROR
// =========================================================

const ResultsError = memo(function ResultsError({
    error,
    onRetry,
}) {
    return (
        <div
            role="alert"
            className="
                min-w-0 space-y-2.5
                rounded-lg border
                border-red-200 bg-red-50 p-3
                text-xs text-red-700

                dark:border-red-500/15
                dark:bg-red-500/[0.06]
                dark:text-red-300
            "
        >
            <div className="flex min-w-0 items-start gap-2">
                <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                />

                <p className="min-w-0 break-words">
                    {getErrorMessage(error)}
                </p>
            </div>

            {typeof onRetry === "function" && (
                <button
                    type="button"
                    onClick={onRetry}
                    className={BUTTON_CLASS}
                >
                    <RefreshCw size={13} />
                    Qayta urinish
                </button>
            )}
        </div>
    );
});

// =========================================================
// EMPTY RESULTS
// =========================================================

const EmptyResults = memo(function EmptyResults({
    title = "Hali yechim yuborilmagan",

    description =
        "Yuborgan yechimlaringiz, kod nusxalari va mentor baholari shu yerda ko‘rinadi.",

    Icon = History,
}) {
    return (
        <div
            className="
                flex min-h-[220px] min-w-0
                flex-col items-center justify-center
                rounded-xl border border-dashed
                border-slate-200 bg-slate-50/60
                p-5 text-center

                dark:border-[#263244]
                dark:bg-white/[0.015]
            "
        >
            <div
                className="
                    mb-3 flex h-14 w-14
                    items-center justify-center
                    rounded-xl border border-slate-200
                    bg-white text-slate-400

                    dark:border-[#263244]
                    dark:bg-white/[0.035]
                "
            >
                <Icon
                    size={27}
                    strokeWidth={1.6}
                    aria-hidden="true"
                />
            </div>

            <h3 className={`text-sm font-bold ${TITLE_TEXT}`}>
                {title}
            </h3>

            <p
                className={`
                    mt-2 max-w-xs break-words
                    text-xs leading-relaxed
                    ${MUTED_TEXT}
                `}
            >
                {description}
            </p>
        </div>
    );
});

// =========================================================
// EXISTING RESULT STATISTICS
// =========================================================

const ResultStat = memo(function ResultStat({
    Icon,
    label,
    value,
    colorClass,
}) {
    return (
        <div
            className={`
                ${CARD_CLASS}
                bg-slate-50 p-2.5 sm:p-3
                dark:bg-[#0b111b]
            `}
        >
            <Icon
                size={16}
                strokeWidth={1.7}
                className={colorClass}
                aria-hidden="true"
            />

            <p
                className={`
                    mt-2 break-words text-[10px]
                    ${MUTED_TEXT}
                `}
            >
                {label}
            </p>

            <p
                className={`
                    mt-1 break-words text-xl
                    font-bold tabular-nums
                    ${colorClass}
                `}
            >
                {value}
            </p>
        </div>
    );
});

// =========================================================
// SUBMISSION OVERVIEW
// =========================================================

const SubmissionOverview = memo(function SubmissionOverview({
    submission,
}) {
    const statusInfo =
        Object.prototype.hasOwnProperty.call(
            SUBMISSION_STATUS_INFO,
            submission.status
        )
            ? SUBMISSION_STATUS_INFO[submission.status]
            : null;

    const StatusIcon = statusInfo?.Icon || Info;

    const statusLabel =
        getText(submission.status_display) ||
        statusInfo?.label ||
        "Holat aniqlanmagan";

    return (
        <section
            aria-label="Yechim natijalari"
            className="space-y-2"
        >
            <div className="grid min-w-0 grid-cols-3 gap-2">
                <ResultStat
                    Icon={History}
                    label="Urinishlar"
                    value={formatCount(
                        submission.attempt_count
                    )}
                    colorClass="
                        text-cyan-700 dark:text-cyan-400
                    "
                />

                <ResultStat
                    Icon={Trophy}
                    label="Yakuniy baho"
                    value={
                        isValidScore(submission.final_score)
                            ? submission.final_score
                            : "—"
                    }
                    colorClass="
                        text-emerald-700 dark:text-emerald-400
                    "
                />

                <ResultStat
                    Icon={Coins}
                    label="Olingan FCoin"
                    value={
                        isCount(submission.awarded_coins)
                            ? `+${formatNumber(submission.awarded_coins)}`
                            : "—"
                    }
                    colorClass="
                        text-amber-700 dark:text-amber-400
                    "
                />
            </div>

            <div
                className={`
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                    rounded-lg border border-slate-200
                    bg-slate-50 px-3 py-2
                    text-[11px] font-medium

                    dark:border-[#263244]
                    dark:bg-white/[0.025]

                    ${statusInfo?.color || MUTED_TEXT}
                `}
            >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                    <StatusIcon
                        size={15}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span className="break-words">
                        {statusLabel}
                    </span>
                </span>

                {submission.is_rewarded === true && (
                    <span
                        className="
                            inline-flex items-center gap-1
                            text-amber-700
                            dark:text-amber-400
                        "
                    >
                        <Coins size={13} />
                        Mukofot berilgan
                    </span>
                )}
            </div>
        </section>
    );
});

// =========================================================
// PRIVATE RESULT MODAL CONTROLLER
// =========================================================
//
// Responsible only for fetching and validating
// the selected immutable attempt and its review.
//
// The complete visual interface is handled by
// AssignmentResultModal.
// =========================================================

function AttemptResultDialog({
    submissionId,
    attempt,
    language,
    onClose,
}) {
    const attemptId = attempt.id;

    // =====================================================
    // FETCH IMMUTABLE ATTEMPT
    // =====================================================

    const loadAttempt = useCallback(
        async (signal) => {
            const response =
                await AssignmentService.getMyAttempt(
                    submissionId,
                    attemptId,
                    { signal }
                );

            if (
                !isObject(response) ||
                !isSameId(response.id, attemptId) ||
                typeof response.source_code !== "string" ||
                (
                    response.submission != null &&
                    !isSameId(
                        getRelatedId(response.submission),
                        submissionId
                    )
                )
            ) {
                throw new Error(
                    "Invalid attempt detail response"
                );
            }

            return response;
        },
        [
            submissionId,
            attemptId,
        ]
    );

    const attemptRequest = usePrivateRead(
        loadAttempt
    );

    // =====================================================
    // FETCH FINALIZED REVIEW
    // =====================================================

    const loadReview = useCallback(
        async (signal) => {
            try {
                const response =
                    await AssignmentService.getMyAttemptReview(
                        submissionId,
                        attemptId,
                        { signal }
                    );

                if (
                    !isObject(response) ||
                    !isValidId(response.id) ||
                    !isSameId(
                        getRelatedId(response.attempt),
                        attemptId
                    ) ||
                    (
                        response.submission_id != null &&
                        !isSameId(
                            response.submission_id,
                            submissionId
                        )
                    )
                ) {
                    throw new Error(
                        "Invalid review response"
                    );
                }

                return response;
            } catch (error) {
                if (
                    Number(getHttpStatus(error)) === 404
                ) {
                    return null;
                }

                throw error;
            }
        },
        [
            submissionId,
            attemptId,
        ]
    );

    // Load review only after validating the attempt.

    const reviewRequest = usePrivateRead(
        loadReview,
        attemptRequest.loaded
    );

    // =====================================================
    // RESOLVE MODAL METADATA
    // =====================================================

    const resolvedAttempt =
        attemptRequest.loaded &&
        isObject(attemptRequest.data)
            ? attemptRequest.data
            : attempt;

    const submittedAt =
        resolvedAttempt.submitted_at ??
        attempt.submitted_at;

    const reviewDateLabel =
        formatResultDate(
            reviewRequest.data?.reviewed_at
        );

    // =====================================================
    // OPEN RESULT INSPECTOR
    // =====================================================

    return (
        <AssignmentResultModal
            title={getAttemptTitle(resolvedAttempt)}
            submittedAt={submittedAt}
            dateLabel={formatResultDate(submittedAt)}
            reviewDateLabel={reviewDateLabel}
            attemptRequest={attemptRequest}
            reviewRequest={reviewRequest}
            language={language}
            onClose={onClose}
        />
    );
}

// =========================================================
// EXISTING ATTEMPT CARD
// =========================================================

const AttemptCard = memo(function AttemptCard({
    attempt,
    onOpen,
}) {
    const date = formatResultDate(
        attempt.submitted_at
    );

    return (
        <article className={CARD_CLASS}>
            <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`${getAttemptTitle(attempt)} natijasini ko‘rish`}
                onClick={() => onOpen(attempt.id)}
                className="
                    flex w-full min-w-0
                    items-center gap-3 p-3
                    text-left

                    hover:bg-slate-50
                    dark:hover:bg-white/[0.025]

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-cyan-500

                    transition-colors
                    motion-reduce:transition-none
                "
            >
                <div
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg border
                        border-cyan-200 bg-cyan-50
                        text-cyan-700

                        dark:border-cyan-500/15
                        dark:bg-cyan-500/[0.07]
                        dark:text-cyan-400
                    "
                >
                    <FileCode2
                        size={20}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <h3
                        className={`
                            break-words text-sm
                            font-semibold
                            ${TITLE_TEXT}
                        `}
                    >
                        {getAttemptTitle(attempt)}
                    </h3>

                    <div
                        className={`
                            mt-1 flex min-w-0 flex-wrap
                            items-center gap-x-2 gap-y-1
                            text-[10px]
                            ${MUTED_TEXT}
                        `}
                    >
                        {date && (
                            <time dateTime={attempt.submitted_at}>
                                {date}
                            </time>
                        )}

                        {isCount(attempt.draft_revision) && (
                            <span className="font-mono">
                                Rev. {attempt.draft_revision}
                            </span>
                        )}

                        {isCount(attempt.line_count) && (
                            <span>
                                {attempt.line_count} qator
                            </span>
                        )}
                    </div>
                </div>

                <ArrowUpRight
                    size={18}
                    className="
                        shrink-0 text-slate-400
                        dark:text-slate-500
                    "
                    aria-hidden="true"
                />
            </button>
        </article>
    );
});

// =========================================================
// RESULTS PAGINATION
// =========================================================

function ResultsPagination({
    page,
    count,
    hasPrevious,
    hasNext,
    loading,
    onChange,
}) {
    if (count <= PAGE_SIZE && page === 1) {
        return null;
    }

    const totalPages = Math.max(
        1,
        Math.ceil(count / PAGE_SIZE)
    );

    return (
        <nav
            aria-label="Natijalar sahifalari"
            className="
                flex min-w-0 items-center
                justify-between gap-2
            "
        >
            <button
                type="button"
                aria-label="Oldingi sahifa"
                disabled={
                    loading ||
                    !hasPrevious ||
                    page <= 1
                }
                onClick={() => onChange(page - 1)}
                className={BUTTON_CLASS}
            >
                <ChevronLeft size={15} />
                Oldingi
            </button>

            <span
                className={`
                    text-center text-xs
                    font-medium tabular-nums
                    ${MUTED_TEXT}
                `}
            >
                {page} / {totalPages}
            </span>

            <button
                type="button"
                aria-label="Keyingi sahifa"
                disabled={
                    loading ||
                    !hasNext
                }
                onClick={() => onChange(page + 1)}
                className={BUTTON_CLASS}
            >
                Keyingi
                <ChevronRight size={15} />
            </button>
        </nav>
    );
}

// =========================================================
// ATTEMPT HISTORY
// =========================================================

function AttemptHistory({
    submissionId,
    language,
}) {
    const [page, setPage] = useState(1);

    const [
        selectedAttemptId,
        setSelectedAttemptId,
    ] = useState(null);

    // =====================================================
    // FETCH ATTEMPT HISTORY
    // =====================================================

    const loadAttempts = useCallback(
        async (signal) => {
            const response =
                await AssignmentService.getMyAttempts(
                    submissionId,
                    {
                        page,
                        page_size: PAGE_SIZE,
                    },
                    { signal }
                );

            const result = normalizeAttemptPage(
                response
            );

            const matchesSubmission =
                result.items.every(
                    (item) =>
                        item.submission == null ||
                        isSameId(
                            getRelatedId(item.submission),
                            submissionId
                        )
                );

            if (!matchesSubmission) {
                throw new Error(
                    "Attempt submission mismatch"
                );
            }

            return result;
        },
        [
            submissionId,
            page,
        ]
    );

    const request = usePrivateRead(
        loadAttempts
    );

    // =====================================================
    // SELECTED ATTEMPT
    // =====================================================

    const selectedAttempt =
        request.loaded &&
        selectedAttemptId !== null
            ? request.data.items.find(
                (attempt) =>
                    isSameId(
                        attempt.id,
                        selectedAttemptId
                    )
            ) || null
            : null;

    // =====================================================
    // OPEN / CLOSE RESULT MODAL
    // =====================================================

    const handleOpenAttempt = useCallback((id) => {
        if (!isValidId(id)) {
            return;
        }

        setSelectedAttemptId(id);
    }, []);

    const handleCloseAttempt = useCallback(() => {
        setSelectedAttemptId(null);
    }, []);

    // =====================================================
    // CHANGE HISTORY PAGE
    // =====================================================

    const handlePageChange = (nextPage) => {
        if (
            request.loading ||
            !Number.isSafeInteger(nextPage) ||
            nextPage < 1 ||
            nextPage === page
        ) {
            return;
        }

        if (
            request.loaded &&
            nextPage > Math.max(
                1,
                Math.ceil(
                    request.data.count / PAGE_SIZE
                )
            )
        ) {
            return;
        }

        setSelectedAttemptId(null);
        setPage(nextPage);
    };

    // =====================================================
    // REFRESH HISTORY
    // =====================================================

    const handleRefresh = () => {
        if (request.loading) {
            return;
        }

        setSelectedAttemptId(null);
        request.retry();
    };

    // =====================================================
    // RENDER HISTORY
    // =====================================================

    return (
        <section
            aria-label="Yuborilgan yechimlar tarixi"
            className="min-w-0 space-y-2.5"
        >
            {/* HISTORY HEADER */}

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <div className="flex min-w-0 items-center gap-2">
                    <History
                        size={16}
                        className="
                            shrink-0 text-cyan-600
                            dark:text-cyan-400
                        "
                        aria-hidden="true"
                    />

                    <h3
                        className={`
                            break-words text-sm font-bold
                            ${TITLE_TEXT}
                        `}
                    >
                        Yechimlar tarixi
                    </h3>

                    {request.loaded && (
                        <span className="text-[10px] text-slate-500">
                            ({request.data.count})
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    disabled={request.loading}
                    onClick={handleRefresh}
                    className={BUTTON_CLASS}
                >
                    <RefreshCw
                        size={13}
                        className={
                            request.loading
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                        aria-hidden="true"
                    />

                    Yangilash
                </button>
            </div>

            {/* LOADING STATE */}

            {request.loading && (
                <ResultsLoading />
            )}

            {/* ERROR STATE */}

            {request.failed && (
                <div className="space-y-2">
                    <ResultsError
                        error={request.error}
                        onRetry={handleRefresh}
                    />

                    {page > 1 && (
                        <button
                            type="button"
                            onClick={() => handlePageChange(1)}
                            className={BUTTON_CLASS}
                        >
                            Birinchi sahifaga qaytish
                        </button>
                    )}
                </div>
            )}

            {/* EMPTY HISTORY */}

            {request.loaded &&
                request.data.items.length === 0 && (
                    request.data.count === 0
                        ? <EmptyResults />
                        : (
                            <div className="space-y-2">
                                <EmptyResults
                                    title="Bu sahifada natija yo‘q"
                                    description="Birinchi sahifaga qaytib, yechimlar tarixini yangilang."
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        handlePageChange(1)
                                    }
                                    className={BUTTON_CLASS}
                                >
                                    Birinchi sahifaga qaytish
                                </button>
                            </div>
                        )
                )}

            {/* EXISTING ATTEMPT CARDS */}

            {request.loaded &&
                request.data.items.map((attempt) => (
                    <AttemptCard
                        key={attempt.id}
                        attempt={attempt}
                        onOpen={handleOpenAttempt}
                    />
                ))}

            {/* PAGINATION */}

            {request.loaded && (
                <ResultsPagination
                    page={page}
                    count={request.data.count}
                    hasPrevious={request.data.hasPrevious}
                    hasNext={request.data.hasNext}
                    loading={request.loading}
                    onChange={handlePageChange}
                />
            )}

            {/* PRIVATE RESULT INSPECTOR */}

            {selectedAttempt && (
                <AttemptResultDialog
                    key={`${submissionId}:${selectedAttempt.id}`}
                    submissionId={submissionId}
                    attempt={selectedAttempt}
                    language={language}
                    onClose={handleCloseAttempt}
                />
            )}
        </section>
    );
}

// =========================================================
// EMPTY SUBMISSION VALIDATION
// =========================================================

function isEmptySubmissionResponse(data) {
    return (
        data === null ||
        (
            isObject(data) &&
            Object.prototype.hasOwnProperty.call(
                data,
                "submission"
            ) &&
            data.submission === null
        )
    );
}

// =========================================================
// MAIN ASSIGNMENT RESULTS PANEL
// =========================================================

function AssignmentResultsPanel({
    assignment,
    userId,
    refreshKey = 0,
    className = "",
}) {
    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const authenticated = useSelector((state) => {
        const auth = state.auth;

        const currentUserId =
            auth?.user?.id ??
            auth?.user?.pk ??
            null;

        return (
            auth?.isLoggedIn === true &&
            auth?.isLoading === false &&
            isSameId(currentUserId, userId)
        );
    });

    // =====================================================
    // STUDENT WORKSPACE
    // =====================================================

    const workspaceState = useSelector(
        selectSubmissionWorkspaceState
    );

    const submission = useSelector(
        selectWorkspaceSubmission
    );

    // =====================================================
    // AUTHENTICATION GUARD
    // =====================================================

    if (!authenticated) {
        return (
            <EmptyResults
                Icon={Lock}
                title="Shaxsiy natijalar"
                description="Natijalaringizni ko‘rish uchun hisobingizga kiring."
            />
        );
    }

    // =====================================================
    // ASSIGNMENT VALIDATION
    // =====================================================

    if (
        !isObject(assignment) ||
        !getText(assignment.slug)
    ) {
        return (
            <ResultsError
                error={{ status: 404 }}
            />
        );
    }

    // =====================================================
    // ASSIGNMENT OWNER GUARD
    // =====================================================

    const ownerId =
        getRelatedId(assignment.created_by);

    if (isSameId(ownerId, userId)) {
        return (
            <EmptyResults
                Icon={GraduationCap}
                title="Mentor rejimi"
                description="O‘quvchilar yuborgan yechimlarni mentorning baholash bo‘limida ko‘rishingiz mumkin."
            />
        );
    }

    // =====================================================
    // WORKSPACE MATCHING
    // =====================================================

    const matchesWorkspace =
        workspaceState?.slug === assignment.slug;

    if (
        matchesWorkspace &&
        workspaceState.status === FAILED
    ) {
        return (
            <ResultsError
                error={workspaceState.error}
            />
        );
    }

    if (
        !matchesWorkspace ||
        workspaceState.status !== SUCCEEDED
    ) {
        return <ResultsLoading />;
    }

    // =====================================================
    // EMPTY SUBMISSION
    // =====================================================

    if (
        !submission &&
        isEmptySubmissionResponse(
            workspaceState.data
        )
    ) {
        return <EmptyResults />;
    }

    // =====================================================
    // SUBMISSION VALIDATION
    // =====================================================

    if (
        !isObject(submission) ||
        !isValidId(submission.id) ||
        (
            submission.assignment?.slug &&
            submission.assignment.slug !== assignment.slug
        ) ||
        (
            submission.student != null &&
            !isSameId(
                getRelatedId(submission.student),
                userId
            )
        )
    ) {
        return <ResultsError />;
    }

    // =====================================================
    // PRIVATE HISTORY IDENTITY
    // =====================================================

    const historyKey = [
        userId,
        assignment.slug,
        submission.id,
        submission.attempt_count,
        submission.status,
        submission.accepted_at,
        refreshKey,
    ].join(":");

    // =====================================================
    // MAIN RESULTS RENDER
    // =====================================================

    return (
        <div
            className={`
                min-w-0 space-y-3.5
                ${className}
            `}
        >
            <SubmissionOverview
                submission={submission}
            />

            <AttemptHistory
                key={historyKey}
                submissionId={submission.id}
                language={assignment.language}
            />
        </div>
    );
}

export default memo(AssignmentResultsPanel);