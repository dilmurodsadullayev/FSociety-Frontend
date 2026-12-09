// src/components/assignments/mentor/submissions/MentorSubmissionCard.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    ArrowUpRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Coins,
    FileCode2,
    GitPullRequest,
    Layers3,
    LockKeyhole,
    RotateCcw,
    Trophy,
    UserRound,
} from "lucide-react";

import {
    SUBMISSION_STATUS,
    normalizeAssignmentResourceId,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION CARD
// =========================================================

const REVIEW_BASE_PATH = "/assignments/mentor/submissions";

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
// SUBMISSION STATUS
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Tekshiruv kutilmoqda",
        action: "Tekshirish",
        Icon: Clock3,
        accent: "bg-amber-500",
        color: "text-amber-600 dark:text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
    },
    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",
        action: "Davom ettirish",
        Icon: GitPullRequest,
        accent: "bg-blue-500",
        color: "text-blue-600 dark:text-blue-400",
        background: "bg-blue-500/10",
        border: "border-blue-500/15",
    },
    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        action: "Natijani ko‘rish",
        Icon: CheckCircle2,
        accent: "bg-emerald-500",
        color: "text-emerald-600 dark:text-emerald-400",
        background: "bg-emerald-500/10",
        border: "border-emerald-500/15",
    },
    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",
        action: "Natijani ko‘rish",
        Icon: RotateCcw,
        accent: "bg-orange-500",
        color: "text-orange-600 dark:text-orange-400",
        background: "bg-orange-500/10",
        border: "border-orange-500/15",
    },
    [SUBMISSION_STATUS.DRAFT]: {
        label: "Qoralama",
        action: "Ko‘rish",
        Icon: FileCode2,
        accent: "bg-slate-400",
        color: "text-slate-500 dark:text-slate-400",
        background: "bg-slate-500/10",
        border: "border-slate-500/15",
    },
});

const UNKNOWN_STATUS = Object.freeze({
    label: "Holat aniqlanmagan",
    action: "Ko‘rish",
    Icon: Layers3,
    accent: "bg-slate-400",
    color: "text-slate-500 dark:text-slate-400",
    background: "bg-slate-500/10",
    border: "border-slate-500/15",
});

