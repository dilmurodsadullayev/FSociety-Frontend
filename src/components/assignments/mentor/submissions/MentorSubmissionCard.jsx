
// src/components/assignments/mentor/submissions/MentorSubmissionCard.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Coins,
    FileCode2,
    GitPullRequest,
    Layers3,
    RotateCcw,
    Trophy,
} from "lucide-react";

import {
    SUBMISSION_STATUS,
} from "../../../../services/assignments/assignmentsApi";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION CARD
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [SUBMISSION_STATUS.SUBMITTED]: {
        label: "Yuborilgan",
        action: "Tekshirish",
        icon: Clock3,
        badge: `
            bg-amber-500/10 text-amber-700
            dark:text-amber-400
        `,
        accent: "bg-amber-500",
        actionClass: `
            bg-violet-600 text-white
            hover:bg-violet-700
        `,
    },
    [SUBMISSION_STATUS.UNDER_REVIEW]: {
        label: "Tekshirilmoqda",
        action: "Davom ettirish",
        icon: GitPullRequest,
        badge: `
            bg-blue-500/10 text-blue-700
            dark:text-blue-400
        `,
        accent: "bg-blue-500",
        actionClass: `
            bg-blue-600 text-white
            hover:bg-blue-700
        `,
    },
    [SUBMISSION_STATUS.CHANGES_REQUESTED]: {
        label: "Qayta ishlash kerak",
        action: "Natijani ko‘rish",
        icon: RotateCcw,
        badge: `
            bg-orange-500/10 text-orange-700
            dark:text-orange-400
        `,
        accent: "bg-orange-500",
        actionClass: `
            bg-orange-500/10 text-orange-700
            hover:bg-orange-500/20
            dark:text-orange-400
        `,
    },
    [SUBMISSION_STATUS.ACCEPTED]: {
        label: "Tasdiqlangan",
        action: "Natijani ko‘rish",
        icon: CheckCircle2,
        badge: `
            bg-emerald-500/10 text-emerald-700
            dark:text-emerald-400
        `,
        accent: "bg-emerald-500",
        actionClass: `
            bg-emerald-500/10 text-emerald-700
            hover:bg-emerald-500/20
            dark:text-emerald-400
        `,
    },
});

const DEFAULT_STATUS = {
    label: "Noma’lum holat",
    action: "Batafsil",
    icon: FileCode2,
    badge: `
        bg-slate-500/10 text-slate-600
        dark:text-slate-400
    `,
    accent: "bg-slate-400",
    actionClass: `
        bg-slate-100 text-slate-700
        hover:bg-slate-200
        dark:bg-white/10 dark:text-slate-300
    `,
};

const AVATAR_COLORS = [
    "bg-violet-500/15 text-violet-600 dark:text-violet-300",
    "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
    "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    "bg-orange-500/15 text-orange-600 dark:text-orange-300",
];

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

const numberFormatter = new Intl.NumberFormat("uz-UZ");

// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getValidId = (value) => {
    if (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        /^[1-9]\d*$/.test(value)
    ) {
        return value;
    }

    return null;
};

const getStatusConfig = (status) =>
    Object.prototype.hasOwnProperty.call(
        STATUS_CONFIG,
        status
    )
        ? STATUS_CONFIG[status]
        : DEFAULT_STATUS;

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

const getAvatarColor = (value) => {
    const hash = Array.from(String(value ?? ""))
        .reduce(
            (total, char) =>
                total + char.codePointAt(0),
            0
        );

    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const formatSubmittedDate = (value) => {
    if (!value) return null;

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        dateFormatter.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) return null;

    return {
        short: `${Number(parts.day)}-${month}, ` +
            `${parts.hour}:${parts.minute}`,

        full: `${Number(parts.day)}-${month}, ` +
            `${parts.year}-yil, ` +
            `${parts.hour}:${parts.minute}`,
    };
};

// =========================================================
// STUDENT AVATAR
// =========================================================

const StudentAvatar = memo(function StudentAvatar({
    student,
    name,
}) {
    const color = getAvatarColor(
        student?.id ?? student?.username ?? name
    );

    return (
        <div
            aria-hidden="true"
            className={`
                flex h-11 w-11 shrink-0
                items-center justify-center

                rounded-2xl text-sm
                font-bold tracking-tight

                ${color}
            `}
        >
            {getInitials(name)}
        </div>
    );
});

