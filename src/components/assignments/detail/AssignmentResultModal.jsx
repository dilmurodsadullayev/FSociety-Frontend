// src/components/assignments/detail/AssignmentResultModal.jsx

import React, {
    memo,
    useEffect,
    useId,
    useRef,
} from "react";

import {
    AlertCircle,
    AlertTriangle,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Coins,
    FileCode2,
    GraduationCap,
    Info,
    Lightbulb,
    Loader2,
    LockKeyhole,
    MessageSquare,
    MessageSquareText,
    RefreshCw,
    RotateCcw,
    ShieldCheck,
    Trophy,
    X,
    XCircle,
} from "lucide-react";

import {
    REVIEW_DECISION,
} from "../../../services/assignments/assignmentsApi";

import AssignmentCodePreview from "./AssignmentCodePreview";

// =========================================================
// FSOCIETY — RESULT INSPECTOR
// =========================================================

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const LONG_CODE_THRESHOLD = 8;

const PANEL_CLASS = `
    min-w-0 overflow-hidden
    rounded-xl border
    border-slate-200 bg-white
    dark:border-[#293548]
    dark:bg-[#141d2b]
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const MESSAGE_CLASS = `
    min-w-0 whitespace-pre-wrap
    break-words [overflow-wrap:anywhere]
    text-xs leading-relaxed
    text-slate-700 dark:text-slate-300
    sm:text-sm
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-2
    rounded-lg border px-3.5 py-2
    border-slate-200 bg-white
    text-xs font-semibold text-slate-700
    hover:border-cyan-400
    hover:text-cyan-700
    dark:border-[#344256]
    dark:bg-[#1b2635]
    dark:text-slate-200
    dark:hover:border-cyan-500/40
    dark:hover:text-cyan-300
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    transition-colors
    motion-reduce:transition-none
`;

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const isCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const isValidScore = (value) =>
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100;

const formatCount = (value) =>
    isCount(value)
        ? NUMBER_FORMATTER.format(value)
        : "—";

const getSourceLineCount = (attempt) => {
    if (isCount(attempt?.line_count)) {
        return attempt.line_count;
    }

    const source = attempt?.source_code;

    if (typeof source !== "string" || !source.length) {
        return 0;
    }

    return source.split(/\r\n|\r|\n/).length;
};

const getErrorMessage = (error) => {
    const status = Number(
        error?.response?.status ?? error?.status
    );

    if (status === 401) {
        return "Hisobingizga qaytadan kiring.";
    }

    if (status === 403 || status === 404) {
        return "Ma’lumot mavjud emas yoki unga kirish huquqi yo‘q.";
    }

    return "Ma’lumotlarni yuklab bo‘lmadi. Qayta urinib ko‘ring.";
};

// =========================================================
// RESULT STATUS CONFIGURATION
// =========================================================

const RESULT_STATUS = Object.freeze({
    loading: {
        label: "Yuklanmoqda",
        Icon: Loader2,
        color: "text-cyan-700 dark:text-cyan-400",
        background: "bg-cyan-500/10",
        accent: "bg-cyan-500",
    },

    pending: {
        label: "Baholash kutilmoqda",
        Icon: Clock3,
        color: "text-cyan-700 dark:text-cyan-400",
        background: "bg-cyan-500/10",
        accent: "bg-cyan-500",
    },

    accepted: {
        label: "Yechim tasdiqlangan",
        Icon: CheckCircle2,
        color: "text-emerald-700 dark:text-emerald-400",
        background: "bg-emerald-500/10",
        accent: "bg-emerald-500",
    },

    changes: {
        label: "Qayta ishlash kerak",
        Icon: RotateCcw,
        color: "text-amber-700 dark:text-amber-400",
        background: "bg-amber-500/10",
        accent: "bg-amber-500",
    },

    reviewed: {
        label: "Baholangan",
        Icon: GraduationCap,
        color: "text-violet-700 dark:text-violet-400",
        background: "bg-violet-500/10",
        accent: "bg-violet-500",
    },

    error: {
        label: "Yuklashda xatolik",
        Icon: AlertCircle,
        color: "text-rose-700 dark:text-rose-400",
        background: "bg-rose-500/10",
        accent: "bg-rose-500",
    },
});

function getResultStatus(attemptRequest, reviewRequest) {
    if (attemptRequest.failed || reviewRequest.failed) {
        return RESULT_STATUS.error;
    }

    if (attemptRequest.loading || reviewRequest.loading) {
        return RESULT_STATUS.loading;
    }

    const review = reviewRequest.data;

    if (!isObject(review)) {
        return RESULT_STATUS.pending;
    }

    if (review.decision === REVIEW_DECISION.ACCEPTED) {
        return RESULT_STATUS.accepted;
    }

    if (
        review.decision ===
        REVIEW_DECISION.CHANGES_REQUESTED
    ) {
        return RESULT_STATUS.changes;
    }

    return RESULT_STATUS.reviewed;
}

// =========================================================
// CODE REVIEW SEVERITY
// =========================================================

const SEVERITY_CONFIG = Object.freeze({
    info: {
        label: "Ma’lumot",
        Icon: Info,
        color: "text-sky-700 dark:text-sky-400",
        background: "bg-sky-500/[0.04]",
        border: "border-l-sky-500",
    },

    suggestion: {
        label: "Taklif",
        Icon: Lightbulb,
        color: "text-violet-700 dark:text-violet-400",
        background: "bg-violet-500/[0.04]",
        border: "border-l-violet-500",
    },

    warning: {
        label: "Ogohlantirish",
        Icon: AlertTriangle,
        color: "text-amber-700 dark:text-amber-400",
        background: "bg-amber-500/[0.04]",
        border: "border-l-amber-500",
    },

    error: {
        label: "Xatolik",
        Icon: XCircle,
        color: "text-rose-700 dark:text-rose-400",
        background: "bg-rose-500/[0.04]",
        border: "border-l-rose-500",
    },

    praise: {
        label: "Maqtov",
        Icon: CheckCircle2,
        color: "text-emerald-700 dark:text-emerald-400",
        background: "bg-emerald-500/[0.04]",
        border: "border-l-emerald-500",
    },
});

const getSeverity = (severity) =>
    Object.prototype.hasOwnProperty.call(
        SEVERITY_CONFIG,
        severity
    )
        ? SEVERITY_CONFIG[severity]
        : SEVERITY_CONFIG.info;

// =========================================================
// MODAL HEADER
// =========================================================

const ResultModalHeader = memo(function ResultModalHeader({
    title,
    titleId,
    descriptionId,
    submittedAt,
    dateLabel,
    status,
    closeButtonRef,
    onClose,
}) {
    const StatusIcon = status.Icon;

    return (
        <header
            className="
                relative shrink-0
                border-b border-slate-200
                bg-white
                dark:border-[#293548]
                dark:bg-[#151e2c]
            "
        >
            <div
                aria-hidden="true"
                className={`h-[3px] ${status.accent}`}
            />

            <div className="flex min-w-0 items-start gap-3 p-3 sm:p-4">
                <div
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl border
                        border-cyan-500/20
                        bg-cyan-500/10
                        text-cyan-700
                        dark:text-cyan-400
                        sm:h-12 sm:w-12
                    "
                >
                    <FileCode2 size={23} strokeWidth={1.7} />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            font-mono text-[9px]
                            font-semibold tracking-wider
                            text-cyan-700 dark:text-cyan-400
                            sm:text-[10px]
                        "
                    >
                        FSOCIETY / RESULT INSPECTOR
                    </p>

                    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                        <h2
                            id={titleId}
                            className="
                                min-w-0 break-words
                                text-lg font-bold leading-tight
                                text-slate-900
                                dark:text-slate-100
                                sm:text-xl
                            "
                        >
                            {title}
                        </h2>

                        <span
                            className={`
                                inline-flex max-w-full
                                items-center gap-1.5
                                rounded-md px-2 py-1
                                text-[10px] font-semibold
                                ${status.color}
                                ${status.background}
                            `}
                        >
                            <StatusIcon
                                size={12}
                                className="shrink-0"
                                aria-hidden="true"
                            />

                            <span className="min-w-0 break-words">
                                {status.label}
                            </span>
                        </span>
                    </div>

                    <div
                        id={descriptionId}
                        className={`
                            mt-1.5 flex min-w-0
                            items-start gap-1.5
                            text-[11px] sm:text-xs
                            ${MUTED_CLASS}
                        `}
                    >
                        <CalendarDays
                            size={13}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        {dateLabel ? (
                            <time dateTime={submittedAt}>
                                {dateLabel}
                            </time>
                        ) : (
                            <span>Yuborilgan yechim tafsilotlari</span>
                        )}
                    </div>
                </div>

                <button
                    ref={closeButtonRef}
                    type="button"
                    title="Yopish"
                    aria-label="Natijalar modalini yopish"
                    onClick={onClose}
                    className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg text-slate-400
                        hover:bg-slate-100
                        hover:text-slate-700
                        dark:hover:bg-white/[0.06]
                        dark:hover:text-white
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                        transition-colors
                    "
                >
                    <X size={20} aria-hidden="true" />
                </button>
            </div>
        </header>
    );
});

// =========================================================
// MODAL SECTION HEADER
// =========================================================

const SectionHeader = memo(function SectionHeader({
    Icon,
    title,
    subtitle,
    children,
}) {
    return (
        <div
            className="
                flex min-w-0 flex-wrap
                items-center justify-between gap-2
            "
        >
            <div className="flex min-w-0 items-center gap-2">
                <Icon
                    size={17}
                    strokeWidth={1.8}
                    className="
                        shrink-0 text-cyan-600
                        dark:text-cyan-400
                    "
                    aria-hidden="true"
                />

                <div className="min-w-0">
                    <h3
                        className="
                            break-words text-xs font-bold
                            text-slate-800
                            dark:text-slate-100
                            sm:text-sm
                        "
                    >
                        {title}
                    </h3>

                    {subtitle && (
                        <p className={`mt-0.5 text-[11px] ${MUTED_CLASS}`}>
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>

            {children}
        </div>
    );
});

// =========================================================
// LOADING STATE
// =========================================================

const ResultLoading = memo(function ResultLoading({
    label = "Ma’lumotlar yuklanmoqda...",
}) {
    return (
        <div
            role="status"
            className={`
                ${PANEL_CLASS}
                flex min-w-0 items-center
                gap-3 p-3 sm:p-4
            `}
        >
            <Loader2
                size={20}
                className="
                    shrink-0 text-cyan-500
                    motion-safe:animate-spin
                "
                aria-hidden="true"
            />

            <p className={`text-xs ${MUTED_CLASS}`}>
                {label}
            </p>
        </div>
    );
});

// =========================================================
// ERROR STATE
// =========================================================

const ResultError = memo(function ResultError({
    error,
    onRetry,
}) {
    return (
        <div
            role="alert"
            className="
                min-w-0 space-y-2.5
                rounded-xl border
                border-rose-500/20
                bg-rose-500/[0.05]
                p-3 sm:p-4
            "
        >
            <div className="flex min-w-0 items-start gap-2">
                <AlertCircle
                    size={18}
                    className="
                        mt-0.5 shrink-0
                        text-rose-600 dark:text-rose-400
                    "
                    aria-hidden="true"
                />

                <p
                    className="
                        min-w-0 break-words text-xs
                        text-rose-700 dark:text-rose-300
                    "
                >
                    {getErrorMessage(error)}
                </p>
            </div>

            {typeof onRetry === "function" && (
                <button
                    type="button"
                    onClick={onRetry}
                    className={BUTTON_CLASS}
                >
                    <RefreshCw size={14} />
                    Qayta urinish
                </button>
            )}
        </div>
    );
});

// =========================================================
// RESULT METRIC
// =========================================================

const ResultMetric = memo(function ResultMetric({
    Icon,
    label,
    value,
    suffix,
    color,
    className = "",
}) {
    return (
        <div
            className={`
                min-w-0 rounded-lg
                bg-slate-50 p-2.5
                dark:bg-[#0e1623]
                sm:p-3
                ${className}
            `}
        >
            <dt
                className={`
                    flex min-w-0 items-center
                    gap-1.5 text-[11px]
                    font-medium
                    ${MUTED_CLASS}
                `}
            >
                <Icon
                    size={14}
                    className={`shrink-0 ${color}`}
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {label}
                </span>
            </dt>

            <dd
                className={`
                    mt-1.5 min-w-0 break-words
                    [overflow-wrap:anywhere]
                    text-xl font-bold
                    tabular-nums leading-tight
                    sm:text-2xl
                    ${color}
                `}
            >
                {value}

                {suffix && (
                    <span
                        className="
                            ml-0.5 text-xs font-semibold
                            text-slate-400
                        "
                    >
                        {suffix}
                    </span>
                )}
            </dd>
        </div>
    );
});

// =========================================================
// FINALIZED REVIEW SCOREBOARD
// =========================================================

const ReviewScoreboard = memo(function ReviewScoreboard({
    review,
    status,
    noteCount,
}) {
    const validScore = isValidScore(review.score);
    const Icon = status.Icon;

    return (
        <section
            aria-label="Urinishning baholash natijalari"
            className={`${PANEL_CLASS} space-y-3 p-3 sm:p-4`}
        >
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <div className={`flex min-w-0 items-center gap-2 ${status.color}`}>
                    <Icon size={18} className="shrink-0" />

                    <span className="min-w-0 break-words text-xs font-bold sm:text-sm">
                        {getText(review.decision_display) ||
                            status.label}
                    </span>
                </div>

                <span className={`text-[11px] ${MUTED_CLASS}`}>
                    Mentor qarori
                </span>
            </div>

            <dl
                className="
                    grid min-w-0 grid-cols-2 gap-2
                    min-[420px]:grid-cols-3
                "
            >
                <ResultMetric
                    Icon={Trophy}
                    label="Yakuniy baho"
                    value={validScore ? review.score : "—"}
                    suffix={validScore ? "/100" : ""}
                    color={status.color}
                />

                <ResultMetric
                    Icon={Coins}
                    label="FCoin mukofoti"
                    value={
                        isCount(review.reward_coins)
                            ? `+${formatCount(review.reward_coins)}`
                            : "—"
                    }
                    suffix={isCount(review.reward_coins) ? "FC" : ""}
                    color="text-amber-700 dark:text-amber-400"
                />

                <ResultMetric
                    Icon={MessageSquareText}
                    label="Mentor izohlari"
                    value={formatCount(noteCount)}
                    suffix="ta"
                    color="text-cyan-700 dark:text-cyan-400"
                    className="col-span-2 min-[420px]:col-span-1"
                />
            </dl>

            {validScore && (
                <div className="min-w-0">
                    <div className={`mb-1.5 flex justify-between gap-2 text-[10px] ${MUTED_CLASS}`}>
                        <span>Topshiriq natijasi</span>

                        <span className={`font-bold tabular-nums ${status.color}`}>
                            {review.score}%
                        </span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Mentor tomonidan berilgan baho"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={review.score}
                        className="
                            h-1.5 overflow-hidden
                            rounded-full bg-slate-200
                            dark:bg-[#293548]
                        "
                    >
                        <div
                            className={`h-full rounded-full ${status.accent}`}
                            style={{ width: `${review.score}%` }}
                        />
                    </div>
                </div>
            )}
        </section>
    );
});

// =========================================================
// PENDING REVIEW
// =========================================================

const PendingReview = memo(function PendingReview({
    onRetry,
}) {
    return (
        <section
            className="
                flex min-w-0 flex-wrap
                items-center gap-3 rounded-xl border
                border-cyan-500/15
                bg-cyan-500/[0.04]
                p-3 sm:p-4
            "
        >
            <div
                className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-lg bg-cyan-500/10
                    text-cyan-700 dark:text-cyan-400
                "
            >
                <Clock3 size={21} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
                <h3
                    className="
                        break-words text-xs font-bold
                        text-cyan-700 dark:text-cyan-300
                        sm:text-sm
                    "
                >
                    Mentor bahosi kutilmoqda
                </h3>

                <p className={`mt-1 text-[11px] leading-relaxed ${MUTED_CLASS}`}>
                    Ushbu urinish uchun yakuniy
                    baholash natijasi hali mavjud emas.
                </p>
            </div>

            <button
                type="button"
                onClick={onRetry}
                className={`${BUTTON_CLASS} w-full sm:w-auto`}
            >
                <RefreshCw size={14} />
                Tekshirish
            </button>
        </section>
    );
});

// =========================================================
// STUDENT NOTE
// =========================================================

const StudentNote = memo(function StudentNote({
    note,
}) {
    const message = getText(note);

    if (!message) {
        return null;
    }

    return (
        <section className={`${PANEL_CLASS} space-y-2.5 p-3`}>
            <SectionHeader
                Icon={MessageSquare}
                title="Sizning izohingiz"
            />

            <p className={MESSAGE_CLASS}>
                {message}
            </p>
        </section>
    );
});

// =========================================================
// IMMUTABLE SUBMITTED CODE
// =========================================================

const SubmittedCode = memo(function SubmittedCode({
    attempt,
    language,
}) {
    const lineCount = getSourceLineCount(attempt);

    const characterCount = isCount(attempt.character_count)
        ? attempt.character_count
        : Array.from(attempt.source_code).length;

    return (
        <section
            aria-label="Yuborilgan kod nusxasi"
            className="min-w-0 space-y-2.5"
        >
            <SectionHeader
                Icon={FileCode2}
                title="Yuborilgan kod"
            >
                <span
                    className="
                        inline-flex shrink-0
                        items-center gap-1
                        text-[10px] font-medium
                        text-emerald-700
                        dark:text-emerald-400
                    "
                >
                    <LockKeyhole size={12} />
                    Read only
                </span>
            </SectionHeader>

            <div className="min-w-0 max-w-full overflow-hidden">
                <AssignmentCodePreview
                    code={attempt.source_code}
                    language={language}
                    variant="code"
                    showLineNumbers
                    showStatusBar
                    className="!rounded-xl"
                />
            </div>

            <div
                className={`
                    flex min-w-0 flex-wrap
                    items-center gap-x-3 gap-y-1
                    px-0.5 font-mono
                    text-[10px] sm:text-[11px]
                    ${MUTED_CLASS}
                `}
            >
                {isCount(attempt.draft_revision) && (
                    <span>Rev. {attempt.draft_revision}</span>
                )}

                <span>{formatCount(lineCount)} qator</span>

                <span>{formatCount(characterCount)} belgi</span>
            </div>
        </section>
    );
});

// =========================================================
// MENTOR FINAL FEEDBACK
// =========================================================

const MentorFeedback = memo(function MentorFeedback({
    review,
    reviewDateLabel,
}) {
    const reviewer = getText(
        review.reviewer?.username
    ).replace(/^@+/, "");

    const feedback = getText(review.feedback);

    return (
        <section className={`${PANEL_CLASS} p-3 sm:p-4`}>
            <div className="flex min-w-0 items-start gap-2.5">
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <GraduationCap size={19} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3
                        className="
                            break-words text-xs font-bold
                            text-slate-800
                            dark:text-slate-100
                            sm:text-sm
                        "
                    >
                        Mentorning yakuniy fikri
                    </h3>

                    <div
                        className={`
                            mt-1 flex min-w-0 flex-wrap
                            gap-x-2 gap-y-1 text-[11px]
                            ${MUTED_CLASS}
                        `}
                    >
                        <span className="break-all">
                            {reviewer ? `@${reviewer}` : "Mentor"}
                        </span>

                        {reviewDateLabel && (
                            <time dateTime={review.reviewed_at}>
                                {reviewDateLabel}
                            </time>
                        )}
                    </div>
                </div>
            </div>

            <div
                className="
                    mt-3 border-t border-slate-200
                    pt-3 dark:border-[#293548]
                "
            >
                {feedback ? (
                    <p className={MESSAGE_CLASS}>
                        {feedback}
                    </p>
                ) : (
                    <p className={`text-xs italic ${MUTED_CLASS}`}>
                        Mentor umumiy fikr qoldirmagan.
                    </p>
                )}
            </div>
        </section>
    );
});

// =========================================================
// INDIVIDUAL CODE REVIEW NOTE
// =========================================================

const ReviewNoteCard = memo(function ReviewNoteCard({
    note,
}) {
    const config = getSeverity(note.severity);
    const Icon = config.Icon;

    const validStart =
        Number.isSafeInteger(note.start_line) &&
        note.start_line > 0;

    const validEnd =
        validStart &&
        Number.isSafeInteger(note.end_line) &&
        note.end_line >= note.start_line;

    const lineLabel =
        note.note_type === "line" && validStart
            ? validEnd && note.end_line !== note.start_line
                ? `${note.start_line}–${note.end_line}-qatorlar`
                : `${note.start_line}-qator`
            : "Umumiy izoh";

    return (
        <article
            className={`
                min-w-0 space-y-2
                rounded-lg border border-l-[3px]
                border-slate-200 p-2.5
                dark:border-t-[#293548]
                dark:border-r-[#293548]
                dark:border-b-[#293548]
                sm:p-3
                ${config.border}
                ${config.background}
            `}
        >
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between gap-2
                "
            >
                <div
                    className={`
                        flex min-w-0 items-center gap-1.5
                        text-[11px] font-bold
                        ${config.color}
                    `}
                >
                    <Icon
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span className="break-words">
                        {getText(note.severity_display) ||
                            config.label}
                    </span>
                </div>

                <span
                    className="
                        max-w-full break-words
                        rounded-md bg-slate-100
                        px-2 py-1 font-mono
                        text-[10px]
                        text-slate-500
                        dark:bg-white/[0.05]
                        dark:text-slate-400
                    "
                >
                    {lineLabel}
                </span>
            </div>

            <p className={MESSAGE_CLASS}>
                {getText(note.message)}
            </p>
        </article>
    );
});

// =========================================================
// CODE REVIEW NOTES
// =========================================================

const ReviewNotesList = memo(function ReviewNotesList({
    notes,
}) {
    if (!notes.length) {
        return null;
    }

    return (
        <section className="min-w-0 space-y-2.5">
            <SectionHeader
                Icon={MessageSquareText}
                title="Code Review izohlari"
            >
                <span
                    className="
                        rounded-md bg-cyan-500/10
                        px-2 py-1 font-mono text-[10px]
                        font-semibold
                        text-cyan-700 dark:text-cyan-400
                    "
                >
                    {formatCount(notes.length)} ta
                </span>
            </SectionHeader>

            <div className="min-w-0 space-y-2">
                {notes.map((note, index) => (
                    <ReviewNoteCard
                        key={`${note.id ?? "note"}-${index}`}
                        note={note}
                    />
                ))}
            </div>
        </section>
    );
});

// =========================================================
// ADAPTIVE RESULT CONTENT
// =========================================================

function ResultModalContent({
    attemptRequest,
    reviewRequest,
    reviewDateLabel,
    language,
    status,
}) {
    if (attemptRequest.loading) {
        return (
            <ResultLoading label="Yuborilgan kod yuklanmoqda..." />
        );
    }

    if (attemptRequest.failed) {
        return (
            <ResultError
                error={attemptRequest.error}
                onRetry={attemptRequest.retry}
            />
        );
    }

    if (!attemptRequest.loaded || !attemptRequest.data) {
        return null;
    }

    const attempt = attemptRequest.data;

    const review =
        reviewRequest.loaded &&
        isObject(reviewRequest.data)
            ? reviewRequest.data
            : null;

    const notes = Array.isArray(review?.notes)
        ? review.notes.filter(isObject)
        : [];

    const lineCount = getSourceLineCount(attempt);

    // Long code and a completed review benefit
    // from a two-column workspace.

    const useSplitLayout =
        Boolean(review) &&
        lineCount >= LONG_CODE_THRESHOLD;

    const feedbackClass =
        !useSplitLayout && notes.length > 0
            ? `
                grid grid-cols-1 min-w-0
                items-start gap-3
                lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]
            `
            : "min-w-0 space-y-3";

    return (
        <div className="min-w-0 space-y-3 sm:space-y-4">

            {/* REVIEW SUMMARY */}

            {review && (
                <ReviewScoreboard
                    review={review}
                    status={status}
                    noteCount={notes.length}
                />
            )}

            {/* REVIEW REQUEST STATES */}

            {reviewRequest.loading && (
                <ResultLoading
                    label="Mentor bahosi yuklanmoqda..."
                />
            )}

            {reviewRequest.failed && (
                <ResultError
                    error={reviewRequest.error}
                    onRetry={reviewRequest.retry}
                />
            )}

            {reviewRequest.loaded &&
                reviewRequest.data === null && (
                    <PendingReview
                        onRetry={reviewRequest.retry}
                    />
                )}

            {/* ADAPTIVE WORKSPACE */}

            <div
                className={`
                    grid min-w-0 grid-cols-1
                    items-start gap-3 sm:gap-4
                    ${useSplitLayout
                        ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
                        : ""}
                `}
            >
                <div className="min-w-0 space-y-3">
                    <SubmittedCode
                        attempt={attempt}
                        language={language}
                    />

                    <StudentNote
                        note={attempt.student_note}
                    />
                </div>

                {review && (
                    <div className={feedbackClass}>
                        <MentorFeedback
                            review={review}
                            reviewDateLabel={reviewDateLabel}
                        />

                        <ReviewNotesList notes={notes} />
                    </div>
                )}
            </div>
        </div>
    );
}

// =========================================================
// MODAL FOOTER
// =========================================================

const ResultModalFooter = memo(function ResultModalFooter({
    onClose,
}) {
    return (
        <footer
            className="
                shrink-0 border-t
                border-slate-200
                bg-slate-50 px-3 py-2.5
                dark:border-[#293548]
                dark:bg-[#151e2c]
                sm:px-4 sm:py-3
            "
        >
            <div
                className="
                    flex min-w-0 items-center
                    justify-between gap-2
                "
            >
                <div className="flex min-w-0 items-center gap-2">
                    <ShieldCheck
                        size={17}
                        className="shrink-0 text-emerald-500"
                        aria-hidden="true"
                    />

                    <div className="min-w-0">
                        <p
                            className="
                                text-[11px] font-semibold
                                text-slate-700
                                dark:text-slate-300
                            "
                        >
                            Shaxsiy natija
                        </p>

                        <p
                            className={`
                                hidden text-[10px]
                                sm:block ${MUTED_CLASS}
                            `}
                        >
                            Faqat o‘quvchi va mentor uchun
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <kbd
                        className="
                            hidden rounded-md border
                            border-slate-200 px-2 py-1
                            font-mono text-[10px]
                            text-slate-400
                            dark:border-[#344256]
                            sm:inline-block
                        "
                    >
                        ESC
                    </kbd>

                    <button
                        type="button"
                        onClick={onClose}
                        className={`${BUTTON_CLASS} min-w-[88px]`}
                    >
                        <X size={14} aria-hidden="true" />
                        Yopish
                    </button>
                </div>
            </div>
        </footer>
    );
});

// =========================================================
// MAIN RESULT INSPECTOR
// =========================================================

function AssignmentResultModal({
    title = "Yechim natijasi",
    submittedAt,
    dateLabel,
    reviewDateLabel,
    attemptRequest,
    reviewRequest,
    language,
    onClose,
}) {
    const dialogRef = useRef(null);
    const closeButtonRef = useRef(null);

    const titleId = useId();
    const descriptionId = useId();

    const status = getResultStatus(
        attemptRequest,
        reviewRequest
    );

    const hasReview =
        reviewRequest.loaded &&
        isObject(reviewRequest.data);

    const lineCount = getSourceLineCount(
        attemptRequest.data
    );

    // Modal width adapts to actual content.

    const widthClass =
        hasReview && lineCount >= LONG_CODE_THRESHOLD
            ? "max-w-[1120px]"
            : hasReview
                ? "max-w-[900px]"
                : "max-w-[760px]";

    // =====================================================
    // NATIVE DIALOG AND KEYBOARD FOCUS
    // =====================================================

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return undefined;
        }

        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        if (!dialog.open) {
            dialog.showModal();
        }

        // Prevent background page scrolling.

        document.body.style.overflow = "hidden";

        closeButtonRef.current?.focus({
            preventScroll: true,
        });

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus({
                    preventScroll: true,
                });
            }
        };
    }, []);

    // =====================================================
    // CLOSE HANDLERS
    // =====================================================

    const handleClose = () => {
        if (typeof onClose === "function") {
            onClose();
        }
    };

    const handleCancel = (event) => {
        event.preventDefault();
        handleClose();
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleCancel}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={
                attemptRequest.loading ||
                reviewRequest.loading
            }
            className={`
                m-auto min-w-0
                w-[calc(100%_-_16px)]
                sm:w-[calc(100%_-_40px)]

                max-h-[calc(100vh_-_16px)]
                supports-[height:100dvh]:max-h-[calc(100dvh_-_16px)]

                overflow-hidden rounded-xl
                border border-slate-200
                bg-slate-50 p-0
                text-slate-900 shadow-2xl

                dark:border-[#344256]
                dark:bg-[#0e1623]
                dark:text-slate-100

                backdrop:bg-[#020617]/75
                backdrop:backdrop-blur-sm

                sm:rounded-2xl

                ${widthClass}
            `}
        >
            <div
                className="
                    flex min-h-0 min-w-0 flex-col

                    max-h-[calc(100vh_-_18px)]
                    supports-[height:100dvh]:max-h-[calc(100dvh_-_18px)]
                "
            >
                <ResultModalHeader
                    title={title}
                    titleId={titleId}
                    descriptionId={descriptionId}
                    submittedAt={submittedAt}
                    dateLabel={dateLabel}
                    status={status}
                    closeButtonRef={closeButtonRef}
                    onClose={handleClose}
                />

                {/* ONLY THE CONTENT AREA SCROLLS */}

                <div
                    role="region"
                    aria-label="Yechim natijasi tafsilotlari"
                    tabIndex={0}
                    className="
                        min-h-0 min-w-0 flex-1
                        overflow-y-auto overflow-x-hidden
                        overscroll-contain
                        p-3 sm:p-4

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-inset
                        focus-visible:ring-cyan-500/30
                    "
                >
                    <ResultModalContent
                        attemptRequest={attemptRequest}
                        reviewRequest={reviewRequest}
                        reviewDateLabel={reviewDateLabel}
                        language={language}
                        status={status}
                    />
                </div>

                <ResultModalFooter
                    onClose={handleClose}
                />
            </div>
        </dialog>
    );
}

export default memo(AssignmentResultModal);