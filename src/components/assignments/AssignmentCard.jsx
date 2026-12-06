// src/components/assignments/AssignmentCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    BookOpen,
    Clock3,
    Code2,
    Coins,
    Infinity as InfinityIcon,
    Layers3,
    UserRound,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
} from "../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — ASSIGNMENT CARD
// =========================================================
//
// Features:
//
// - Responsive design
// - Dark / Light mode
// - Winter Background compatibility
// - Difficulty badge
// - Assignment status
// - Programming language
// - Topic information
// - Mentor information
// - FCoin rewards
// - Deadline
// - Maximum attempts
// - Detail navigation
//
// =========================================================


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",

        className: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-500/20
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,

        dotClassName: "bg-emerald-500",
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rta",

        className: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-500/20
            dark:bg-amber-500/10
            dark:text-amber-400
        `,

        dotClassName: "bg-amber-500",
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",

        className: `
            border-red-200
            bg-red-50
            text-red-700

            dark:border-red-500/20
            dark:bg-red-500/10
            dark:text-red-400
        `,

        dotClassName: "bg-red-500",
    },
});


// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",

        className: `
            bg-slate-100
            text-slate-600

            dark:bg-slate-800
            dark:text-slate-300
        `,

        dotClassName: "bg-slate-400",
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",

        className: `
            bg-emerald-50
            text-emerald-700

            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,

        dotClassName: "bg-emerald-500",
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",

        className: `
            bg-orange-50
            text-orange-700

            dark:bg-orange-500/10
            dark:text-orange-400
        `,

        dotClassName: "bg-orange-500",
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",

        className: `
            bg-slate-100
            text-slate-500

            dark:bg-slate-800
            dark:text-slate-400
        `,

        dotClassName: "bg-slate-400",
    },
});


// =========================================================
// DEFAULT BADGE CONFIGURATION
// =========================================================

const DEFAULT_BADGE = {
    className: `
        border-slate-200
        bg-slate-100
        text-slate-600

        dark:border-slate-700
        dark:bg-slate-800
        dark:text-slate-300
    `,

    dotClassName: "bg-slate-400",
};


// =========================================================
// FORMATTERS
// =========================================================

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

const dateFormatter = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Tashkent",
    }
);


// =========================================================
// TEXT NORMALIZATION
// =========================================================

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


// =========================================================
// CATALOG NAME
// =========================================================

const getCatalogName = (value) => {
    if (typeof value === "string") {
        return value.trim();
    }

    return getText(value?.name);
};


// =========================================================
// DEADLINE FORMATTER
// =========================================================

const formatDeadline = (value) => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
};


// =========================================================
// REWARD FORMATTER
// =========================================================

const formatReward = (value) => {
    if (
        !Number.isSafeInteger(value) ||
        value < 0
    ) {
        return null;
    }

    return numberFormatter.format(value);
};


// =========================================================
// MENTOR USERNAME
// =========================================================

const getMentorUsername = (assignment) =>
    getText(
        assignment?.created_by?.username
    ).replace(/^@+/, "");


// =========================================================
// ATTEMPT INFORMATION
// =========================================================
//
// Maximum attempts are not the same as the student's
// remaining attempts.
//
// Missing values must not be interpreted as unlimited.
//
// =========================================================

const getAttemptInformation = (assignment) => {
    if (assignment?.allow_resubmission === false) {
        return {
            label: "1 ta urinish",
            unlimited: false,
        };
    }

    const maxAttempts =
        assignment?.effective_max_attempts !== undefined
            ? assignment.effective_max_attempts
            : assignment?.max_attempts;

    if (
        Number.isSafeInteger(maxAttempts) &&
        maxAttempts > 0
    ) {
        return {
            label: `${numberFormatter.format(maxAttempts)} ta urinish`,
            unlimited: false,
        };
    }

    if (
        assignment?.allow_resubmission === true &&
        maxAttempts === null
    ) {
        return {
            label: "Cheklanmagan urinish",
            unlimited: true,
        };
    }

    return null;
};


// =========================================================
// DIFFICULTY BADGE
// =========================================================

const DifficultyBadge = memo(
    function DifficultyBadge({
        difficulty,
        display,
    }) {
        const config =
            DIFFICULTY_CONFIG[difficulty];

        const label =
            getText(display) ||
            config?.label;

        if (!label) {
            return null;
        }

        const style =
            config ?? DEFAULT_BADGE;

        return (
            <span
                className={`
                    inline-flex shrink-0
                    items-center gap-1.5

                    rounded-full border
                    px-2.5 py-1

                    text-[11px]
                    font-semibold

                    ${style.className}
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        h-1.5 w-1.5
                        rounded-full

                        ${style.dotClassName}
                    `}
                />

                {label}

            </span>
        );
    }
);


// =========================================================
// ASSIGNMENT STATUS BADGE
// =========================================================

const AssignmentStatusBadge = memo(
    function AssignmentStatusBadge({
        status,
        display,
    }) {
        const config =
            STATUS_CONFIG[status];

        const label =
            getText(display) ||
            config?.label;

        if (!label) {
            return null;
        }

        const style =
            config ?? DEFAULT_BADGE;

        return (
            <span
                className={`
                    inline-flex
                    items-center gap-1.5

                    rounded-md
                    px-2 py-1

                    text-[11px]
                    font-medium

                    ${style.className}
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        h-1.5 w-1.5
                        rounded-full

                        ${style.dotClassName}
                    `}
                />

                {label}

            </span>
        );
    }
);


// =========================================================
// ASSIGNMENT CARD
// =========================================================

function AssignmentCard({
    assignment,
    detailTo = null,
    className = "",
}) {

    // =====================================================
    // INVALID ASSIGNMENT GUARD
    // =====================================================

    if (
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment)
    ) {
        return null;
    }


    // =====================================================
    // NORMALIZED ASSIGNMENT DATA
    // =====================================================

    const title =
        getText(assignment.title) ||
        "Nomsiz topshiriq";

    const summary =
        getText(assignment.summary);

    const language =
        getCatalogName(
            assignment.language
        );

    const topic =
        getCatalogName(
            assignment.topic
        );

    const mentorUsername =
        getMentorUsername(assignment);

    const reward =
        formatReward(
            assignment.reward_coins
        );

    const deadline =
        formatDeadline(
            assignment.deadline
        );

    const attemptInformation =
        getAttemptInformation(
            assignment
        );

    const isClosed =
        assignment.status ===
        ASSIGNMENT_STATUS.CLOSED;

    const isArchived =
        assignment.status ===
        ASSIGNMENT_STATUS.ARCHIVED;

    const hasDetailLink =
        typeof detailTo === "string" &&
        detailTo.startsWith("/") &&
        !detailTo.startsWith("//") &&
        !detailTo.includes("\\");


    // =====================================================
    // CARD RENDER
    // =====================================================

    return (
        <article
            className={`
                group/card relative

                flex min-h-[280px]
                min-w-0 flex-col

                overflow-hidden
                rounded-2xl

                border border-slate-200/90

                bg-white/85
                p-5

                shadow-sm
                backdrop-blur-md

                transition-[border-color,box-shadow]
                duration-300

                hover:border-cyan-400/60
                hover:shadow-lg
                hover:shadow-cyan-500/5

                dark:border-white/[0.08]
                dark:bg-[#101720]/90

                dark:hover:border-cyan-400/25

                sm:p-6

                motion-reduce:transition-none

                ${className}
            `}
        >

            {/* =========================================
                DECORATIVE GRADIENT
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-x-0 top-0

                    h-px

                    bg-gradient-to-r
                    from-transparent
                    via-cyan-400/70
                    to-indigo-400/40

                    opacity-0

                    transition-opacity
                    duration-300

                    group-hover/card:opacity-100

                    motion-reduce:transition-none
                "
            />


            {/* =========================================
                CARD HEADER
            ========================================= */}

            <div
                className="
                    flex items-center
                    justify-between gap-3
                "
            >

                <div
                    className="
                        flex min-w-0
                        items-center gap-3
                    "
                >

                    {/* LANGUAGE ICON */}

                    <div
                        className="
                            flex h-11 w-11 shrink-0

                            items-center
                            justify-center

                            rounded-xl border

                            border-cyan-200

                            bg-cyan-50
                            text-cyan-700

                            dark:border-cyan-500/15
                            dark:bg-cyan-500/10
                            dark:text-cyan-400
                        "
                    >
                        <Code2
                            size={23}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>


                    {/* LANGUAGE AND TOPIC */}

                    <div className="min-w-0">

                        <p
                            title={language || undefined}
                            className="
                                truncate

                                text-sm
                                font-semibold

                                text-slate-800
                                dark:text-slate-200
                            "
                        >
                            {language || "Assignment"}
                        </p>

                        {topic && (
                            <p
                                title={topic}
                                className="
                                    mt-1 flex
                                    min-w-0
                                    items-center gap-1

                                    text-xs

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >

                                <BookOpen
                                    size={12}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span className="truncate">
                                    {topic}
                                </span>

                            </p>
                        )}

                    </div>

                </div>


                {/* DIFFICULTY */}

                <DifficultyBadge
                    difficulty={assignment.difficulty}
                    display={assignment.difficulty_display}
                />

            </div>


            {/* =========================================
                ASSIGNMENT TITLE
            ========================================= */}

            <h3
                title={title}
                className="
                    mt-5

                    line-clamp-2
                    break-words

                    text-lg
                    font-bold
                    leading-snug

                    text-slate-900
                    dark:text-slate-100

                    sm:text-xl
                "
            >

                {hasDetailLink ? (
                    <Link
                        to={detailTo}
                        className="
                            rounded-sm
                            outline-none

                            transition-colors

                            hover:text-cyan-700

                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            dark:hover:text-cyan-400

                            motion-reduce:transition-none
                        "
                    >
                        {title}
                    </Link>
                ) : (
                    title
                )}

            </h3>


            {/* =========================================
                ASSIGNMENT SUMMARY
            ========================================= */}

            {summary && (
                <p
                    className="
                        mt-2.5

                        line-clamp-3
                        break-words

                        text-sm
                        leading-relaxed

                        text-slate-600
                        dark:text-slate-400
                    "
                >
                    {summary}
                </p>
            )}


            {/* =========================================
                STATUS AND MENTOR
            ========================================= */}

            <div
                className="
                    mb-5 mt-4

                    flex flex-wrap

                    items-center
                    justify-between

                    gap-2
                "
            >

                <AssignmentStatusBadge
                    status={assignment.status}
                    display={assignment.status_display}
                />

                {mentorUsername && (
                    <span
                        title={`@${mentorUsername}`}
                        className="
                            inline-flex
                            min-w-0 max-w-full

                            items-center gap-1.5

                            text-xs

                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        <UserRound
                            size={13}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span className="truncate">
                            @{mentorUsername}
                        </span>

                    </span>
                )}

            </div>


            {/* =========================================
                CARD FOOTER
            ========================================= */}

            <div
                className="
                    mt-auto

                    space-y-4

                    border-t
                    border-slate-200/80

                    pt-4

                    dark:border-white/[0.07]
                "
            >

                {/* REWARD AND DEADLINE */}

                <div className="grid grid-cols-2 gap-3">


                    {/* =================================
                        FCOIN REWARD
                    ================================= */}

                    {reward !== null && (
                        <div className="min-w-0">

                            <p
                                className="
                                    text-[10px]
                                    font-semibold

                                    uppercase
                                    tracking-wider

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Mukofot
                            </p>

                            <div
                                className="
                                    mt-1.5

                                    flex items-center
                                    gap-1.5

                                    break-words

                                    text-sm
                                    font-bold

                                    text-amber-600
                                    dark:text-amber-400
                                "
                            >

                                <Coins
                                    size={18}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span>
                                    {reward} FC
                                </span>

                            </div>

                        </div>
                    )}


                    {/* =================================
                        DEADLINE
                    ================================= */}

                    {deadline && (
                        <div className="min-w-0">

                            <p
                                className="
                                    text-[10px]
                                    font-semibold

                                    uppercase
                                    tracking-wider

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Yakuniy muddat
                            </p>

                            <div
                                title="Toshkent vaqti"
                                className="
                                    mt-1.5

                                    flex items-start
                                    gap-1.5

                                    text-xs
                                    leading-relaxed

                                    text-slate-600
                                    dark:text-slate-300
                                "
                            >

                                <Clock3
                                    size={15}
                                    aria-hidden="true"
                                    className="mt-0.5 shrink-0"
                                />

                                <time
                                    dateTime={assignment.deadline}
                                    className="break-words"
                                >
                                    {deadline}
                                </time>

                            </div>

                        </div>
                    )}

                </div>


                {/* =====================================
                    MAXIMUM ATTEMPTS
                ===================================== */}

                {attemptInformation && (
                    <div
                        className="
                            flex items-center
                            gap-1.5

                            text-xs

                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        {attemptInformation.unlimited ? (
                            <InfinityIcon
                                size={16}
                                aria-hidden="true"
                                className="shrink-0"
                            />
                        ) : (
                            <Layers3
                                size={14}
                                aria-hidden="true"
                                className="shrink-0"
                            />
                        )}

                        <span>
                            {attemptInformation.label}
                        </span>

                    </div>
                )}


                {/* =====================================
                    DETAIL NAVIGATION
                ===================================== */}
                {/*
                    Only display the link when the parent
                    provides a registered detail route.
                */}

                {hasDetailLink && (
                    <Link
                        to={detailTo}
                        aria-label={`${title} — batafsil ko‘rish`}
                        className="
                            group/action

                            inline-flex w-full
                            min-h-[44px]

                            items-center
                            justify-center

                            gap-2

                            rounded-xl border

                            border-cyan-200

                            bg-cyan-50
                            px-3 py-2.5

                            text-sm
                            font-semibold

                            text-cyan-800

                            outline-none

                            transition-colors
                            duration-200

                            hover:border-cyan-300
                            hover:bg-cyan-100

                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            dark:border-cyan-500/20
                            dark:bg-cyan-500/10
                            dark:text-cyan-300

                            dark:hover:bg-cyan-500/15

                            motion-reduce:transition-none
                        "
                    >

                        {isClosed || isArchived
                            ? "Batafsil ko‘rish"
                            : "Topshiriqni ko‘rish"}

                        <ArrowRight
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="
                                shrink-0

                                transition-transform

                                group-hover/action:translate-x-1

                                motion-reduce:transform-none
                            "
                        />

                    </Link>
                )}

            </div>

        </article>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCard);