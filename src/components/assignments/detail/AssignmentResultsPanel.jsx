import React, {
    memo,
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Coins,
    FileCode2,
    GraduationCap,
    History,
    Info,
    Loader2,
    Lock,
    MessageSquare,
    RefreshCw,
    Trophy,
} from "lucide-react";

import {
    useSelector,
} from "react-redux";

import AssignmentService, {
    SUBMISSION_STATUS,
    REVIEW_DECISION,
} from "../../../services/assignments/assignmentsApi";

import {
    ASSIGNMENT_REQUEST_STATUS,
} from "../../../features/assignments/assignmentsSlice";

import {
    selectSubmissionWorkspaceState,
    selectWorkspaceSubmission,
} from "../../../features/assignments/assignmentSubmissionsSlice";

import AssignmentCodePreview
    from "./AssignmentCodePreview";


// =========================================================
// FSOCIETY — CODE LAB PRO
// ASSIGNMENT RESULTS PANEL
// =========================================================
//
// Features:
//
// - Private submission history
// - Submission statistics
// - Paginated attempts
// - Lazy-loaded attempt source code
// - Immutable source preview
// - Mentor review details
// - Score visualization
// - Review decision indicators
// - General feedback
// - Line-specific review notes
// - FCoin reward information
// - Request cancellation
// - Authentication isolation
// - Loading, empty and error states
// - Dark and light mode
//
// No source code execution.
// No draft mutations.
// No private code persistence in localStorage.
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

const PAGE_SIZE = 10;

const {
    SUCCEEDED,
    FAILED,
} = ASSIGNMENT_REQUEST_STATUS;


// =========================================================
// SHARED STYLES
// =========================================================

const CARD_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[32px]

    items-center justify-center gap-1.5

    rounded-md border

    border-slate-200

    bg-white

    px-2.5 py-1.5

    text-[11px] font-semibold

    text-slate-600

    transition-colors duration-150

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

    motion-reduce:transition-none
`;


// =========================================================
// VALIDATION HELPERS
// =========================================================

const isObject = (value) =>
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value);

const isValidId = (value) =>
    (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0
    ) ||
    (
        typeof value === "string" &&
        /^[1-9]\d*$/.test(value)
    );

const isCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const isValidScore = (value) =>
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100;

const isSameId = (first, second) =>
    isValidId(first) &&
    isValidId(second) &&
    String(first) === String(second);

const getRelatedId = (value) =>
    isObject(value)
        ? value.id
        : value;

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const formatNumber = (value) =>
    new Intl.NumberFormat("uz-UZ").format(value);


// =========================================================
// DATE FORMATTING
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

    return new Intl.DateTimeFormat(
        "uz-UZ",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: "Asia/Tashkent",
        }
    ).format(date);
}


// =========================================================
// ERROR INFORMATION
// =========================================================

function getHttpStatus(error) {
    return (
        error?.response?.status ??
        error?.status ??
        null
    );
}

function getErrorMessage(error) {
    const status = getHttpStatus(error);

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
//
// Local GET state avoids collisions between different
// expanded attempt cards.
//
// Requests are cancelled when the tab, attempt,
// page or account changes.
//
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

        Promise.resolve()
            .then(() => load(controller.signal))
            .then(
                (data) => {
                    update({
                        status: "success",
                        data,
                        error: null,
                    });
                },

                (error) => {
                    update({
                        status: "error",
                        data: null,
                        error,
                    });
                }
            );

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

    const retry = () => {
        setRefreshVersion(
            (current) => current + 1
        );
    };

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
// ATTEMPT LIST VALIDATION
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
// SUBMISSION STATUS INFORMATION
// =========================================================

const SUBMISSION_STATUS_INFO = {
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
        label: "Tuzatish so‘ralgan",
        Icon: AlertCircle,
        color: "text-amber-700 dark:text-amber-400",
    },

    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        Icon: CheckCircle2,
        color: "text-emerald-700 dark:text-emerald-400",
    },
};


// =========================================================
// REVIEW DECISION INFORMATION
// =========================================================

function getReviewDecisionInfo(review) {
    if (
        review?.decision ===
        REVIEW_DECISION.ACCEPTED
    ) {
        return {
            label:
                getText(review.decision_display) ||
                "Tasdiqlangan",

            Icon: CheckCircle2,

            color:
                "text-emerald-700 dark:text-emerald-400",

            bar: "bg-emerald-500",
        };
    }

    if (
        review?.decision ===
        REVIEW_DECISION.CHANGES_REQUESTED
    ) {
        return {
            label:
                getText(review.decision_display) ||
                "Tuzatish so‘ralgan",

            Icon: AlertTriangle,

            color:
                "text-amber-700 dark:text-amber-400",

            bar: "bg-amber-500",
        };
    }

    return {
        label:
            getText(review?.decision_display) ||
            "Baholangan",

        Icon: GraduationCap,

        color:
            "text-slate-600 dark:text-slate-300",

        bar: "bg-cyan-500",
    };
}


// =========================================================
// RESULTS LOADING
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

                        flex items-center gap-3

                        p-3

                        motion-safe:animate-pulse
                    `}
                >
                    <div
                        className="
                            h-10 w-10 shrink-0

                            rounded-lg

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
// INLINE LOADING
// =========================================================

function InlineLoading({
    label = "Yuklanmoqda...",
}) {
    return (
        <div
            role="status"
            className="
                flex items-center gap-2

                rounded-lg

                bg-slate-50

                p-3

                text-xs

                text-slate-500

                dark:bg-white/[0.025]
                dark:text-slate-400
            "
        >
            <Loader2
                size={15}
                aria-hidden="true"
                className="
                    shrink-0

                    text-cyan-500

                    motion-safe:animate-spin
                "
            />

            {label}

        </div>
    );
}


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
                space-y-2.5

                rounded-lg border

                border-red-200
                bg-red-50

                p-3

                text-xs

                text-red-700

                dark:border-red-500/15
                dark:bg-red-500/[0.06]
                dark:text-red-300
            "
        >
            <div className="flex items-start gap-2">

                <AlertCircle
                    size={17}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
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
                flex min-h-[220px]

                flex-col items-center justify-center

                rounded-xl border border-dashed

                border-slate-200

                bg-slate-50/60

                p-5 text-center

                dark:border-[#263244]
                dark:bg-white/[0.015]
            "
        >
            <div
                className="
                    mb-3 flex h-14 w-14

                    items-center justify-center

                    rounded-xl border

                    border-slate-200

                    bg-white

                    text-slate-400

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

            <h3
                className="
                    text-sm font-bold

                    text-slate-900
                    dark:text-slate-100
                "
            >
                {title}
            </h3>

            <p
                className="
                    mt-2 max-w-xs

                    text-xs leading-relaxed

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {description}
            </p>
        </div>
    );
});


// =========================================================
// STATISTICS CARD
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

                bg-slate-50

                p-2.5 sm:p-3

                dark:bg-[#0b111b]
            `}
        >
            <Icon
                size={16}
                strokeWidth={1.7}
                aria-hidden="true"
                className={colorClass}
            />

            <p
                className="
                    mt-2 break-words

                    text-[10px]

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {label}
            </p>

            <p
                className={`
                    mt-1 break-words

                    text-xl font-bold

                    tabular-nums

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

const SubmissionOverview = memo(
    function SubmissionOverview({
        submission,
    }) {

        const attemptCount =
            isCount(submission.attempt_count)
                ? submission.attempt_count
                : null;

        const score =
            isValidScore(submission.final_score)
                ? submission.final_score
                : null;

        const reward =
            isCount(submission.awarded_coins)
                ? submission.awarded_coins
                : null;

        const statusInfo =
            Object.prototype.hasOwnProperty.call(
                SUBMISSION_STATUS_INFO,
                submission.status
            )
                ? SUBMISSION_STATUS_INFO[
                    submission.status
                ]
                : null;

        const StatusIcon =
            statusInfo?.Icon || Info;

        const statusLabel =
            getText(submission.status_display) ||
            statusInfo?.label ||
            "Holat aniqlanmagan";

        return (
            <section
                aria-label="Yechim natijalari"
                className="space-y-2"
            >

                <div className="grid grid-cols-3 gap-2">

                    <ResultStat
                        Icon={History}
                        label="Urinishlar"
                        value={
                            attemptCount === null
                                ? "—"
                                : formatNumber(attemptCount)
                        }
                        colorClass="text-cyan-700 dark:text-cyan-400"
                    />

                    <ResultStat
                        Icon={Trophy}
                        label="Yakuniy baho"
                        value={
                            score === null
                                ? "—"
                                : score
                        }
                        colorClass="text-emerald-700 dark:text-emerald-400"
                    />

                    <ResultStat
                        Icon={Coins}
                        label="Olingan FCoin"
                        value={
                            reward === null
                                ? "—"
                                : `+${formatNumber(reward)}`
                        }
                        colorClass="text-amber-700 dark:text-amber-400"
                    />

                </div>

                <div
                    className={`
                        flex flex-wrap items-center

                        justify-between gap-2

                        rounded-lg border

                        border-slate-200

                        bg-slate-50

                        px-3 py-2

                        text-[11px] font-medium

                        dark:border-[#263244]
                        dark:bg-white/[0.025]

                        ${
                            statusInfo?.color ||
                            "text-slate-500 dark:text-slate-400"
                        }
                    `}
                >
                    <span className="inline-flex items-center gap-1.5">

                        <StatusIcon
                            size={15}
                            aria-hidden="true"
                        />

                        {statusLabel}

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
    }
);


// =========================================================
// REVIEW NOTE SEVERITY
// =========================================================

const NOTE_SEVERITY_STYLES = {
    info: {
        label: "Ma’lumot",
        color:
            "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/15 dark:bg-sky-500/[0.05] dark:text-sky-300",
    },

    suggestion: {
        label: "Tavsiya",
        color:
            "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/15 dark:bg-indigo-500/[0.05] dark:text-indigo-300",
    },

    warning: {
        label: "Ogohlantirish",
        color:
            "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/15 dark:bg-amber-500/[0.05] dark:text-amber-300",
    },

    error: {
        label: "Xatolik",
        color:
            "border-red-200 bg-red-50 text-red-700 dark:border-red-500/15 dark:bg-red-500/[0.05] dark:text-red-300",
    },

    praise: {
        label: "Yaxshi bajarilgan",
        color:
            "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/15 dark:bg-emerald-500/[0.05] dark:text-emerald-300",
    },
};


// =========================================================
// REVIEW NOTE
// =========================================================

const ReviewNote = memo(function ReviewNote({
    note,
}) {
    if (!isObject(note)) {
        return null;
    }

    const config =
        Object.prototype.hasOwnProperty.call(
            NOTE_SEVERITY_STYLES,
            note.severity
        )
            ? NOTE_SEVERITY_STYLES[note.severity]
            : NOTE_SEVERITY_STYLES.info;

    const lineStart =
        Number.isSafeInteger(note.start_line) &&
        note.start_line > 0
            ? note.start_line
            : null;

    const lineEnd =
        Number.isSafeInteger(note.end_line) &&
        lineStart !== null &&
        note.end_line >= lineStart
            ? note.end_line
            : null;

    const lineLabel =
        note.note_type === "line" &&
        lineStart !== null
            ? (
                lineEnd !== null &&
                lineEnd !== lineStart
                    ? `${lineStart}–${lineEnd}-qatorlar`
                    : `${lineStart}-qator`
            )
            : "Umumiy izoh";

    return (
        <div
            className={`
                space-y-2

                rounded-lg border

                p-3

                ${config.color}
            `}
        >
            <div
                className="
                    flex flex-wrap

                    items-center justify-between gap-2

                    text-[10px] font-semibold
                "
            >

                <span className="inline-flex items-center gap-1.5">

                    <MessageSquare
                        size={13}
                        aria-hidden="true"
                    />

                    {
                        getText(note.severity_display) ||
                        config.label
                    }

                </span>

                <span className="font-mono">
                    {lineLabel}
                </span>

            </div>

            <p
                className="
                    whitespace-pre-wrap

                    break-words

                    text-xs leading-relaxed
                "
            >
                {getText(note.message)}
            </p>

        </div>
    );
});


// =========================================================
// REVIEW SCORE
// =========================================================

const ReviewScore = memo(function ReviewScore({
    review,
}) {
    const config =
        getReviewDecisionInfo(review);

    const Icon = config.Icon;

    const validScore =
        isValidScore(review.score);

    return (
        <div
            className="
                space-y-2.5

                rounded-lg border

                border-slate-200

                bg-slate-50

                p-3

                dark:border-[#263244]
                dark:bg-[#0b111b]
            "
        >

            <div className="flex items-center justify-between gap-2">

                <span
                    className={`
                        inline-flex items-center gap-1.5

                        text-xs font-semibold

                        ${config.color}
                    `}
                >
                    <Icon
                        size={17}
                        aria-hidden="true"
                        className="shrink-0"
                    />

                    {config.label}

                </span>

                {validScore && (
                    <span
                        className={`
                            shrink-0

                            text-2xl font-bold

                            tabular-nums

                            ${config.color}
                        `}
                    >
                        {review.score}

                        <span
                            className="
                                text-xs font-medium

                                text-slate-500
                            "
                        >
                            /100
                        </span>

                    </span>
                )}

            </div>

            {validScore && (
                <div
                    role="progressbar"

                    aria-label="Mentor bahosi"

                    aria-valuemin={0}

                    aria-valuemax={100}

                    aria-valuenow={review.score}

                    className="
                        h-1.5 overflow-hidden

                        rounded-full

                        bg-slate-200
                        dark:bg-[#263244]
                    "
                >
                    <div
                        className={`
                            h-full rounded-full

                            ${config.bar}
                        `}

                        style={{
                            width: `${review.score}%`,
                        }}
                    />
                </div>
            )}

            {isCount(review.reward_coins) &&
                review.reward_coins > 0 && (
                    <div
                        className="
                            flex items-center gap-1.5

                            text-xs font-semibold

                            text-amber-700
                            dark:text-amber-400
                        "
                    >
                        <Coins size={15} />

                        +{formatNumber(review.reward_coins)} FC
                    </div>
                )}

        </div>
    );
});


// =========================================================
// MENTOR REVIEW DETAIL
// =========================================================

function MentorReview({
    review,
}) {
    if (!isObject(review)) {
        return null;
    }

    const reviewer =
        getText(review.reviewer?.username);

    const reviewedAt =
        formatResultDate(review.reviewed_at);

    const feedback =
        getText(review.feedback);

    const notes =
        Array.isArray(review.notes)
            ? review.notes.filter(isObject)
            : [];

    return (
        <section
            aria-label="Mentor baholashi"
            className="space-y-3"
        >

            {/* Mentor information */}

            <div className="flex min-w-0 items-center gap-2.5">

                <div
                    className="
                        flex h-9 w-9

                        shrink-0 items-center
                        justify-center

                        rounded-lg

                        bg-indigo-50

                        text-indigo-600

                        dark:bg-indigo-500/10
                        dark:text-indigo-400
                    "
                >
                    <GraduationCap
                        size={19}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">

                    <h4
                        className="
                            text-xs font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Mentor bahosi
                    </h4>

                    <p
                        className="
                            mt-0.5 break-words

                            text-[10px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {reviewer
                            ? `@${reviewer.replace(/^@/, "")}`
                            : "Mentor"}

                        {reviewedAt
                            ? ` · ${reviewedAt}`
                            : ""}
                    </p>

                </div>

            </div>


            {/* Score and decision */}

            <ReviewScore review={review} />


            {/* General feedback */}

            {feedback && (
                <div
                    className="
                        space-y-2

                        rounded-lg border

                        border-slate-200

                        p-3

                        dark:border-[#263244]
                        dark:bg-white/[0.025]
                    "
                >

                    <h4
                        className="
                            flex items-center gap-1.5

                            text-xs font-semibold

                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        <MessageSquare
                            size={14}
                            className="text-cyan-500"
                        />

                        Mentor feedback

                    </h4>

                    <p
                        className="
                            whitespace-pre-wrap

                            break-words

                            text-xs leading-relaxed

                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        {feedback}
                    </p>

                </div>
            )}


            {/* General and line-level notes */}

            {notes.length > 0 && (
                <div className="space-y-2">

                    <div className="flex items-center justify-between gap-2">

                        <h4
                            className="
                                text-xs font-semibold

                                text-slate-800
                                dark:text-slate-200
                            "
                        >
                            Kod bo‘yicha izohlar
                        </h4>

                        <span className="text-[10px] text-slate-500">
                            {notes.length} ta
                        </span>

                    </div>

                    {notes.map((note, index) => (
                        <ReviewNote
                            key={`${note.id ?? "note"}-${index}`}

                            note={note}
                        />
                    ))}

                </div>
            )}

        </section>
    );
}


// =========================================================
// LAZY ATTEMPT REVIEW
// =========================================================
//
// Mounted only after the attempt source has been
// retrieved and validated.
//
// A missing review must not be confused with a
// failed attempt request.
//
// =========================================================

function AttemptReview({
    submissionId,
    attemptId,
}) {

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

                // Backend returns 404 for an
                // unreviewed attempt.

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

    const request =
        usePrivateRead(loadReview);

    if (request.loading) {
        return (
            <InlineLoading
                label="Mentor bahosi yuklanmoqda..."
            />
        );
    }

    if (request.failed) {
        return (
            <ResultsError
                error={request.error}
                onRetry={request.retry}
            />
        );
    }

    if (request.loaded && request.data === null) {
        return (
            <div
                className="
                    flex items-start gap-2.5

                    rounded-lg border

                    border-slate-200

                    bg-slate-50

                    p-3

                    text-xs

                    text-slate-500

                    dark:border-[#263244]
                    dark:bg-white/[0.025]
                    dark:text-slate-400
                "
            >
                <Clock3
                    size={17}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-amber-500"
                />

                <div className="min-w-0 flex-1">

                    <p className="font-semibold">
                        Baholash natijasi topilmadi
                    </p>

                    <p className="mt-1 leading-relaxed">
                        Mentor bahosi hali mavjud
                        bo‘lmasligi mumkin.
                    </p>

                    <button
                        type="button"

                        onClick={request.retry}

                        className={`${BUTTON_CLASS} mt-2`}
                    >
                        <RefreshCw size={13} />

                        Tekshirish
                    </button>

                </div>

            </div>
        );
    }

    if (!request.loaded) {
        return null;
    }

    return (
        <MentorReview review={request.data} />
    );
}


// =========================================================
// LAZY ATTEMPT DETAILS
// =========================================================
//
// The original submitted source is retrieved from
// the attempt detail endpoint.
//
// Never use the student's current draft here.
//
// =========================================================

function AttemptDetails({
    submissionId,
    attemptId,
    language,
}) {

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

                !isSameId(
                    response.id,
                    attemptId
                ) ||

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

    const request =
        usePrivateRead(loadAttempt);

    if (request.loading) {
        return (
            <InlineLoading
                label="Yuborilgan kod yuklanmoqda..."
            />
        );
    }

    if (request.failed) {
        return (
            <ResultsError
                error={request.error}
                onRetry={request.retry}
            />
        );
    }

    if (!request.loaded) {
        return null;
    }

    const attempt = request.data;

    const studentNote =
        getText(attempt.student_note);

    return (
        <div className="space-y-3">

            {/* Student note */}

            {studentNote && (
                <div
                    className="
                        rounded-lg border

                        border-slate-200

                        bg-slate-50

                        p-3

                        dark:border-[#263244]
                        dark:bg-white/[0.025]
                    "
                >

                    <h4
                        className="
                            text-xs font-semibold

                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        Sizning izohingiz
                    </h4>

                    <p
                        className="
                            mt-1.5 whitespace-pre-wrap

                            break-words

                            text-xs leading-relaxed

                            text-slate-600
                            dark:text-slate-300
                        "
                    >
                        {studentNote}
                    </p>

                </div>
            )}


            {/* Immutable submitted source */}

            <details
                className="
                    overflow-hidden

                    rounded-lg border

                    border-slate-200

                    dark:border-[#263244]
                "
            >
                <summary
                    className="
                        cursor-pointer

                        bg-slate-50

                        px-3 py-2.5

                        text-xs font-semibold

                        text-slate-700

                        dark:bg-[#151e2c]
                        dark:text-slate-200

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-inset
                        focus-visible:ring-cyan-500
                    "
                >
                    Yuborilgan kodni ko‘rish
                </summary>

                <div className="p-2">

                    <AssignmentCodePreview
                        code={attempt.source_code}

                        language={language}

                        variant="code"

                        showLineNumbers

                        showStatusBar
                    />

                </div>
            </details>


            {/* Mentor review */}

            <AttemptReview
                submissionId={submissionId}
                attemptId={attemptId}
            />

        </div>
    );
}


// =========================================================
// ATTEMPT CARD
// =========================================================
//
// Only one attempt is expanded at a time.
//
// The parent controls expansion to limit requests
// and avoid rendering unnecessary source previews.
//
// =========================================================

const AttemptCard = memo(function AttemptCard({
    attempt,
    submissionId,
    language,
    expanded,
    onToggle,
}) {
    const date =
        formatResultDate(attempt.submitted_at);

    const number =
        Number.isSafeInteger(attempt.attempt_number) &&
        attempt.attempt_number > 0
            ? `${attempt.attempt_number}-urinish`
            : "Yuborilgan yechim";

    return (
        <article className={CARD_CLASS}>

            {/* =============================================
                ATTEMPT HEADER
            ============================================= */}

            <button
                type="button"

                aria-expanded={expanded}

                onClick={() => onToggle(attempt.id)}

                className="
                    flex w-full min-w-0

                    items-center gap-3

                    p-3

                    text-left

                    transition-colors duration-150

                    hover:bg-slate-50

                    dark:hover:bg-white/[0.025]

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-cyan-500
                "
            >

                <div
                    className="
                        flex h-10 w-10

                        shrink-0 items-center
                        justify-center

                        rounded-lg border

                        border-cyan-200

                        bg-cyan-50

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
                        className="
                            text-sm font-semibold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        {number}
                    </h3>

                    <div
                        className="
                            mt-1 flex flex-wrap

                            items-center gap-x-2 gap-y-1

                            text-[10px]

                            text-slate-500
                            dark:text-slate-400
                        "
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

                <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className={`
                        shrink-0 text-slate-400

                        transition-transform

                        motion-reduce:transition-none

                        ${expanded ? "rotate-180" : ""}
                    `}
                />

            </button>


            {/* =============================================
                LAZY CONTENT
            ============================================= */}

            {expanded && (
                <div
                    className="
                        border-t border-slate-200

                        p-3

                        dark:border-[#263244]
                    "
                >
                    <AttemptDetails
                        submissionId={submissionId}

                        attemptId={attempt.id}

                        language={language}
                    />
                </div>
            )}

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
    if (
        count <= PAGE_SIZE &&
        page === 1
    ) {
        return null;
    }

    const totalPages =
        Math.max(
            1,
            Math.ceil(count / PAGE_SIZE)
        );

    return (
        <nav
            aria-label="Natijalar sahifalari"

            className="
                flex items-center justify-between

                gap-2

                border-t border-slate-200

                pt-3

                dark:border-[#263244]
            "
        >

            <button
                type="button"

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
                className="
                    font-mono text-xs

                    tabular-nums

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {page} / {totalPages}
            </span>

            <button
                type="button"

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

    // =====================================================
    // LOCAL HISTORY STATE
    // =====================================================

    const [page, setPage] =
        useState(1);

    const [expandedId, setExpandedId] =
        useState(null);


    // =====================================================
    // LOAD CURRENT PAGE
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

            const result =
                normalizeAttemptPage(response);

            const matchesSubmission =
                result.items.every((item) =>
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

    const request =
        usePrivateRead(loadAttempts);


    // =====================================================
    // EXPAND ATTEMPT
    // =====================================================

    const handleToggle = useCallback((id) => {

        setExpandedId((current) =>
            String(current) === String(id)
                ? null
                : id
        );

    }, []);


    // =====================================================
    // PAGE CHANGE
    // =====================================================

    const handlePageChange = (nextPage) => {
        if (
            request.loading ||

            !Number.isSafeInteger(nextPage) ||

            nextPage < 1
        ) {
            return;
        }

        setExpandedId(null);

        setPage(nextPage);
    };


    // =====================================================
    // MANUAL REFRESH
    // =====================================================

    const handleRefresh = () => {
        setExpandedId(null);

        request.retry();
    };


    // =====================================================
    // HISTORY RENDER
    // =====================================================

    return (
        <section
            aria-label="Yuborilgan yechimlar tarixi"

            className="min-w-0 space-y-2.5"
        >

            {/* History header */}

            <div
                className="
                    flex flex-wrap items-center

                    justify-between gap-2
                "
            >

                <div className="flex items-center gap-2">

                    <History
                        size={16}
                        aria-hidden="true"
                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h3
                        className="
                            text-sm font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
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
                        aria-hidden="true"
                        className={
                            request.loading
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                    />

                    Yangilash
                </button>

            </div>


            {/* Loading */}

            {request.loading && (
                <ResultsLoading />
            )}


            {/* Error */}

            {request.failed && (
                <div className="space-y-2">

                    <ResultsError
                        error={request.error}

                        onRetry={handleRefresh}
                    />

                    {page > 1 && (
                        <button
                            type="button"

                            onClick={() =>
                                handlePageChange(1)
                            }

                            className={BUTTON_CLASS}
                        >
                            Birinchi sahifaga qaytish
                        </button>
                    )}

                </div>
            )}


            {/* Empty history */}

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


            {/* Attempt cards */}

            {request.loaded &&
                request.data.items.map((attempt) => (
                    <AttemptCard
                        key={attempt.id}

                        attempt={attempt}

                        submissionId={submissionId}

                        language={language}

                        expanded={
                            expandedId !== null &&
                            String(expandedId) ===
                                String(attempt.id)
                        }

                        onToggle={handleToggle}
                    />
                ))}


            {/* Pagination */}

            {request.loaded && (
                <ResultsPagination
                    page={page}

                    count={request.data.count}

                    hasPrevious={
                        request.data.hasPrevious
                    }

                    hasNext={
                        request.data.hasNext
                    }

                    loading={request.loading}

                    onChange={handlePageChange}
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
//
// Props:
//
// assignment:
//     Current assignment.
//
// userId:
//     Expected authenticated student.
//
// refreshKey:
//     Optional parent-controlled history refresh.
//
// className:
//     Additional styles.
//
// The Redux workspace is the source of submission
// identity. The history panel does not create or
// modify submissions.
//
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

            isSameId(
                currentUserId,
                userId
            )
        );
    });


    // =====================================================
    // EXISTING STUDENT WORKSPACE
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
                error={{
                    status: 404,
                }}
            />
        );
    }


    // =====================================================
    // OWNER GUARD
    // =====================================================

    const ownerId =
        assignment.created_by?.id ??
        assignment.created_by?.pk ??
        null;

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
            submission.assignment.slug !==
                assignment.slug
        )
    ) {
        return <ResultsError />;
    }


    // =====================================================
    // HISTORY IDENTITY
    // =====================================================
    //
    // Refresh after a new attempt or a submission
    // status change.
    //
    // Do not refresh after every draft revision.
    //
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

            {/* Confirmed submission statistics */}

            <SubmissionOverview
                submission={submission}
            />


            {/* Student attempt history */}

            <AttemptHistory
                key={historyKey}

                submissionId={submission.id}

                language={assignment.language}
            />

        </div>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentResultsPanel);