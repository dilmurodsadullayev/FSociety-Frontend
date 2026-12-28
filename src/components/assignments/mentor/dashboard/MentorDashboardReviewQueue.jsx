// src/components/assignments/mentor/dashboard/MentorDashboardReviewQueue.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ClipboardCheck,
    CheckCircle2,
    Clock3,
    FileCode2,
    ArrowRight,
    ArrowUpRight,
    RefreshCw,
    AlertCircle,
    UserRound,
    Layers,
} from "lucide-react";

// ============================================================
// FSOCIETY — MENTOR DASHBOARD REVIEW QUEUE
// ============================================================
//
// Responsibilities:
//
// - Display pending student submissions
// - Show student information
// - Navigate to student profiles
// - Navigate to assignment details
// - Navigate to mentor review workspace
// - Display attempt count and submission date
// - Preserve backend queue ordering
// - Dark / Light mode
// - Responsive design
// - Loading, refreshing, error and empty states
//
// Moderation operations are handled by the existing
// mentor review workspace.
//
// ============================================================


// ============================================================
// ROUTES
// ============================================================

const REVIEW_QUEUE_ROUTE =
    "/assignments/mentor/submissions";

const getSubmissionRoute = (submissionId) =>
    `${REVIEW_QUEUE_ROUTE}/${encodeURIComponent(
        String(submissionId)
    )}`;

const getAssignmentRoute = (slug) =>
    `/assignments/${encodeURIComponent(slug)}`;

const getProfileRoute = (username) =>
    `/${encodeURIComponent(username)}/profile`;


// ============================================================
// STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden
    rounded-2xl border border-slate-200/80
    bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-slate-950/90
    dark:shadow-none
`;

const ITEM_CLASS = `
    min-w-0 rounded-xl
    border border-slate-200/80
    bg-slate-50/60 p-3.5
    transition-colors
    hover:border-slate-300
    hover:bg-slate-50
    dark:border-white/[0.06]
    dark:bg-white/[0.025]
    dark:hover:border-white/[0.12]
    dark:hover:bg-white/[0.04]
`;

const PRIMARY_BUTTON_CLASS = `
    inline-flex shrink-0 items-center
    justify-center gap-1.5
    rounded-lg bg-violet-600
    px-3 py-2.5 text-xs
    font-semibold text-white
    transition-colors
    hover:bg-violet-700
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500/50
    dark:bg-violet-600
    dark:hover:bg-violet-500
`;

const SECONDARY_BUTTON_CLASS = `
    inline-flex w-full items-center
    justify-center gap-2
    rounded-xl border border-slate-200
    bg-slate-50 px-4 py-3
    text-xs font-semibold text-slate-700
    transition-colors
    hover:border-violet-300
    hover:bg-violet-50
    hover:text-violet-600
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500/40
    disabled:cursor-not-allowed
    disabled:opacity-50
    dark:border-white/10
    dark:bg-white/[0.03]
    dark:text-slate-300
    dark:hover:border-violet-500/30
    dark:hover:bg-violet-500/10
    dark:hover:text-violet-300
`;


// ============================================================
// CONSTANTS
// ============================================================

const EMPTY_ARRAY = Object.freeze([]);

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const DATE_FORMATTER = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }
);


// ============================================================
// STATUS CONFIGURATION
// ============================================================

const STATUS_CONFIG = Object.freeze({
    submitted: {
        label: "Yangi yechim",

        dotClass: "bg-amber-500",

        className: `
            border-amber-200
            bg-amber-50
            text-amber-700
            dark:border-amber-500/20
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },

    under_review: {
        label: "Tekshirilmoqda",

        dotClass: "bg-sky-500",

        className: `
            border-sky-200
            bg-sky-50
            text-sky-700
            dark:border-sky-500/20
            dark:bg-sky-500/10
            dark:text-sky-400
        `,
    },
});

const UNKNOWN_STATUS_CONFIG = Object.freeze({
    label: "Holat noma’lum",

    dotClass: "bg-slate-400",

    className: `
        border-slate-200
        bg-slate-100
        text-slate-600
        dark:border-white/10
        dark:bg-white/[0.05]
        dark:text-slate-400
    `,
});


// ============================================================
// AVATAR COLOR CONFIGURATION
// ============================================================

const AVATAR_STYLES = Object.freeze([
    `
        bg-cyan-100 text-cyan-700
        dark:bg-cyan-500/15
        dark:text-cyan-300
    `,
    `
        bg-violet-100 text-violet-700
        dark:bg-violet-500/15
        dark:text-violet-300
    `,
    `
        bg-emerald-100 text-emerald-700
        dark:bg-emerald-500/15
        dark:text-emerald-300
    `,
    `
        bg-amber-100 text-amber-700
        dark:bg-amber-500/15
        dark:text-amber-300
    `,
    `
        bg-sky-100 text-sky-700
        dark:bg-sky-500/15
        dark:text-sky-300
    `,
    `
        bg-rose-100 text-rose-700
        dark:bg-rose-500/15
        dark:text-rose-300
    `,
]);


// ============================================================
// HELPERS
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const isValidId = (value) =>
    (
        Number.isSafeInteger(value) &&
        value > 0
    ) ||
    (
        typeof value === "string" &&
        /^\d+$/.test(value) &&
        /[1-9]/.test(value)
    );

const formatNumber = (value) =>
    isValidCount(value)
        ? NUMBER_FORMATTER.format(value)
        : "—";


// ============================================================
// STUDENT HELPERS
// ============================================================

const getStudentName = (student) => {
    const firstName = normalizeText(
        student?.first_name
    );

    const lastName = normalizeText(
        student?.last_name
    );

    const fullName = [
        firstName,
        lastName,
    ].filter(Boolean).join(" ");

    return (
        fullName ||
        normalizeText(student?.username) ||
        "O‘quvchi"
    );
};

const getStudentInitials = (student) => {
    const firstName = normalizeText(
        student?.first_name
    );

    const lastName = normalizeText(
        student?.last_name
    );

    const username = normalizeText(
        student?.username
    );

    const names = [
        firstName,
        lastName,
    ].filter(Boolean);

    if (names.length) {

        return names
            .map(
                (name) =>
                    Array.from(name)[0] || ""
            )
            .join("")
            .toLocaleUpperCase();

    }

    if (username) {

        return Array.from(username)
            .slice(0, 2)
            .join("")
            .toLocaleUpperCase();

    }

    return "";
};

const getAvatarStyle = (student) => {
    const value = String(
        student?.id ??
        student?.username ??
        ""
    );

    const hash = Array.from(value).reduce(
        (total, character) =>
            (
                total +
                character.codePointAt(0)
            ) % AVATAR_STYLES.length,
        0
    );

    return AVATAR_STYLES[hash];
};


// ============================================================
// DATE HELPERS
// ============================================================

const formatSubmissionDate = (value) => {
    if (typeof value !== "string" || !value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return DATE_FORMATTER.format(date);
};


// ============================================================
// QUEUE HELPERS
// ============================================================

const getQueueItems = (reviewQueue) => {
    if (!Array.isArray(reviewQueue)) {
        return EMPTY_ARRAY;
    }

    return reviewQueue.filter(
        (item) =>
            Boolean(item) &&
            isValidId(item.submission_id)
    );
};

const getErrorMessage = (error) => {
    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error;
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return "Tekshiruv navbatini yuklab bo‘lmadi.";
};


// ============================================================
// SAFE NAVIGATION LINK
// ============================================================
//
// Disabled navigation is rendered as plain text.
//
// No disabled Link with an active destination.
//
// ============================================================

const QueueLink = ({
    to,
    disabled = false,
    className = "",
    children,
    title,
    ariaLabel,
}) => {
    if (!to || disabled) {

        return (
            <span
                title={title}
                className={cn(
                    className,

                    disabled &&
                        "pointer-events-none opacity-50"
                )}
                aria-disabled={
                    disabled ? true : undefined
                }
            >
                {children}
            </span>
        );

    }

    return (
        <Link
            to={to}
            title={title}
            aria-label={ariaLabel}
            className={className}
        >
            {children}
        </Link>
    );
};


// ============================================================
// QUEUE HEADER
// ============================================================

const ReviewQueueHeader = memo(
    function ReviewQueueHeader({
        pendingCount,
        refreshing,
    }) {
        const hasPendingCount =
            isValidCount(pendingCount);

        return (
            <div className="
                flex flex-wrap items-center
                justify-between gap-3
            ">
                <div className="
                    flex min-w-0 items-center gap-3
                ">
                    <div className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl bg-violet-100
                        text-violet-600
                        dark:bg-violet-500/10
                        dark:text-violet-400
                    ">
                        <ClipboardCheck size={21} />
                    </div>

                    <div className="min-w-0">

                        <h2 className="
                            text-base font-bold
                            text-slate-900
                            dark:text-white
                        ">
                            Tekshiruv navbati
                        </h2>

                        <p className="
                            mt-1 text-xs
                            text-slate-500
                            dark:text-slate-400
                        ">
                            Javobingizni kutayotgan yechimlar
                        </p>

                    </div>
                </div>

                <div className="
                    flex shrink-0 items-center gap-2
                ">
                    {refreshing && (
                        <RefreshCw
                            size={14}
                            className="
                                animate-spin
                                text-violet-500
                            "
                            aria-label="Yangilanmoqda"
                        />
                    )}

                    {hasPendingCount && (
                        <span
                            className={cn(
                                `
                                    inline-flex items-center
                                    gap-1.5 rounded-lg border
                                    px-2.5 py-1.5
                                    text-xs font-bold
                                    tabular-nums
                                `,
                                pendingCount > 0
                                    ? `
                                        border-amber-200
                                        bg-amber-50
                                        text-amber-700
                                        dark:border-amber-500/20
                                        dark:bg-amber-500/10
                                        dark:text-amber-400
                                    `
                                    : `
                                        border-emerald-200
                                        bg-emerald-50
                                        text-emerald-700
                                        dark:border-emerald-500/20
                                        dark:bg-emerald-500/10
                                        dark:text-emerald-400
                                    `
                            )}
                        >
                            <span
                                className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    pendingCount > 0
                                        ? "bg-amber-500"
                                        : "bg-emerald-500"
                                )}
                            />

                            {formatNumber(pendingCount)} ta

                        </span>
                    )}
                </div>
            </div>
        );
    }
);


// ============================================================
// SUBMISSION STATUS BADGE
// ============================================================

const ReviewStatusBadge = memo(
    function ReviewStatusBadge({
        status,
    }) {
        const config = Object.prototype.hasOwnProperty.call(
            STATUS_CONFIG,
            status
        )
            ? STATUS_CONFIG[status]
            : UNKNOWN_STATUS_CONFIG;

        return (
            <span
                className={cn(
                    `
                        inline-flex shrink-0
                        items-center gap-1.5
                        whitespace-nowrap
                        rounded-lg border
                        px-2 py-1
                        text-[10px] font-semibold
                    `,
                    config.className
                )}
            >
                <span
                    className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        config.dotClass
                    )}
                />

                {config.label}
            </span>
        );
    }
);


// ============================================================
// STUDENT AVATAR
// ============================================================
//
// The current overview endpoint returns basic user
// information, not avatar URLs.
//
// Initials are displayed instead of invented image URLs.
//
// ============================================================

const StudentAvatar = memo(
    function StudentAvatar({
        student,
    }) {
        const initials = getStudentInitials(student);

        return (
            <div
                className={cn(
                    `
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl
                        text-xs font-bold
                    `,
                    getAvatarStyle(student)
                )}
                aria-hidden="true"
            >
                {initials || (
                    <UserRound size={19} />
                )}
            </div>
        );
    }
);


// ============================================================
// STUDENT INFORMATION
// ============================================================

const ReviewStudentInfo = memo(
    function ReviewStudentInfo({
        student,
        status,
        disabled,
    }) {
        const username = normalizeText(
            student?.username
        );

        const name = getStudentName(student);

        const profileRoute = username
            ? getProfileRoute(username)
            : null;

        return (
            <div className="
                flex flex-wrap items-center
                justify-between gap-2
            ">
                <QueueLink
                    to={profileRoute}
                    disabled={disabled}
                    title={`${name} — profil`}
                    className="
                        group flex min-w-0 flex-1
                        items-center gap-2.5
                        rounded-lg outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500/40
                    "
                >
                    <StudentAvatar
                        student={student}
                    />

                    <div className="min-w-0">

                        <div className="
                            flex min-w-0 items-center gap-1
                        ">
                            <span className="
                                truncate text-sm font-bold
                                text-slate-800
                                transition-colors
                                group-hover:text-violet-600
                                dark:text-slate-100
                                dark:group-hover:text-violet-400
                            ">
                                {name}
                            </span>

                            {profileRoute && (
                                <ArrowUpRight
                                    size={12}
                                    className="
                                        shrink-0
                                        text-slate-400
                                    "
                                    aria-hidden="true"
                                />
                            )}
                        </div>

                        {username && (
                            <p className="
                                mt-0.5 truncate
                                text-[11px]
                                text-slate-500
                                dark:text-slate-400
                            ">
                                @{username}
                            </p>
                        )}

                    </div>
                </QueueLink>

                <ReviewStatusBadge
                    status={status}
                />
            </div>
        );
    }
);


// ============================================================
// ASSIGNMENT INFORMATION
// ============================================================

const ReviewAssignmentInfo = memo(
    function ReviewAssignmentInfo({
        assignment,
        disabled,
    }) {
        const title = normalizeText(
            assignment?.title
        ) || "Topshiriq";

        const slug = normalizeText(
            assignment?.slug
        );

        const assignmentRoute = slug
            ? getAssignmentRoute(slug)
            : null;

        return (
            <div className="
                flex min-w-0 items-center gap-2
                rounded-lg border border-slate-200/70
                bg-white/70 px-3 py-2.5
                dark:border-white/[0.06]
                dark:bg-slate-950/40
            ">
                <FileCode2
                    size={16}
                    className="
                        shrink-0 text-cyan-600
                        dark:text-cyan-400
                    "
                />

                <QueueLink
                    to={assignmentRoute}
                    disabled={disabled}
                    title={title}
                    className="
                        min-w-0 flex-1 truncate
                        text-xs font-semibold
                        text-slate-700
                        transition-colors
                        hover:text-cyan-600
                        dark:text-slate-300
                        dark:hover:text-cyan-400
                    "
                >
                    {title}
                </QueueLink>

                {assignmentRoute && (
                    <ArrowUpRight
                        size={12}
                        className="
                            shrink-0 text-slate-400
                        "
                        aria-hidden="true"
                    />
                )}
            </div>
        );
    }
);


// ============================================================
// SUBMISSION METADATA
// ============================================================

const ReviewSubmissionMeta = memo(
    function ReviewSubmissionMeta({
        attemptCount,
        submittedAt,
    }) {
        const formattedDate =
            formatSubmissionDate(submittedAt);

        const hasAttemptCount =
            isValidCount(attemptCount) &&
            attemptCount > 0;

        return (
            <div className="
                min-w-0 space-y-1.5
            ">
                {formattedDate && (
                    <div className="
                        flex items-center gap-1.5
                        text-[11px] text-slate-500
                        dark:text-slate-400
                    ">
                        <Clock3
                            size={13}
                            className="shrink-0"
                        />

                        <time
                            dateTime={submittedAt}
                            className="leading-5"
                        >
                            {formattedDate}
                        </time>
                    </div>
                )}

                {hasAttemptCount && (
                    <div className="
                        flex items-center gap-1.5
                        text-[11px] text-slate-500
                        dark:text-slate-400
                    ">
                        <Layers
                            size={13}
                            className="shrink-0"
                        />

                        <span>
                            {formatNumber(attemptCount)}-urinish
                        </span>
                    </div>
                )}
            </div>
        );
    }
);


// ============================================================
// REVIEW QUEUE ITEM
// ============================================================

const ReviewQueueItem = memo(
    function ReviewQueueItem({
        item,
        disabled,
    }) {
        const submissionRoute = getSubmissionRoute(
            item.submission_id
        );

        const studentName = getStudentName(
            item.student
        );

        return (
            <article className={ITEM_CLASS}>

                <ReviewStudentInfo
                    student={item.student}
                    status={item.status}
                    disabled={disabled}
                />

                <div className="mt-3">

                    <ReviewAssignmentInfo
                        assignment={item.assignment}
                        disabled={disabled}
                    />

                </div>

                <div className="
                    mt-3 flex flex-wrap items-center
                    justify-between gap-3
                ">
                    <ReviewSubmissionMeta
                        attemptCount={item.attempt_count}
                        submittedAt={
                            item.last_submitted_at
                        }
                    />

                    <QueueLink
                        to={submissionRoute}
                        disabled={disabled}
                        className={cn(
                            PRIMARY_BUTTON_CLASS,
                            "max-[360px]:w-full"
                        )}
                        ariaLabel={
                            `${studentName} yechimini tekshirish`
                        }
                    >
                        Tekshirish

                        <ArrowUpRight
                            size={14}
                            aria-hidden="true"
                        />

                    </QueueLink>
                </div>
            </article>
        );
    }
);


// ============================================================
// REVIEW QUEUE SKELETON ITEM
// ============================================================

const ReviewQueueSkeletonItem = memo(
    function ReviewQueueSkeletonItem() {
        return (
            <div
                className={cn(
                    ITEM_CLASS,
                    "animate-pulse"
                )}
                aria-hidden="true"
            >
                <div className="
                    flex items-center gap-3
                ">
                    <div className="
                        h-10 w-10 shrink-0
                        rounded-xl bg-slate-200
                        dark:bg-white/[0.07]
                    " />

                    <div className="
                        min-w-0 flex-1 space-y-2
                    ">
                        <div className="
                            h-3.5 w-28 max-w-full
                            rounded bg-slate-200
                            dark:bg-white/[0.07]
                        " />

                        <div className="
                            h-2.5 w-20 max-w-full
                            rounded bg-slate-100
                            dark:bg-white/[0.04]
                        " />
                    </div>

                    <div className="
                        h-6 w-20 shrink-0
                        rounded-lg bg-slate-200
                        dark:bg-white/[0.06]
                    " />

                </div>

                <div className="
                    mt-3 h-9 rounded-lg
                    bg-slate-200/70
                    dark:bg-white/[0.04]
                " />

                <div className="
                    mt-3 flex items-center
                    justify-between gap-3
                ">
                    <div className="space-y-2">

                        <div className="
                            h-2.5 w-24 rounded
                            bg-slate-200
                            dark:bg-white/[0.06]
                        " />

                        <div className="
                            h-2.5 w-16 rounded
                            bg-slate-100
                            dark:bg-white/[0.04]
                        " />

                    </div>

                    <div className="
                        h-9 w-24 rounded-lg
                        bg-slate-200
                        dark:bg-white/[0.07]
                    " />

                </div>
            </div>
        );
    }
);


// ============================================================
// REVIEW QUEUE SKELETON
// ============================================================

export const MentorDashboardReviewQueueSkeleton = memo(
    function MentorDashboardReviewQueueSkeleton({
        count = 3,
    }) {
        const size = Number.isSafeInteger(count)
            ? Math.min(5, Math.max(1, count))
            : 3;

        return (
            <div
                className="space-y-3"
                role="status"
                aria-label="Tekshiruv navbati yuklanmoqda"
            >
                {Array.from(
                    {
                        length: size,
                    },
                    (_, index) => (
                        <ReviewQueueSkeletonItem
                            key={index}
                        />
                    )
                )}
            </div>
        );
    }
);


// ============================================================
// REVIEW QUEUE ERROR STATE
// ============================================================

const ReviewQueueError = memo(
    function ReviewQueueError({
        error,
        disabled,
        onRetry,
        compact = false,
    }) {
        return (
            <div
                role="alert"
                className={cn(
                    `
                        rounded-xl
                        border border-rose-200
                        bg-rose-50
                        dark:border-rose-500/20
                        dark:bg-rose-500/[0.06]
                    `,
                    compact
                        ? "p-3"
                        : "px-5 py-8 text-center"
                )}
            >
                <AlertCircle
                    size={compact ? 18 : 26}
                    className={cn(
                        "text-rose-500",
                        compact
                            ? "mb-2"
                            : "mx-auto mb-3"
                    )}
                />

                <h3 className="
                    text-sm font-bold
                    text-rose-700
                    dark:text-rose-400
                ">
                    Ma’lumotlarni yuklashda xatolik
                </h3>

                <p className="
                    mt-2 text-xs leading-5
                    text-rose-600
                    dark:text-rose-300/80
                ">
                    {getErrorMessage(error)}
                </p>

                {typeof onRetry === "function" && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onRetry}
                        className="
                            mt-4 inline-flex
                            items-center justify-center
                            gap-2 rounded-lg
                            bg-rose-100 px-4 py-2
                            text-xs font-semibold
                            text-rose-700
                            transition-colors
                            hover:bg-rose-200
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:bg-rose-500/10
                            dark:text-rose-300
                            dark:hover:bg-rose-500/20
                        "
                    >
                        <RefreshCw size={14} />

                        Qayta urinish
                    </button>
                )}
            </div>
        );
    }
);


// ============================================================
// EMPTY STATE
// ============================================================

const ReviewQueueEmpty = memo(
    function ReviewQueueEmpty({
        pendingCount,
    }) {
        const isQueueComplete =
            pendingCount === 0;

        return (
            <div className="
                flex min-h-[260px] flex-col
                items-center justify-center
                rounded-xl border border-dashed
                border-slate-200 px-6 py-8
                text-center
                dark:border-white/10
            ">
                <div
                    className={cn(
                        `
                            relative mb-4 flex h-16 w-16
                            items-center justify-center
                            rounded-2xl
                        `,
                        isQueueComplete
                            ? `
                                bg-emerald-50
                                text-emerald-600
                                dark:bg-emerald-500/10
                                dark:text-emerald-400
                            `
                            : `
                                bg-slate-100
                                text-slate-400
                                dark:bg-white/[0.05]
                                dark:text-slate-500
                            `
                    )}
                >
                    {isQueueComplete ? (
                        <CheckCircle2 size={30} />
                    ) : (
                        <ClipboardCheck size={30} />
                    )}
                </div>

                <h3 className="
                    text-sm font-bold
                    text-slate-800
                    dark:text-slate-100
                ">
                    {isQueueComplete
                        ? "Barcha yechimlar tekshirilgan!"
                        : "Navbatda yechimlar ko‘rinmayapti"}
                </h3>

                <p className="
                    mt-2 max-w-xs text-xs
                    leading-6 text-slate-500
                    dark:text-slate-400
                ">
                    {isQueueComplete
                        ? `
                            Hozircha tekshirishni
                            kutayotgan yangi yechimlar yo‘q.
                        `
                        : `
                            Yechimlar mavjud bo‘lganda
                            ular shu yerda ko‘rsatiladi.
                        `}
                </p>
            </div>
        );
    }
);


// ============================================================
// QUEUE FOOTER
// ============================================================

const ReviewQueueFooter = memo(
    function ReviewQueueFooter({
        visibleCount,
        pendingCount,
        disabled,
        onOpenQueue,
    }) {
        const hasPendingCount =
            isValidCount(pendingCount);

        const showSummary =
            visibleCount > 0 && hasPendingCount;

        return (
            <div className="
                space-y-3 border-t
                border-slate-100 pt-4
                dark:border-white/[0.06]
            ">
                {showSummary && (
                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-2
                        text-[11px] text-slate-500
                        dark:text-slate-400
                    ">
                        <span>
                            Ko‘rsatilmoqda:{" "}

                            <strong className="
                                font-semibold
                                text-slate-700
                                dark:text-slate-300
                            ">
                                {formatNumber(visibleCount)}
                            </strong>
                        </span>

                        <span>
                            Jami:{" "}

                            <strong className="
                                font-semibold
                                text-slate-700
                                dark:text-slate-300
                            ">
                                {formatNumber(pendingCount)}
                            </strong>
                        </span>
                    </div>
                )}

                {typeof onOpenQueue === "function" ? (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onOpenQueue}
                        className={
                            SECONDARY_BUTTON_CLASS
                        }
                    >
                        Barcha yechimlarni ko‘rish

                        <ArrowRight size={15} />
                    </button>
                ) : (
                    <QueueLink
                        to={REVIEW_QUEUE_ROUTE}
                        disabled={disabled}
                        className={
                            SECONDARY_BUTTON_CLASS
                        }
                    >
                        Barcha yechimlarni ko‘rish

                        <ArrowRight size={15} />

                    </QueueLink>
                )}
            </div>
        );
    }
);


// ============================================================
// MAIN COMPONENT
// ============================================================

const MentorDashboardReviewQueue = ({
    reviewQueue = null,

    pendingCount = null,

    loading = false,

    refreshing = false,

    error = null,

    disabled = false,

    onRetry,

    onOpenQueue,

    className = "",
}) => {
    // ========================================================
    // DERIVED STATE
    // ========================================================

    const items = getQueueItems(reviewQueue);

    const hasItems = items.length > 0;

    const hasLoadedQueue =
        Array.isArray(reviewQueue);

    const initialLoading =
        loading && !hasItems;

    const isRefreshing =
        refreshing || (loading && hasItems);

    const interactionDisabled =
        disabled || initialLoading;


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            className={cn(
                PANEL_CLASS,

                "p-4 sm:p-5",

                className
            )}
            aria-label="Yechimlarni tekshirish navbati"
            aria-busy={loading || refreshing}
        >
            <ReviewQueueHeader
                pendingCount={pendingCount}
                refreshing={isRefreshing}
            />

            <div className="mt-5 space-y-4">

                {initialLoading ? (
                    <MentorDashboardReviewQueueSkeleton />
                ) : error && !hasItems ? (
                    <ReviewQueueError
                        error={error}
                        disabled={interactionDisabled}
                        onRetry={onRetry}
                    />
                ) : (
                    <>
                        {error && (
                            <ReviewQueueError
                                error={error}
                                onRetry={onRetry}
                                disabled={
                                    disabled ||
                                    isRefreshing
                                }
                                compact
                            />
                        )}

                        {hasItems ? (
                            <div
                                role="list"
                                className="space-y-3"
                            >
                                {items.map((item) => (
                                    <div
                                        key={item.submission_id}
                                        role="listitem"
                                    >
                                        <ReviewQueueItem
                                            item={item}
                                            disabled={
                                                interactionDisabled
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ReviewQueueEmpty
                                pendingCount={
                                    hasLoadedQueue
                                        ? pendingCount
                                        : null
                                }
                            />
                        )}
                    </>
                )}

                <ReviewQueueFooter
                    visibleCount={items.length}
                    pendingCount={pendingCount}
                    disabled={interactionDisabled}
                    onOpenQueue={onOpenQueue}
                />

            </div>
        </section>
    );
};


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardReviewQueue);