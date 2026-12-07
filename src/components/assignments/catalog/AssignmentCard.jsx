// src/components/assignments/AssignmentCard.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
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
} from "../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — CODE LAB / ASSIGNMENT CARD
// =========================================================
//
// - Compact developer-focused design
// - Mission identifier
// - Difficulty accent colors
// - Dark and light mode
// - Responsive layout
// - FCoin reward
// - Mentor information
// - Deadline and attempts
// - Optional detail navigation
// - Winter Background compatibility
//
// =========================================================


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",

        accent: "bg-emerald-500",

        dot: "bg-emerald-500",

        badge: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-500/15
            dark:bg-emerald-500/[0.08]
            dark:text-emerald-400
        `,

        hover: `
            hover:border-emerald-400/50
            dark:hover:border-emerald-500/30
        `,
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rta",

        accent: "bg-amber-500",

        dot: "bg-amber-500",

        badge: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-500/15
            dark:bg-amber-500/[0.08]
            dark:text-amber-400
        `,

        hover: `
            hover:border-amber-400/50
            dark:hover:border-amber-500/30
        `,
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",

        accent: "bg-red-500",

        dot: "bg-red-500",

        badge: `
            border-red-200
            bg-red-50
            text-red-700

            dark:border-red-500/15
            dark:bg-red-500/[0.08]
            dark:text-red-400
        `,

        hover: `
            hover:border-red-400/50
            dark:hover:border-red-500/30
        `,
    },
});


// =========================================================
// DEFAULT DIFFICULTY
// =========================================================

const DEFAULT_DIFFICULTY = {
    label: "",

    accent: "bg-cyan-500",

    dot: "bg-slate-400",

    badge: `
        border-slate-200
        bg-slate-100
        text-slate-600

        dark:border-white/[0.08]
        dark:bg-white/[0.04]
        dark:text-slate-400
    `,

    hover: `
        hover:border-cyan-400/50
        dark:hover:border-cyan-500/30
    `,
};


// =========================================================
// ASSIGNMENT STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",

        dot: "bg-slate-400",

        color: `
            text-slate-500
            dark:text-slate-400
        `,
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",

        dot: "bg-emerald-500",

        color: `
            text-emerald-700
            dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",

        dot: "bg-orange-500",

        color: `
            text-orange-700
            dark:text-orange-400
        `,
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",

        dot: "bg-slate-400",

        color: `
            text-slate-500
            dark:text-slate-400
        `,
    },
});


// =========================================================
// FORMATTERS
// =========================================================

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

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

const dateFormatter =
    new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Asia/Tashkent",
    });


// =========================================================
// TEXT NORMALIZER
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
// MISSION IDENTIFIER
// =========================================================

const formatMissionId = (id) => {
    if (
        id === null ||
        id === undefined ||
        !/^[1-9]\d*$/.test(String(id))
    ) {
        return null;
    }

    return String(id).padStart(3, "0");
};


// =========================================================
// DEADLINE FORMATTER
// =========================================================
//
// Example:
//
// 12-dekabr, 18:00
//
// Explicit timezone: Asia/Tashkent.
//
// =========================================================

const formatDeadline = (value) => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        dateFormatter
            .formatToParts(date)
            .map(({ type, value: partValue }) => [
                type,
                partValue,
            ])
    );

    const month =
        MONTHS[Number(parts.month) - 1];

    if (!month) {
        return null;
    }

    return {
        short: `${Number(parts.day)}-${month}, ${parts.hour}:${parts.minute}`,

        full: `${Number(parts.day)}-${month}, ${parts.year}-yil, ${parts.hour}:${parts.minute}`,
    };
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
// ATTEMPT INFORMATION
// =========================================================

const getAttemptInformation = (assignment) => {
    if (assignment.allow_resubmission === false) {
        return {
            label: "1 ta urinish",
            unlimited: false,
        };
    }

    const maxAttempts =
        assignment.effective_max_attempts !== undefined
            ? assignment.effective_max_attempts
            : assignment.max_attempts;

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
        assignment.allow_resubmission === true &&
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
        config,
        display,
    }) {
        const label =
            getText(display) ||
            config.label;

        if (!label) {
            return null;
        }

        return (
            <span
                className={`
                    inline-flex shrink-0
                    items-center gap-1.5

                    rounded-md border

                    px-2 py-1

                    text-[10px]
                    font-semibold

                    ${config.badge}
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        h-1.5 w-1.5
                        rounded-full

                        ${config.dot}
                    `}
                />

                {label}
            </span>
        );
    }
);


// =========================================================
// STATUS INDICATOR
// =========================================================

const AssignmentStatus = memo(
    function AssignmentStatus({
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

        return (
            <span
                className={`
                    inline-flex items-center
                    gap-1.5

                    text-[11px]
                    font-medium

                    ${
                        config?.color ??
                        "text-slate-500 dark:text-slate-400"
                    }
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        h-1.5 w-1.5
                        rounded-full

                        ${config?.dot ?? "bg-slate-400"}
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
    // VALIDATION
    // =====================================================

    if (
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment)
    ) {
        return null;
    }


    // =====================================================
    // ASSIGNMENT DATA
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

    const missionId =
        formatMissionId(
            assignment.id
        );

    const mentorUsername =
        getText(
            assignment.created_by?.username
        ).replace(/^@+/, "");

    const reward =
        formatReward(
            assignment.reward_coins
        );

    const deadline =
        formatDeadline(
            assignment.deadline
        );

    const attempts =
        getAttemptInformation(
            assignment
        );

    const difficulty =
        DIFFICULTY_CONFIG[
            assignment.difficulty
        ] ?? DEFAULT_DIFFICULTY;

    const hasDetailLink =
        typeof detailTo === "string" &&
        detailTo.startsWith("/") &&
        !detailTo.startsWith("//") &&
        !detailTo.includes("\\");

    const hasStatus = Boolean(
        STATUS_CONFIG[assignment.status] ||
        getText(assignment.status_display)
    );

    const hasFooter =
        reward !== null ||
        Boolean(deadline) ||
        hasDetailLink;

    const isHistorical =
        assignment.status === ASSIGNMENT_STATUS.CLOSED ||
        assignment.status === ASSIGNMENT_STATUS.ARCHIVED;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <article
            className={`
                group/card relative isolate

                flex h-full min-w-0
                flex-col

                overflow-hidden

                rounded-xl border

                border-slate-200/90

                bg-white/95

                shadow-sm

                transition-[border-color,box-shadow]
                duration-200

                hover:shadow-lg
                hover:shadow-slate-900/5

                dark:border-white/[0.08]
                dark:bg-[#101720]/95

                dark:hover:shadow-black/20

                motion-reduce:transition-none

                ${difficulty.hover}

                ${className}
            `}
        >

            {/* =========================================
                DIFFICULTY ACCENT
            ========================================= */}

            <div
                aria-hidden="true"
                className={`
                    absolute inset-x-0 top-0
                    h-[2px]

                    opacity-80

                    ${difficulty.accent}
                `}
            />


            {/* =========================================
                DECORATIVE BACKGROUND
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none

                    absolute -right-10 -top-16

                    h-32 w-32 rounded-full

                    bg-cyan-400/[0.04]
                    blur-2xl

                    dark:bg-cyan-500/[0.04]
                "
            />


            {/* =========================================
                CARD CONTENT
            ========================================= */}

            <div
                className="
                    relative

                    flex min-w-0 flex-1
                    flex-col

                    gap-3

                    p-3.5

                    sm:p-4
                "
            >

                {/* =====================================
                    LANGUAGE AND DIFFICULTY
                ===================================== */}

                <div
                    className="
                        flex items-center
                        justify-between gap-2
                    "
                >

                    <div
                        className="
                            flex min-w-0
                            items-center gap-2.5
                        "
                    >

                        <div
                            className="
                                flex h-9 w-9 shrink-0

                                items-center
                                justify-center

                                rounded-lg border

                                border-cyan-200/80
                                bg-cyan-50

                                text-cyan-700

                                dark:border-cyan-500/15
                                dark:bg-cyan-500/[0.08]
                                dark:text-cyan-400
                            "
                        >
                            <Code2
                                size={19}
                                strokeWidth={1.9}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0">

                            <p
                                title={language || undefined}
                                className="
                                    truncate

                                    text-xs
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
                                        mt-0.5

                                        flex min-w-0
                                        items-center gap-1

                                        text-[11px]

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    <BookOpen
                                        size={11}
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

                    <DifficultyBadge
                        config={difficulty}
                        display={
                            assignment.difficulty_display
                        }
                    />

                </div>


                {/* =====================================
                    MISSION AND TITLE
                ===================================== */}

                <div className="min-w-0">

                    {missionId && (
                        <p
                            className="
                                mb-1

                                font-mono
                                text-[10px]
                                font-medium

                                tracking-[0.13em]

                                text-slate-500
                                dark:text-slate-500
                            "
                        >
                            MISSION / #{missionId}
                        </p>
                    )}

                    <h3
                        title={title}
                        className="
                            line-clamp-2

                            break-words

                            text-base
                            font-bold
                            leading-snug

                            text-slate-900
                            dark:text-slate-100

                            sm:text-lg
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
                                    dark:hover:text-cyan-400

                                    focus-visible:ring-2
                                    focus-visible:ring-cyan-500

                                    motion-reduce:transition-none
                                "
                            >
                                {title}
                            </Link>
                        ) : (
                            title
                        )}
                    </h3>

                    {summary && (
                        <p
                            className="
                                mt-1.5

                                line-clamp-2

                                break-words

                                text-xs
                                leading-relaxed

                                text-slate-600
                                dark:text-slate-400

                                sm:text-[13px]
                            "
                        >
                            {summary}
                        </p>
                    )}

                </div>


                {/* =====================================
                    STATUS AND MENTOR
                ===================================== */}

                {(hasStatus || mentorUsername) && (
                    <div
                        className="
                            flex flex-wrap
                            items-center
                            justify-between

                            gap-x-3 gap-y-1.5
                        "
                    >

                        <AssignmentStatus
                            status={assignment.status}
                            display={
                                assignment.status_display
                            }
                        />

                        {mentorUsername && (
                            <span
                                title={`@${mentorUsername}`}
                                className="
                                    inline-flex
                                    min-w-0 max-w-full

                                    items-center gap-1

                                    text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                <UserRound
                                    size={12}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />

                                <span className="truncate">
                                    @{mentorUsername}
                                </span>

                            </span>
                        )}

                    </div>
                )}


                {/* =====================================
                    ATTEMPTS
                ===================================== */}

                {attempts && (
                    <div
                        className="
                            flex items-center gap-1.5

                            text-[11px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {attempts.unlimited ? (
                            <InfinityIcon
                                size={15}
                                aria-hidden="true"
                                className="shrink-0"
                            />
                        ) : (
                            <Layers3
                                size={13}
                                aria-hidden="true"
                                className="shrink-0"
                            />
                        )}

                        <span>
                            {attempts.label}
                        </span>

                    </div>
                )}

            </div>


            {/* =========================================
                COMPACT CARD FOOTER
            ========================================= */}

            {hasFooter && (
                <div
                    className="
                        relative mt-auto

                        flex flex-col gap-2

                        border-t

                        border-slate-200/80
                        bg-slate-50/70

                        px-3.5 py-2.5

                        dark:border-white/[0.06]
                        dark:bg-black/[0.12]

                        sm:px-4
                    "
                >

                    {/* Reward and deadline */}

                    {(reward !== null || deadline) && (
                        <div
                            className="
                                flex flex-wrap
                                items-center
                                justify-between

                                gap-x-3 gap-y-2
                            "
                        >

                            {reward !== null && (
                                <span
                                    title="FCoin mukofoti"
                                    aria-label={`${reward} FCoin mukofot`}
                                    className="
                                        inline-flex
                                        items-center gap-1.5

                                        text-sm
                                        font-bold

                                        text-amber-600
                                        dark:text-amber-400
                                    "
                                >
                                    <Coins
                                        size={17}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                        className="shrink-0"
                                    />

                                    {reward} FC

                                </span>
                            )}

                            {deadline && (
                                <span
                                    title={`${deadline.full} — Toshkent vaqti`}
                                    className="
                                        inline-flex max-w-full
                                        items-center gap-1.5

                                        text-[11px]

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    <Clock3
                                        size={13}
                                        aria-hidden="true"
                                        className="shrink-0"
                                    />

                                    <time
                                        dateTime={assignment.deadline}
                                        className="break-words"
                                    >
                                        {deadline.short}
                                    </time>

                                </span>
                            )}

                        </div>
                    )}


                    {/* =================================
                        DETAIL NAVIGATION
                    ================================= */}

                    {hasDetailLink && (
                        <Link
                            to={detailTo}
                            aria-label={`${title} — batafsil ko‘rish`}
                            className="
                                group/action

                                flex min-h-[38px]
                                w-full items-center
                                justify-between gap-2

                                rounded-lg border

                                border-cyan-200/80
                                bg-cyan-50

                                px-3 py-2

                                text-xs font-semibold

                                text-cyan-700

                                outline-none

                                transition-colors

                                hover:bg-cyan-100

                                dark:border-cyan-500/15
                                dark:bg-cyan-500/[0.07]
                                dark:text-cyan-300

                                dark:hover:bg-cyan-500/15

                                focus-visible:ring-2
                                focus-visible:ring-cyan-500

                                motion-reduce:transition-none
                            "
                        >

                            {isHistorical
                                ? "Batafsil ko‘rish"
                                : "Topshiriqni ko‘rish"}

                            <ArrowUpRight
                                size={15}
                                aria-hidden="true"
                                className="
                                    shrink-0

                                    transition-transform

                                    group-hover/action:translate-x-0.5
                                    group-hover/action:-translate-y-0.5

                                    motion-reduce:transform-none
                                "
                            />

                        </Link>
                    )}

                </div>
            )}

        </article>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCard);