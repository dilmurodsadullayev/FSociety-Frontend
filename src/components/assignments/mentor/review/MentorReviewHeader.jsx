// src/components/assignments/mentor/review/MentorReviewHeader.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Coins,
    FileCode2,
    GitPullRequest,
    Layers3,
    RefreshCw,
    RotateCcw,
    Trophy,
    UserRound,
} from "lucide-react";

import {
    SUBMISSION_STATUS,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR REVIEW HEADER
// =========================================================

const QUEUE_ROUTE = "/assignments/mentor/submissions";

// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Yuborilgan",
        icon: Clock3,
        className: `
            border-amber-500/20
            bg-amber-500/10
            text-amber-700
            dark:text-amber-400
        `,
    },

    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",
        icon: GitPullRequest,
        className: `
            border-blue-500/20
            bg-blue-500/10
            text-blue-700
            dark:text-blue-400
        `,
    },

    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",
        icon: RotateCcw,
        className: `
            border-orange-500/20
            bg-orange-500/10
            text-orange-700
            dark:text-orange-400
        `,
    },

    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        icon: CheckCircle2,
        className: `
            border-emerald-500/20
            bg-emerald-500/10
            text-emerald-700
            dark:text-emerald-400
        `,
    },
});

const DEFAULT_STATUS = {
    label: "Noma’lum holat",
    icon: FileCode2,
    className: `
        border-slate-500/20
        bg-slate-500/10
        text-slate-600
        dark:text-slate-400
    `,
};

// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({
    easy: {
        label: "Oson",
        className: "text-emerald-600 dark:text-emerald-400",
    },

    medium: {
        label: "O‘rta",
        className: "text-amber-600 dark:text-amber-400",
    },

    hard: {
        label: "Qiyin",
        className: "text-rose-600 dark:text-rose-400",
    },
});

const DEFAULT_DIFFICULTY = {
    label: "Belgilanmagan",
    className: "text-slate-500 dark:text-slate-400",
};

// =========================================================
// FORMATTERS
// =========================================================

const numberFormatter = new Intl.NumberFormat("uz-UZ");

const MONTHS = [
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
];

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-2
    rounded-lg border px-3 py-2

    border-slate-200
    bg-white
    text-xs font-semibold
    text-slate-600

    transition-colors duration-150

    hover:border-violet-400
    hover:bg-violet-50
    hover:text-violet-600

    dark:border-white/10
    dark:bg-white/[0.04]
    dark:text-slate-300
    dark:hover:bg-violet-500/10
    dark:hover:text-violet-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getConfig = (config, key, fallback) =>
    Object.prototype.hasOwnProperty.call(config, key)
        ? config[key]
        : fallback;

const isValidNumber = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const formatNumber = (value) =>
    isValidNumber(value)
        ? numberFormatter.format(value)
        : "—";

const getStudentName = (student) => {
    const fullName = [
        getText(student?.first_name),
        getText(student?.last_name),
    ].filter(Boolean).join(" ");

    return (
        fullName ||
        getText(student?.username) ||
        "O‘quvchi"
    );
};

const getInitials = (name) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => Array.from(word)[0])
        .join("")
        .toUpperCase() || "U";

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "—";
    }

    const parts = Object.fromEntries(
        dateFormatter.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) return "—";

    return (
        `${Number(parts.day)}-${month}, ` +
        `${parts.year}-yil, ${parts.hour}:${parts.minute}`
    );
};

// =========================================================
// REVIEW METRIC
// =========================================================

const ReviewMetric = memo(function ReviewMetric({
    icon: Icon,
    label,
    value,
    iconClassName = "",
    valueClassName = "",
    description,
}) {
    return (
        <div
            className="
                flex min-w-0 items-start gap-2
                px-3 py-3
                sm:items-center sm:gap-3
                sm:px-4
            "
        >
            <div
                className={`
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-lg

                    sm:h-9 sm:w-9

                    ${iconClassName ||
                        `
                            bg-slate-100
                            text-slate-500

                            dark:bg-white/[0.05]
                            dark:text-slate-400
                        `
                    }
                `}
            >
                <Icon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0 flex-1">
                <dt
                    className="
                        break-words text-[11px]
                        font-medium leading-snug

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {label}
                </dt>

                <dd
                    className={`
                        mt-0.5 break-words
                        text-xs font-bold leading-snug
                        sm:text-sm

                        ${valueClassName ||
                            "text-slate-800 dark:text-slate-100"
                        }
                    `}
                >
                    {value}
                </dd>

                {description && (
                    <dd
                        className="
                            mt-1 break-words text-[11px]
                            leading-snug text-emerald-600
                            dark:text-emerald-400
                        "
                    >
                        {description}
                    </dd>
                )}
            </div>
        </div>
    );
});