// =========================================================
// SHARED STYLES
// =========================================================

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const ACTION_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-2
    rounded-lg px-3 py-2
    text-center text-xs font-semibold
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500
    focus-visible:ring-offset-2
    dark:focus-visible:ring-offset-[#141c28]
    transition-colors
    motion-reduce:transition-none
`;

const STUDENT_IDENTITY_CLASS = `
    group/student flex min-w-0
    flex-[1_1_150px] items-center
    gap-2.5 rounded-lg
`;

// =========================================================
// VALIDATION HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const isCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const isValidScore = (value) =>
    Number.isInteger(value) && value >= 0 && value <= 100;

const getValidId = (value) => {
    try {
        const id = normalizeAssignmentResourceId(value);

        if (
            id.length > 19 ||
            (
                id.length === 19 &&
                id > "9223372036854775807"
            )
        ) {
            return null;
        }

        return id;
    } catch {
        return null;
    }
};

const getStatusConfig = (status) =>
    Object.prototype.hasOwnProperty.call(
        STATUS_CONFIG,
        status
    )
        ? STATUS_CONFIG[status]
        : UNKNOWN_STATUS;

// =========================================================
// STUDENT PROFILE ROUTE
// =========================================================

const getStudentProfileRoute = (value) => {
    const username = getText(value);

    if (
        !username ||
        username === "." ||
        username === ".." ||
        !/^[\p{L}\p{N}_.@+-]+$/u.test(username)
    ) {
        return null;
    }

    return `/${encodeURIComponent(username)}/profile`;
};

// =========================================================
// DATE FORMAT
// =========================================================

function formatSubmissionDate(value) {
    if (typeof value !== "string" || !value.trim()) {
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

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) return null;

    return {
        label:
            `${Number(parts.day)}-${month}, ` +
            `${parts.year}-yil, ` +
            `${parts.hour}:${parts.minute}`,
        dateTime: date.toISOString(),
    };
}

// =========================================================
// STUDENT INFORMATION
// =========================================================

function getStudentInformation(student) {
    const firstName = getText(student?.first_name);
    const lastName = getText(student?.last_name);
    const rawUsername = getText(student?.username);

    const username = rawUsername.replace(/^@+/, "");

    const fullName =
        [firstName, lastName]
            .filter(Boolean)
            .join(" ") ||
        username ||
        "O‘quvchi";

    const initials = fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => Array.from(part)[0] || "")
        .join("")
        .toUpperCase();

    return {
        fullName,
        username,
        initials,
        profileRoute: getStudentProfileRoute(rawUsername),
    };
}

// =========================================================
// STATUS BADGE
// =========================================================

const SubmissionStatusBadge = memo(
    function SubmissionStatusBadge({ config }) {
        const Icon = config.Icon;

        return (
            <span
                className={`
                    inline-flex max-w-full min-w-0
                    items-center gap-1.5
                    rounded-md border px-2 py-1
                    text-[10px] font-semibold
                    ${config.color}
                    ${config.background}
                    ${config.border}
                `}
            >
                <Icon
                    size={12}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {config.label}
                </span>
            </span>
        );
    }
);

// =========================================================
// STUDENT INITIALS AVATAR
// =========================================================

const StudentAvatar = memo(function StudentAvatar({
    initials,
    statusConfig,
}) {
    return (
        <span
            aria-hidden="true"
            className={`
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl border
                text-xs font-bold
                select-none

                ${statusConfig.background}
                ${statusConfig.color}
                ${statusConfig.border}

                group-hover/student:ring-2
                group-hover/student:ring-violet-500/30

                transition-shadow
                motion-reduce:transition-none
            `}
        >
            {initials || (
                <UserRound
                    size={19}
                    strokeWidth={1.8}
                />
            )}
        </span>
    );
});

// =========================================================
// CLICKABLE STUDENT PROFILE
// =========================================================

const StudentIdentity = memo(function StudentIdentity({
    information,
    statusConfig,
}) {
    const {
        fullName,
        username,
        initials,
        profileRoute,
    } = information;

    const content = (
        <>
            <StudentAvatar
                initials={initials}
                statusConfig={statusConfig}
            />

            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                    <h3
                        title={fullName}
                        className="
                            min-w-0 truncate
                            text-sm font-bold
                            text-slate-900
                            dark:text-slate-100

                            group-hover/student:text-violet-600
                            dark:group-hover/student:text-violet-400

                            transition-colors
                            motion-reduce:transition-none
                        "
                    >
                        {fullName}
                    </h3>

                    {profileRoute && (
                        <ArrowUpRight
                            size={13}
                            strokeWidth={1.8}
                            className="
                                shrink-0 text-slate-400

                                group-hover/student:text-violet-500
                                dark:group-hover/student:text-violet-400

                                transition-colors
                                motion-reduce:transition-none
                            "
                            aria-hidden="true"
                        />
                    )}
                </div>

                <p
                    title={username}
                    className={`
                        mt-0.5 min-w-0 truncate
                        text-[11px]
                        ${MUTED_CLASS}

                        group-hover/student:text-violet-500
                        dark:group-hover/student:text-violet-400

                        transition-colors
                        motion-reduce:transition-none
                    `}
                >
                    {username
                        ? `@${username}`
                        : "O‘quvchi"}
                </p>
            </div>
        </>
    );

    // No profile link when the username is missing or invalid.

    if (!profileRoute) {
        return (
            <div className={STUDENT_IDENTITY_CLASS}>
                {content}
            </div>
        );
    }

    return (
        <Link
            to={profileRoute}
            title={`${fullName} profilini ko‘rish`}
            aria-label={`${fullName} profilini ko‘rish`}
            className={`
                ${STUDENT_IDENTITY_CLASS}
                cursor-pointer

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-violet-500
                focus-visible:ring-offset-2
                dark:focus-visible:ring-offset-[#141c28]
            `}
        >
            {content}
        </Link>
    );
});

// =========================================================
// STUDENT HEADER
// =========================================================

const SubmissionStudentHeader = memo(
    function SubmissionStudentHeader({
        student,
        statusConfig,
    }) {
        const information = getStudentInformation(student);

        return (
            <header
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between
                    gap-x-3 gap-y-2
                "
            >
                <StudentIdentity
                    information={information}
                    statusConfig={statusConfig}
                />

                <SubmissionStatusBadge
                    config={statusConfig}
                />
            </header>
        );
    }
);

// =========================================================
// ASSIGNMENT INFORMATION
// =========================================================

const SubmissionAssignment = memo(
    function SubmissionAssignment({
        assignment,
        submissionId,
    }) {
        const title =
            getText(assignment?.title) ||
            "Topshiriq nomi mavjud emas";

        return (
            <section
                className="
                    flex min-w-0 items-start gap-2.5
                    rounded-lg border
                    border-slate-200/80 bg-slate-50
                    p-2.5
                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]
                "
            >
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg bg-violet-500/10
                        text-violet-600
                        dark:text-violet-400
                    "
                >
                    <FileCode2
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                        <span
                            className="
                                font-mono text-[9px]
                                font-semibold tracking-wider
                                text-violet-600
                                dark:text-violet-400
                            "
                        >
                            TOPSHIRIQ
                        </span>

                        {submissionId && (
                            <span
                                title={`Yechim ID: ${submissionId}`}
                                className={`
                                    min-w-0 truncate
                                    font-mono text-[10px]
                                    ${MUTED_CLASS}
                                `}
                            >
                                #{submissionId}
                            </span>
                        )}
                    </div>

                    <h4
                        title={title}
                        className="
                            mt-1 line-clamp-2 min-w-0
                            break-words
                            [overflow-wrap:anywhere]
                            text-xs font-semibold
                            leading-relaxed
                            text-slate-800
                            dark:text-slate-200
                            sm:text-sm
                        "
                    >
                        {title}
                    </h4>
                </div>
            </section>
        );
    }
);

// =========================================================
// SUBMISSION METADATA
// =========================================================

const SubmissionMetadata = memo(
    function SubmissionMetadata({
        attemptCount,
        submittedAt,
    }) {
        const date = formatSubmissionDate(submittedAt);

        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center gap-x-3 gap-y-1.5
                    text-[11px]
                "
            >
                <span
                    className={`
                        inline-flex min-w-0
                        items-center gap-1.5
                        ${MUTED_CLASS}
                    `}
                >
                    <Layers3
                        size={14}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <span>
                        {isCount(attemptCount)
                            ? `${NUMBER_FORMATTER.format(attemptCount)} ta urinish`
                            : "Urinishlar: —"}
                    </span>
                </span>

                <span
                    className={`
                        inline-flex min-w-0
                        items-start gap-1.5
                        ${MUTED_CLASS}
                    `}
                >
                    <CalendarClock
                        size={14}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />

                    {date ? (
                        <time
                            dateTime={date.dateTime}
                            className="
                                min-w-0 break-words
                                tabular-nums
                            "
                        >
                            {date.label}
                        </time>
                    ) : (
                        <span>Sana mavjud emas</span>
                    )}
                </span>
            </div>
        );
    }
);

// =========================================================
// FINAL RESULT STATISTICS
// =========================================================

const SubmissionResultSummary = memo(
    function SubmissionResultSummary({
        score,
        awardedCoins,
        isRewarded,
    }) {
        const hasScore = isValidScore(score);

        const hasReward =
            isRewarded === true &&
            isCount(awardedCoins);

        if (!hasScore && !hasReward) {
            return null;
        }

        return (
            <dl
                className={`
                    grid min-w-0 gap-2
                    ${hasScore && hasReward
                        ? "grid-cols-2"
                        : "grid-cols-1"}
                `}
            >
                {hasScore && (
                    <div
                        className="
                            flex min-w-0 items-center
                            gap-2 rounded-lg border
                            border-emerald-500/10
                            bg-emerald-500/[0.05]
                            p-2
                        "
                    >
                        <Trophy
                            size={17}
                            className="
                                shrink-0 text-emerald-600
                                dark:text-emerald-400
                            "
                            aria-hidden="true"
                        />

                        <div className="min-w-0">
                            <dt className={`text-[10px] ${MUTED_CLASS}`}>
                                Yakuniy baho
                            </dt>

                            <dd
                                className="
                                    break-words text-sm
                                    font-bold tabular-nums
                                    text-emerald-600
                                    dark:text-emerald-400
                                "
                            >
                                {score}

                                <span className="text-[10px]">
                                    /100
                                </span>
                            </dd>
                        </div>
                    </div>
                )}

                {hasReward && (
                    <div
                        className="
                            flex min-w-0 items-center
                            gap-2 rounded-lg border
                            border-amber-500/10
                            bg-amber-500/[0.05]
                            p-2
                        "
                    >
                        <Coins
                            size={17}
                            className="
                                shrink-0 text-amber-600
                                dark:text-amber-400
                            "
                            aria-hidden="true"
                        />

                        <div className="min-w-0">
                            <dt className={`text-[10px] ${MUTED_CLASS}`}>
                                Berilgan mukofot
                            </dt>

                            <dd
                                className="
                                    break-words
                                    [overflow-wrap:anywhere]
                                    text-sm font-bold
                                    tabular-nums
                                    text-amber-600
                                    dark:text-amber-400
                                "
                            >
                                +{NUMBER_FORMATTER.format(awardedCoins)}

                                <span className="ml-1 text-[10px]">
                                    FC
                                </span>
                            </dd>
                        </div>
                    </div>
                )}
            </dl>
        );
    }
);

// =========================================================
// CARD FOOTER
// =========================================================

const SubmissionCardFooter = memo(
    function SubmissionCardFooter({
        submissionId,
        statusConfig,
        disabled,
        readOnly,
        reviewBasePath,
    }) {
        const canOpen =
            Boolean(submissionId) &&
            !disabled;

        const buttonClass = `
            ${ACTION_CLASS}
            w-full min-[380px]:w-auto

            ${readOnly
                ? `
                    border border-violet-500/20
                    bg-violet-500/10
                    text-violet-700
                    hover:bg-violet-500/15
                    dark:text-violet-300
                `
                : `
                    bg-violet-600 text-white
                    hover:bg-violet-700
                `}
        `;

        const content = (
            <>
                <span className="min-w-0 break-words">
                    {statusConfig.action}
                </span>

                <ArrowRight
                    size={15}
                    className="shrink-0"
                    aria-hidden="true"
                />
            </>
        );

        return (
            <footer
                className="
                    mt-auto min-w-0
                    border-t border-slate-200/80
                    bg-slate-50/70
                    px-3 py-2.5
                    dark:border-white/[0.07]
                    dark:bg-[#101720]
                "
            >
                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center justify-between gap-2
                    "
                >
                    <span
                        className={`
                            inline-flex min-w-0
                            items-center gap-1.5
                            text-[10px]
                            ${MUTED_CLASS}
                        `}
                    >
                        <LockKeyhole
                            size={13}
                            className="shrink-0 text-emerald-500"
                            aria-hidden="true"
                        />

                        <span>Shaxsiy yechim</span>
                    </span>

                    {canOpen ? (
                        <Link
                            to={`${reviewBasePath}/${submissionId}`}
                            className={buttonClass}
                        >
                            {content}
                        </Link>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className={`
                                ${buttonClass}
                                cursor-not-allowed opacity-50
                            `}
                        >
                            {content}
                        </button>
                    )}
                </div>
            </footer>
        );
    }
);

// =========================================================
// MAIN SUBMISSION CARD
// =========================================================

function MentorSubmissionCard({
    submission,
    disabled = false,
    reviewBasePath = REVIEW_BASE_PATH,
    className = "",
}) {
    if (
        !submission ||
        typeof submission !== "object" ||
        Array.isArray(submission)
    ) {
        return null;
    }

    const submissionId = getValidId(submission.id);

    const statusConfig = getStatusConfig(
        submission.status
    );

    const canReview =
        submission.status === SUBMISSION_STATUS.SUBMITTED ||
        submission.status === SUBMISSION_STATUS.UNDER_REVIEW;

    const canOpen =
        canReview ||
        submission.status === SUBMISSION_STATUS.ACCEPTED ||
        submission.status === SUBMISSION_STATUS.CHANGES_REQUESTED;

    return (
        <article
            className={`
                group relative isolate
                flex h-full w-full min-w-0 flex-col
                overflow-hidden rounded-xl border

                border-slate-200/90
                bg-white shadow-sm
                hover:border-violet-400/50
                hover:shadow-md

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95
                dark:hover:border-violet-400/25

                transition-[border-color,box-shadow]
                duration-200
                motion-reduce:transition-none

                ${className}
            `}
        >
            {/* STATUS ACCENT */}

            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute
                    inset-x-0 top-0 h-[2px]
                    ${statusConfig.accent}
                `}
            />

            {/* COMPACT CARD CONTENT */}

            <div className="min-w-0 space-y-2.5 p-3">
                <SubmissionStudentHeader
                    student={submission.student}
                    statusConfig={statusConfig}
                />

                <SubmissionAssignment
                    assignment={submission.assignment}
                    submissionId={submissionId}
                />

                <SubmissionMetadata
                    attemptCount={submission.attempt_count}
                    submittedAt={submission.last_submitted_at}
                />

                <SubmissionResultSummary
                    score={submission.final_score}
                    awardedCoins={submission.awarded_coins}
                    isRewarded={submission.is_rewarded}
                />
            </div>

            {/* REVIEW ACTION */}

            <SubmissionCardFooter
                submissionId={submissionId}
                statusConfig={statusConfig}
                disabled={disabled || !canOpen}
                readOnly={!canReview}
                reviewBasePath={reviewBasePath}
            />
        </article>
    );
}

export default memo(MentorSubmissionCard);