// =========================================================
// SUBMISSION STATUS BADGE
// =========================================================

const SubmissionStatusBadge = memo(
    function SubmissionStatusBadge({
        config,
        display,
    }) {
        const Icon = config.icon;

        return (
            <span
                className={`
                    inline-flex max-w-full
                    items-center gap-1.5
                    rounded-full px-2.5 py-1.5

                    text-[10px] font-semibold

                    ${config.badge}
                `}
            >
                <Icon
                    size={12}
                    className="shrink-0"
                    aria-hidden="true"
                />

                {getText(display) || config.label}
            </span>
        );
    }
);

// =========================================================
// METADATA
// =========================================================

const SubmissionMeta = memo(function SubmissionMeta({
    icon: Icon,
    children,
    title,
    className = "",
}) {
    return (
        <span
            title={title}
            className={`
                inline-flex min-w-0 max-w-full
                items-center gap-1.5

                text-xs text-slate-500
                dark:text-slate-400

                ${className}
            `}
        >
            <Icon
                size={14}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {children}
            </span>
        </span>
    );
});

// =========================================================
// MAIN SUBMISSION CARD
// =========================================================

function MentorSubmissionCard({
    submission,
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
    const student = submission.student;
    const assignment = submission.assignment;

    const studentName = getStudentName(student);

    const username = getText(student?.username)
        .replace(/^@+/, "");

    const assignmentTitle =
        getText(assignment?.title) ||
        "Nomsiz topshiriq";

    const config = getStatusConfig(submission.status);

    const submittedDate = formatSubmittedDate(
        submission.last_submitted_at
    );

    const attemptCount =
        Number.isSafeInteger(submission.attempt_count) &&
        submission.attempt_count > 0
            ? submission.attempt_count
            : null;

    const remainingAttempts =
        submission.remaining_attempts;

    const finalScore =
        Number.isInteger(submission.final_score) &&
        submission.final_score >= 0 &&
        submission.final_score <= 100
            ? submission.final_score
            : null;

    const awardedCoins =
        Number.isSafeInteger(submission.awarded_coins) &&
        submission.awarded_coins >= 0
            ? submission.awarded_coins
            : null;

    const isAccepted =
        submission.status === SUBMISSION_STATUS.ACCEPTED;

    const reviewRoute = submissionId
        ? `/assignments/mentor/submissions/${submissionId}`
        : null;

    return (
        <article
            className={`
                group relative isolate

                flex min-w-0 flex-col
                overflow-hidden rounded-2xl border

                border-slate-200/90
                bg-white/95 shadow-sm

                dark:border-white/[0.08]
                dark:bg-[#141b28]/95

                transition-colors duration-200

                hover:border-violet-300
                dark:hover:border-violet-500/30

                motion-reduce:transition-none

                ${className}
            `}
        >
            {/* STATUS ACCENT */}

            <div
                aria-hidden="true"
                className={`
                    absolute inset-y-4 left-0
                    w-[3px] rounded-r-full

                    ${config.accent}
                `}
            />

            <div className="flex flex-1 flex-col gap-4 p-4">
                {/* STUDENT */}

                <div
                    className="
                        flex min-w-0 flex-wrap
                        items-center justify-between gap-2
                    "
                >
                    <div
                        className="
                            flex min-w-0 flex-1
                            items-center gap-3
                        "
                    >
                        <StudentAvatar
                            student={student}
                            name={studentName}
                        />

                        <div className="min-w-0">
                            <h3
                                title={studentName}
                                className="
                                    truncate text-sm font-bold

                                    text-slate-900
                                    dark:text-slate-100
                                "
                            >
                                {studentName}
                            </h3>

                            {username && (
                                <p
                                    className="
                                        mt-0.5 truncate
                                        text-xs text-slate-500

                                        dark:text-slate-400
                                    "
                                >
                                    @{username}
                                </p>
                            )}
                        </div>
                    </div>

                    <SubmissionStatusBadge
                        config={config}
                        display={submission.status_display}
                    />
                </div>

                {/* ASSIGNMENT */}

                <div
                    className="
                        flex min-w-0 items-center gap-3

                        rounded-xl border p-3

                        border-slate-200/80
                        bg-slate-50/80

                        dark:border-white/[0.06]
                        dark:bg-white/[0.025]
                    "
                >
                    <div
                        className="
                            flex h-9 w-9 shrink-0
                            items-center justify-center

                            rounded-lg

                            bg-violet-500/10
                            text-violet-600

                            dark:text-violet-400
                        "
                    >
                        <FileCode2 size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p
                            className="
                                text-[10px] font-medium
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Topshiriq
                        </p>

                        <p
                            title={assignmentTitle}
                            className="
                                mt-1 line-clamp-2
                                break-words text-sm font-semibold

                                text-slate-800
                                dark:text-slate-200
                            "
                        >
                            {assignmentTitle}
                        </p>
                    </div>

                    {submissionId && (
                        <span
                            className="
                                shrink-0 font-mono text-[10px]
                                text-slate-400 dark:text-slate-500
                            "
                        >
                            #{submissionId}
                        </span>
                    )}
                </div>

                {/* SUBMISSION INFORMATION */}

                <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <SubmissionMeta icon={Layers3}>
                        {attemptCount !== null
                            ? `${attemptCount}-urinish`
                            : "Urinish noma’lum"}
                    </SubmissionMeta>

                    <SubmissionMeta
                        icon={CalendarClock}
                        title={
                            submittedDate
                                ? `${submittedDate.full} — Toshkent vaqti`
                                : undefined
                        }
                    >
                        Yuborilgan: {
                            submittedDate?.short || "—"
                        }
                    </SubmissionMeta>

                    {remainingAttempts === 0 && (
                        <SubmissionMeta icon={RotateCcw}>
                            Urinish qolmagan
                        </SubmissionMeta>
                    )}
                </div>

                {/* FINAL RESULT */}

                {isAccepted && (
                    <div className="grid grid-cols-2 gap-2">
                        <div
                            className="
                                rounded-xl border p-3

                                border-emerald-500/15
                                bg-emerald-500/[0.05]
                            "
                        >
                            <div
                                className="
                                    flex items-center gap-1.5
                                    text-xs text-emerald-700
                                    dark:text-emerald-400
                                "
                            >
                                <Trophy size={14} />
                                Yakuniy baho
                            </div>

                            <p
                                className="
                                    mt-1.5 text-lg font-bold
                                    text-emerald-700
                                    dark:text-emerald-300
                                "
                            >
                                {finalScore !== null
                                    ? `${finalScore}/100`
                                    : "—"}
                            </p>
                        </div>

                        <div
                            className="
                                rounded-xl border p-3

                                border-amber-500/15
                                bg-amber-500/[0.05]
                            "
                        >
                            <div
                                className="
                                    flex items-center gap-1.5
                                    text-xs text-amber-700
                                    dark:text-amber-400
                                "
                            >
                                <Coins size={14} />
                                Berilgan mukofot
                            </div>

                            <p
                                className="
                                    mt-1.5 text-lg font-bold
                                    text-amber-700
                                    dark:text-amber-300
                                "
                            >
                                {awardedCoins !== null
                                    ? `${numberFormatter.format(awardedCoins)} FC`
                                    : "—"}
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex-1" />

                {/* REVIEW ACTION */}

                <div
                    className="
                        flex items-center justify-end

                        border-t border-slate-200/80 pt-3
                        dark:border-white/[0.06]
                    "
                >
                    {reviewRoute ? (
                        <Link
                            to={reviewRoute}
                            aria-label={
                                `${studentName}: ` +
                                `${assignmentTitle} — ${config.action}`
                            }
                            className={`
                                inline-flex min-h-[38px]
                                items-center justify-center
                                gap-2 rounded-xl px-4 py-2

                                text-xs font-semibold

                                outline-none
                                transition-colors

                                focus-visible:ring-2
                                focus-visible:ring-violet-500

                                motion-reduce:transition-none

                                ${config.actionClass}
                            `}
                        >
                            {config.action}

                            <ArrowRight
                                size={15}
                                aria-hidden="true"
                            />
                        </Link>
                    ) : (
                        <span
                            className="
                                text-xs text-slate-400
                            "
                        >
                            Yechim manzili mavjud emas
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default memo(MentorSubmissionCard);