// =========================================================
// REVIEW STATUS BADGE
// =========================================================

const ReviewStatusBadge = memo(function ReviewStatusBadge({
    status,
    display,
}) {
    const config = getConfig(
        STATUS_CONFIG,
        status,
        DEFAULT_STATUS
    );

    const Icon = config.icon;

    return (
        <span
            className={`
                inline-flex min-w-0 max-w-full
                items-center gap-1.5

                rounded-lg border
                px-2.5 py-1.5

                text-[11px] font-semibold

                ${config.className}
            `}
        >
            <Icon
                size={13}
                strokeWidth={2}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {getText(display) || config.label}
            </span>
        </span>
    );
});

// =========================================================
// HEADER NAVIGATION
// =========================================================

const ReviewNavigation = memo(function ReviewNavigation({
    refreshing,
    onRefresh,
}) {
    return (
        <div
            className="
                flex min-w-0 flex-wrap
                items-center justify-between gap-2
            "
        >
            <Link
                to={QUEUE_ROUTE}
                className="
                    inline-flex min-h-[40px] min-w-0
                    max-w-full items-center gap-2
                    rounded-lg px-1

                    text-xs font-semibold
                    text-slate-600

                    transition-colors
                    hover:text-violet-600

                    dark:text-slate-400
                    dark:hover:text-violet-300

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-violet-500
                "
            >
                <ArrowLeft
                    size={15}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="break-words">
                    Yechimlar markaziga qaytish
                </span>
            </Link>

            {typeof onRefresh === "function" && (
                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={refreshing}
                    aria-busy={refreshing}
                    className={BUTTON_CLASS}
                >
                    <RefreshCw
                        size={14}
                        aria-hidden="true"
                        className={`
                            shrink-0
                            ${refreshing
                                ? "motion-safe:animate-spin"
                                : ""
                            }
                        `}
                    />

                    <span>
                        {refreshing
                            ? "Yangilanmoqda..."
                            : "Yangilash"
                        }
                    </span>
                </button>
            )}
        </div>
    );
});

// =========================================================
// ASSIGNMENT IDENTITY
// =========================================================

const ReviewAssignmentIdentity = memo(
    function ReviewAssignmentIdentity({
        submissionId,
        title,
        difficulty,
        status,
        statusDisplay,
    }) {
        return (
            <div className="min-w-0">

                {/* TITLE AND STATUS */}

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-start justify-between gap-3
                    "
                >
                    <div
                        className="
                            flex min-w-0 flex-1
                            items-center gap-3
                        "
                    >
                        <div
                            className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center

                                rounded-xl border
                                border-violet-500/20

                                bg-violet-500/10
                                text-violet-600

                                dark:text-violet-300

                                sm:h-11 sm:w-11
                            "
                        >
                            <GitPullRequest
                                size={22}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    font-mono text-[10px]
                                    font-semibold
                                    tracking-wider

                                    text-violet-600
                                    dark:text-violet-400
                                "
                            >
                                FSOCIETY / CODE REVIEW
                            </p>

                            <h1
                                className="
                                    mt-0.5
                                    break-words
                                    text-lg font-bold
                                    leading-tight
                                    tracking-tight

                                    text-slate-900
                                    dark:text-slate-100

                                    sm:text-xl
                                "
                            >
                                {title}
                            </h1>
                        </div>
                    </div>

                    <ReviewStatusBadge
                        status={status}
                        display={statusDisplay}
                    />
                </div>

                {/* ASSIGNMENT METADATA */}

                <div
                    className="
                        mt-2 flex min-w-0 flex-wrap
                        items-center gap-x-2 gap-y-1

                        text-[11px] font-medium

                        text-slate-500
                        dark:text-slate-400

                        sm:pl-[56px]
                    "
                >
                    <span className="break-all">
                        Yechim #{submissionId}
                    </span>

                    <span
                        aria-hidden="true"
                        className="
                            h-1 w-1 shrink-0
                            rounded-full bg-slate-400
                        "
                    />

                    <span
                        className={`
                            inline-flex items-center
                            gap-1.5 font-semibold
                            ${difficulty.className}
                        `}
                    >
                        <span
                            aria-hidden="true"
                            className="
                                h-1.5 w-1.5 shrink-0
                                rounded-full bg-current
                            "
                        />

                        {difficulty.label}
                    </span>
                </div>
            </div>
        );
    }
);

// =========================================================
// STUDENT INFORMATION
// =========================================================

const ReviewStudentIdentity = memo(
    function ReviewStudentIdentity({
        name,
        username,
    }) {
        return (
            <div
                className="
                    flex min-w-0 items-center gap-2.5
                "
            >
                <div
                    aria-hidden="true"
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center

                        rounded-xl border
                        border-violet-500/15

                        bg-violet-500/10
                        text-xs font-bold

                        text-violet-700
                        dark:text-violet-300
                    "
                >
                    {getInitials(name)}
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            flex items-center gap-1
                            text-[10px] font-medium

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        <UserRound
                            size={11}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        O‘quvchi
                    </p>

                    <div
                        className="
                            mt-0.5 flex min-w-0 flex-wrap
                            items-baseline gap-x-2 gap-y-0.5
                        "
                    >
                        <span
                            className="
                                break-words text-xs
                                font-bold

                                text-slate-800
                                dark:text-slate-100

                                sm:text-sm
                            "
                        >
                            {name}
                        </span>

                        {username && (
                            <span
                                className="
                                    break-all text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                @{username}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    }
);

// =========================================================
// SUBMISSION DATE
// =========================================================

const ReviewSubmissionDate = memo(
    function ReviewSubmissionDate({
        submittedAt,
    }) {
        return (
            <div
                className="
                    flex min-w-0 items-center gap-2.5
                "
            >
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center

                        rounded-xl

                        bg-slate-100
                        text-slate-500

                        dark:bg-white/[0.05]
                        dark:text-violet-400
                    "
                >
                    <CalendarClock
                        size={17}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0">
                    <p
                        className="
                            text-[10px] font-medium

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Oxirgi yuborilgan vaqt
                    </p>

                    <p
                        className="
                            mt-0.5 break-words
                            text-xs font-semibold

                            text-slate-700
                            dark:text-slate-200
                        "
                    >
                        {formatDate(submittedAt)}
                    </p>
                </div>
            </div>
        );
    }
);

// =========================================================
// MAIN REVIEW HEADER
// =========================================================

function MentorReviewHeader({
    submission,
    refreshing = false,
    onRefresh,
}) {
    if (
        !submission ||
        typeof submission !== "object" ||
        Array.isArray(submission)
    ) {
        return null;
    }

    const assignment = submission.assignment;
    const student = submission.student;

    const studentName = getStudentName(student);

    const username = getText(student?.username)
        .replace(/^@+/, "");

    const assignmentTitle =
        getText(assignment?.title) ||
        "Nomsiz topshiriq";

    const difficulty = getConfig(
        DIFFICULTY_CONFIG,
        assignment?.difficulty,
        DEFAULT_DIFFICULTY
    );

    const remainingAttempts =
        submission.remaining_attempts === null
            ? "Cheklanmagan"
            : formatNumber(
                submission.remaining_attempts
            );

    const reward = isValidNumber(
        assignment?.reward_coins
    )
        ? `${formatNumber(assignment.reward_coins)} FC`
        : "—";

    const finalScore =
        isValidNumber(submission.final_score) &&
        submission.final_score <= 100
            ? `${submission.final_score}/100`
            : "Baholanmagan";

    const awardedCoins = isValidNumber(
        submission.awarded_coins
    )
        ? `${formatNumber(submission.awarded_coins)} FC`
        : "—";

    const accepted =
        submission.status === SUBMISSION_STATUS.ACCEPTED;

    return (
        <header className="w-full min-w-0 space-y-2">

            {/* =============================================
                NAVIGATION
            ============================================= */}

            <ReviewNavigation
                refreshing={refreshing}
                onRefresh={onRefresh}
            />

            {/* =============================================
                COMPACT HEADER PANEL
            ============================================= */}

            <div
                className="
                    relative min-w-0 overflow-hidden

                    rounded-xl border

                    border-slate-200/90
                    bg-white
                    shadow-sm

                    dark:border-white/[0.09]
                    dark:bg-[#141b28]

                    sm:rounded-2xl
                "
            >
                {/* ACCENT LINE */}

                <div
                    aria-hidden="true"
                    className="
                        absolute inset-x-0 top-0
                        h-px

                        bg-gradient-to-r
                        from-transparent
                        via-violet-500/50
                        to-transparent
                    "
                />

                {/* =========================================
                    TOP INFORMATION
                ========================================= */}

                <div
                    className="
                        grid min-w-0 grid-cols-1 gap-3
                        px-3 py-3

                        sm:px-4

                        xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]
                        xl:items-center
                        xl:gap-5
                    "
                >
                    <ReviewAssignmentIdentity
                        submissionId={submission.id}
                        title={assignmentTitle}
                        difficulty={difficulty}
                        status={submission.status}
                        statusDisplay={
                            submission.status_display
                        }
                    />

                    {/* STUDENT AND DATE */}

                    <div
                        className="
                            grid min-w-0 grid-cols-1 gap-3

                            border-t border-slate-200/80
                            pt-3

                            dark:border-white/[0.07]

                            sm:grid-cols-2
                            sm:items-center

                            xl:border-l xl:border-t-0
                            xl:pl-4 xl:pt-0
                        "
                    >
                        <ReviewStudentIdentity
                            name={studentName}
                            username={username}
                        />

                        <ReviewSubmissionDate
                            submittedAt={
                                submission.last_submitted_at
                            }
                        />
                    </div>
                </div>

                {/* =========================================
                    COMPACT METRICS
                ========================================= */}

                <dl
                    className="
                        grid min-w-0 grid-cols-2
                        gap-px

                        border-t border-slate-200/80
                        bg-slate-200/80

                        dark:border-white/[0.07]
                        dark:bg-white/[0.07]

                        md:grid-cols-4
                    "
                >
                    {/* ATTEMPT COUNT */}

                    <div
                        className="
                            min-w-0
                            bg-slate-50
                            dark:bg-[#111824]
                        "
                    >
                        <ReviewMetric
                            icon={Layers3}
                            label="Urinishlar"
                            value={formatNumber(
                                submission.attempt_count
                            )}
                            iconClassName="
                                bg-violet-500/10
                                text-violet-600
                                dark:text-violet-400
                            "
                        />
                    </div>

                    {/* REMAINING ATTEMPTS */}

                    <div
                        className="
                            min-w-0
                            bg-slate-50
                            dark:bg-[#111824]
                        "
                    >
                        <ReviewMetric
                            icon={RotateCcw}
                            label="Qolgan urinishlar"
                            value={remainingAttempts}
                        />
                    </div>

                    {/* REWARD */}

                    <div
                        className="
                            min-w-0
                            bg-slate-50
                            dark:bg-[#111824]
                        "
                    >
                        <ReviewMetric
                            icon={Coins}
                            label="Maksimal mukofot"
                            value={reward}
                            iconClassName="
                                bg-amber-500/10
                                text-amber-600
                                dark:text-amber-400
                            "
                            valueClassName="
                                text-amber-600
                                dark:text-amber-400
                            "
                            description={
                                accepted
                                    ? `Berilgan: ${awardedCoins}`
                                    : undefined
                            }
                        />
                    </div>

                    {/* FINAL SCORE */}

                    <div
                        className="
                            min-w-0
                            bg-slate-50
                            dark:bg-[#111824]
                        "
                    >
                        <ReviewMetric
                            icon={Trophy}
                            label="Yakuniy baho"
                            value={finalScore}
                            iconClassName={
                                accepted
                                    ? `
                                        bg-emerald-500/10
                                        text-emerald-600
                                        dark:text-emerald-400
                                    `
                                    : `
                                        bg-violet-500/10
                                        text-violet-600
                                        dark:text-violet-400
                                    `
                            }
                            valueClassName={
                                accepted
                                    ? `
                                        text-emerald-600
                                        dark:text-emerald-400
                                    `
                                    : ""
                            }
                        />
                    </div>
                </dl>
            </div>
        </header>
    );
}

export default memo(MentorReviewHeader);