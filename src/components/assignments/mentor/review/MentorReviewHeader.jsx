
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

const STATUS_CONFIG = Object.freeze({
    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Yuborilgan",
        icon: Clock3,
        className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    },
    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",
        icon: GitPullRequest,
        className: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    },
    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",
        icon: RotateCcw,
        className: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
    },
    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        icon: CheckCircle2,
        className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    },
});

const DEFAULT_STATUS = {
    label: "Noma’lum holat",
    icon: FileCode2,
    className: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
};

const DIFFICULTY_LABELS = {
    easy: "Oson",
    medium: "O‘rta",
    hard: "Qiyin",
};

const numberFormatter = new Intl.NumberFormat("uz-UZ");

const MONTHS = [
    "yanvar", "fevral", "mart", "aprel",
    "may", "iyun", "iyul", "avgust",
    "sentabr", "oktabr", "noyabr", "dekabr",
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

const BUTTON_CLASS = `
    inline-flex min-h-[38px] items-center justify-center
    gap-2 rounded-xl border px-3 py-2
    border-slate-200 bg-white
    text-xs font-semibold text-slate-600
    hover:border-violet-400 hover:text-violet-600
    dark:border-white/10 dark:bg-white/[0.035]
    dark:text-slate-300 dark:hover:text-violet-300
    focus-visible:outline-none focus-visible:ring-2
    focus-visible:ring-violet-500
    disabled:cursor-not-allowed disabled:opacity-50
    transition-colors motion-reduce:transition-none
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

    return fullName ||
        getText(student?.username) ||
        "O‘quvchi";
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

    return `${Number(parts.day)}-${month}, ` +
        `${parts.year}-yil, ${parts.hour}:${parts.minute}`;
};

// =========================================================
// REVIEW METRIC
// =========================================================

const ReviewMetric = memo(function ReviewMetric({
    icon: Icon,
    label,
    value,
    valueClassName = "",
}) {
    return (
        <div
            className="
                min-w-0 rounded-xl border p-3
                border-slate-200/80 bg-slate-50/80
                dark:border-white/[0.06]
                dark:bg-white/[0.025]
            "
        >
            <div
                className="
                    flex items-center gap-2
                    text-[11px] font-medium
                    text-slate-500 dark:text-slate-400
                "
            >
                <Icon size={14} aria-hidden="true" />
                {label}
            </div>

            <p
                className={`
                    mt-2 break-words text-sm font-bold
                    ${valueClassName ||
                    "text-slate-800 dark:text-slate-100"}
                `}
            >
                {value}
            </p>
        </div>
    );
});

// =========================================================
// STATUS BADGE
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
                inline-flex max-w-full items-center gap-1.5
                rounded-full px-3 py-1.5
                text-xs font-semibold
                ${config.className}
            `}
        >
            <Icon
                size={14}
                className="shrink-0"
                aria-hidden="true"
            />

            {getText(display) || config.label}
        </span>
    );
});

// =========================================================
// MAIN HEADER
// =========================================================

function MentorReviewHeader({
    submission,
    refreshing = false,
    onRefresh,
}) {
    if (!submission || typeof submission !== "object") {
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
        DIFFICULTY_LABELS,
        assignment?.difficulty,
        "Belgilanmagan"
    );

    const remainingAttempts =
        submission.remaining_attempts === null
            ? "Cheklanmagan"
            : formatNumber(submission.remaining_attempts);

    const reward = isValidNumber(assignment?.reward_coins)
        ? `${formatNumber(assignment.reward_coins)} FC`
        : "—";

    const finalScore =
        isValidNumber(submission.final_score) &&
        submission.final_score <= 100
            ? `${submission.final_score}/100`
            : "Baholanmagan";

    const awardedCoins = isValidNumber(submission.awarded_coins)
        ? `${formatNumber(submission.awarded_coins)} FC`
        : "—";

    const accepted =
        submission.status === SUBMISSION_STATUS.ACCEPTED;

    return (
        <header className="min-w-0 space-y-3">

            {/* BACK NAVIGATION */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-3
                "
            >
                <Link
                    to={QUEUE_ROUTE}
                    className="
                        inline-flex items-center gap-2
                        text-xs font-medium
                        text-slate-500 hover:text-violet-600
                        dark:text-slate-400
                        dark:hover:text-violet-300
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                    "
                >
                    <ArrowLeft size={15} />
                    Yechimlar markaziga qaytish
                </Link>

                {typeof onRefresh === "function" && (
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={refreshing}
                        className={BUTTON_CLASS}
                    >
                        <RefreshCw
                            size={15}
                            className={
                                refreshing
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Yangilash
                    </button>
                )}
            </div>

            {/* HEADER PANEL */}

            <div
                className="
                    relative isolate overflow-hidden
                    rounded-2xl border p-4 sm:p-5
                    border-slate-200/90 bg-white/95 shadow-sm
                    dark:border-white/[0.08]
                    dark:bg-[#141b28]/95
                "
            >
                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -right-20 -top-24 -z-10
                        h-64 w-64 rounded-full
                        bg-violet-500/10 blur-3xl
                    "
                />

                {/* ASSIGNMENT TITLE */}

                <div
                    className="
                        flex min-w-0 flex-wrap items-start
                        justify-between gap-4
                    "
                >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div
                            className="
                                flex h-12 w-12 shrink-0
                                items-center justify-center
                                rounded-2xl border
                                border-violet-300/40
                                bg-violet-500/10 text-violet-600
                                dark:border-violet-400/20
                                dark:text-violet-300
                                sm:h-14 sm:w-14
                            "
                        >
                            <GitPullRequest
                                size={26}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div className="min-w-0">
                            <p
                                className="
                                    font-mono text-[10px]
                                    font-semibold tracking-wider
                                    text-violet-600 dark:text-violet-400
                                "
                            >
                                FSOCIETY / CODE REVIEW
                            </p>

                            <h1
                                className="
                                    mt-1 break-words text-xl
                                    font-bold tracking-tight
                                    text-slate-900 dark:text-slate-100
                                    sm:text-2xl
                                "
                            >
                                {assignmentTitle}
                            </h1>

                            <div
                                className="
                                    mt-1.5 flex flex-wrap
                                    items-center gap-2 text-xs
                                    text-slate-500 dark:text-slate-400
                                "
                            >
                                <span>Yechim #{submission.id}</span>
                                <span aria-hidden="true">·</span>
                                <span>{difficulty}</span>
                            </div>
                        </div>
                    </div>

                    <ReviewStatusBadge
                        status={submission.status}
                        display={submission.status_display}
                    />
                </div>

                {/* STUDENT INFORMATION */}

                <div
                    className="
                        mt-4 flex min-w-0 flex-wrap
                        items-center justify-between gap-4
                        border-t border-slate-200/80 pt-4
                        dark:border-white/[0.06]
                    "
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div
                            aria-hidden="true"
                            className="
                                flex h-11 w-11 shrink-0
                                items-center justify-center
                                rounded-full
                                bg-violet-500/15
                                text-sm font-bold text-violet-700
                                dark:text-violet-300
                            "
                        >
                            {getInitials(studentName)}
                        </div>

                        <div className="min-w-0">
                            <p
                                className="
                                    flex items-center gap-1
                                    text-[10px] font-medium
                                    text-slate-500 dark:text-slate-400
                                "
                            >
                                <UserRound size={12} />
                                O‘quvchi
                            </p>

                            <p
                                className="
                                    mt-0.5 break-words
                                    text-sm font-bold
                                    text-slate-900 dark:text-slate-100
                                "
                            >
                                {studentName}
                            </p>

                            {username && (
                                <p
                                    className="
                                        break-all text-xs
                                        text-slate-500 dark:text-slate-400
                                    "
                                >
                                    @{username}
                                </p>
                            )}
                        </div>
                    </div>

                    <div
                        className="
                            flex min-w-0 items-center gap-2
                            text-xs text-slate-500
                            dark:text-slate-400
                        "
                    >
                        <CalendarClock
                            size={18}
                            className="
                                shrink-0 text-violet-600
                                dark:text-violet-400
                            "
                        />

                        <div>
                            <p className="text-[10px]">
                                Oxirgi yuborilgan vaqt
                            </p>

                            <p
                                className="
                                    mt-1 font-medium
                                    text-slate-700 dark:text-slate-200
                                "
                            >
                                {formatDate(
                                    submission.last_submitted_at
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                {/* METRICS */}

                <div
                    className="
                        mt-4 grid grid-cols-2 gap-2
                        lg:grid-cols-4
                    "
                >
                    <ReviewMetric
                        icon={Layers3}
                        label="Urinishlar"
                        value={formatNumber(
                            submission.attempt_count
                        )}
                    />

                    <ReviewMetric
                        icon={RotateCcw}
                        label="Qolgan urinishlar"
                        value={remainingAttempts}
                    />

                    <ReviewMetric
                        icon={Coins}
                        label="Maksimal mukofot"
                        value={reward}
                        valueClassName="
                            text-amber-600 dark:text-amber-400
                        "
                    />

                    <ReviewMetric
                        icon={Trophy}
                        label="Yakuniy baho"
                        value={finalScore}
                        valueClassName={
                            accepted
                                ? "text-emerald-600 dark:text-emerald-400"
                                : ""
                        }
                    />
                </div>

                {/* AWARDED REWARD */}

                {accepted && (
                    <div
                        className="
                            mt-3 flex flex-wrap
                            items-center justify-between gap-2
                            rounded-xl border p-3
                            border-emerald-500/20
                            bg-emerald-500/[0.06]
                        "
                    >
                        <span
                            className="
                                inline-flex items-center gap-2
                                text-xs font-semibold
                                text-emerald-700 dark:text-emerald-400
                            "
                        >
                            <CheckCircle2 size={16} />
                            Yechim tasdiqlangan
                        </span>

                        <span
                            className="
                                text-xs font-bold
                                text-amber-600 dark:text-amber-400
                            "
                        >
                            Berilgan mukofot: {awardedCoins}
                        </span>
                    </div>
                )}
            </div>
        </header>
    );
}

export default memo(MentorReviewHeader);
