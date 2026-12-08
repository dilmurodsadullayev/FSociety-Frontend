
// src/components/assignments/catalog/AssignmentCard.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    CalendarClock,
    Code2,
    Coins,
    Infinity as InfinityIcon,
    Layers3,
    Puzzle,
    UserRound,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
} from "../../../services/assignments/assignmentsApi";

import {
    getAssignmentDetailRoute,
} from "../../../utils/assignments/assignmentFormConstants";


// =========================================================
// FSOCIETY — CREATIVE BADGE ASSIGNMENT CARD
// =========================================================

const DIFFICULTY_CONFIG = {
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",
        dot: "bg-emerald-500",
        style: `
            border-emerald-300/50 bg-emerald-500/10
            text-emerald-700 dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rta",
        dot: "bg-amber-500",
        style: `
            border-amber-300/50 bg-amber-500/10
            text-amber-700 dark:text-amber-400
        `,
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",
        dot: "bg-rose-500",
        style: `
            border-rose-300/50 bg-rose-500/10
            text-rose-700 dark:text-rose-400
        `,
    },
};

const DEFAULT_DIFFICULTY = {
    label: "Belgilanmagan",
    dot: "bg-slate-400",
    style: `
        border-slate-300/50 bg-slate-500/10
        text-slate-600 dark:text-slate-400
    `,
};


// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = {
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",
        dot: "bg-amber-500",
        style: `
            bg-amber-500/10
            text-amber-700 dark:text-amber-400
        `,
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",
        dot: "bg-emerald-500",
        style: `
            bg-emerald-500/10
            text-emerald-700 dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",
        dot: "bg-orange-500",
        style: `
            bg-orange-500/10
            text-orange-700 dark:text-orange-400
        `,
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",
        dot: "bg-violet-500",
        style: `
            bg-violet-500/10
            text-violet-700 dark:text-violet-400
        `,
    },
};

const DEFAULT_STATUS = {
    label: "Noma’lum",
    dot: "bg-slate-400",
    style: `
        bg-slate-500/10
        text-slate-600 dark:text-slate-400
    `,
};


// =========================================================
// FORMATTERS
// =========================================================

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

const numberFormatter = new Intl.NumberFormat("uz-UZ");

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
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string" ? value.trim() : "";

const getConfig = (config, key, fallback) =>
    Object.prototype.hasOwnProperty.call(config, key)
        ? config[key]
        : fallback;

const getCatalogName = (value) => {
    if (typeof value === "string") {
        return value.trim();
    }

    return (
        getText(value?.name) ||
        getText(value?.title) ||
        getText(value?.label)
    );
};

const formatReward = (value) => {
    if (!Number.isSafeInteger(value) || value < 0) {
        return null;
    }

    return numberFormatter.format(value);
};


// =========================================================
// DEADLINE FORMATTER
// =========================================================

const formatDeadline = (value) => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    const parts = Object.fromEntries(
        dateFormatter.formatToParts(date).map(
            ({ type, value: partValue }) => [
                type,
                partValue,
            ]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) {
        return null;
    }

    return {
        label:
            `${Number(parts.day)}-${month}, ` +
            `${parts.hour}:${parts.minute}`,

        fullLabel:
            `${Number(parts.day)}-${month}, ` +
            `${parts.year}-yil, ` +
            `${parts.hour}:${parts.minute}`,

        expired: date.getTime() <= Date.now(),
    };
};


// =========================================================
// ATTEMPT INFORMATION
// =========================================================

const getAttemptInformation = (assignment) => {
    if (assignment.allow_resubmission === false) {
        return {
            label: "1 ta",
            fullLabel: "1 ta urinish",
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
        const formatted =
            numberFormatter.format(maxAttempts);

        return {
            label: `${formatted} ta`,
            fullLabel: `${formatted} ta urinish`,
            unlimited: false,
        };
    }

    if (
        assignment.allow_resubmission === true &&
        maxAttempts === null
    ) {
        return {
            label: "Cheksiz",
            fullLabel: "Cheklanmagan urinishlar",
            unlimited: true,
        };
    }

    return {
        label: "—",
        fullLabel: "Urinishlar soni noma’lum",
        unlimited: false,
    };
};


// =========================================================
// SAFE DETAIL ROUTE
// =========================================================

const isSafeInternalRoute = (value) => (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\u0000-\u0020\u007f]/.test(value)
);

const resolveDetailRoute = (assignment, detailTo) => {
    if (detailTo !== undefined) {
        return isSafeInternalRoute(detailTo)
            ? detailTo
            : null;
    }

    const slug = getText(assignment?.slug);

    if (
        !slug ||
        slug.length > 180 ||
        !/^[a-zA-Z0-9_-]+$/.test(slug) ||
        slug.toLowerCase() === "mentor"
    ) {
        return null;
    }

    try {
        return getAssignmentDetailRoute(slug);
    } catch {
        return null;
    }
};


// =========================================================
// LANGUAGE SYMBOL
// =========================================================

const LanguageSymbol = memo(function LanguageSymbol({
    language,
}) {
    const normalized = getText(language).toLowerCase();

    if (
        normalized === "python" ||
        normalized.startsWith("python ")
    ) {
        return (
            <svg
                viewBox="0 0 48 48"
                width="27"
                height="27"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="
                        M24 3
                        C12 3 12 7 12 12
                        V16 H25 V18 H8
                        C2 18 2 23 2 28
                        C2 34 6 36 11 36
                        H14 V28
                        C14 22 18 21 24 21
                        H34
                        C39 21 40 18 40 13
                        C40 5 34 3 24 3 Z
                    "
                    fill="#38BDF8"
                />

                <path
                    d="
                        M24 45
                        C36 45 36 41 36 36
                        V32 H23 V30 H40
                        C46 30 46 25 46 20
                        C46 14 42 12 37 12
                        H34 V20
                        C34 26 30 27 24 27
                        H14
                        C9 27 8 30 8 35
                        C8 43 14 45 24 45 Z
                    "
                    fill="#FACC15"
                />

                <circle
                    cx="18"
                    cy="10"
                    r="2"
                    fill="white"
                />

                <circle
                    cx="30"
                    cy="38"
                    r="2"
                    fill="white"
                />
            </svg>
        );
    }

    const symbols = {
        javascript: "JS",
        typescript: "TS",
        java: "J",
        "c++": "C++",
        "c#": "C#",
        c: "C",
        php: "PHP",
        go: "Go",
        rust: "Rs",
        ruby: "Rb",
        sql: "SQL",
        html: "HTML",
        css: "CSS",
    };

    const symbol = Object.prototype.hasOwnProperty.call(
        symbols,
        normalized
    )
        ? symbols[normalized]
        : null;

    if (symbol) {
        return (
            <span
                aria-hidden="true"
                className="
                    font-mono text-[11px]
                    font-black tracking-tight
                    text-white
                "
            >
                {symbol}
            </span>
        );
    }

    return (
        <Code2
            size={25}
            strokeWidth={2}
            aria-hidden="true"
        />
    );
});


// =========================================================
// LANGUAGE RIBBON
// =========================================================

const LanguageRibbon = memo(function LanguageRibbon({
    language,
}) {
    return (
        <div
            aria-hidden="true"
            className="
                relative h-[66px] w-[42px]
                shrink-0

                drop-shadow-[0_5px_8px_rgba(124,58,237,0.35)]

                sm:h-[72px] sm:w-[46px]
            "
        >
            <div
                style={{
                    clipPath:
                        "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
                }}
                className="
                    absolute inset-0

                    flex items-start justify-center

                    bg-gradient-to-b
                    from-violet-500
                    via-violet-600
                    to-indigo-700

                    pt-4 text-white

                    dark:from-violet-500
                    dark:via-violet-600
                    dark:to-indigo-800
                "
            >
                <LanguageSymbol language={language} />
            </div>

            <div
                className="
                    pointer-events-none absolute
                    inset-y-0 left-1 w-px

                    bg-gradient-to-b
                    from-white/30 to-transparent
                "
            />
        </div>
    );
});


// =========================================================
// DECORATIVE PUZZLE
// =========================================================

const PuzzleDecoration = memo(function PuzzleDecoration() {
    return (
        <div
            aria-hidden="true"
            className="
                pointer-events-none absolute
                right-3 top-[92px]

                hidden h-20 w-20
                opacity-70

                transition-all duration-500
                group-hover/card:opacity-100

                min-[360px]:block

                motion-safe:group-hover/card:-translate-y-1
                motion-reduce:transition-none
            "
        >
            <div
                className="
                    absolute inset-1

                    rounded-full bg-violet-500/10
                    blur-2xl

                    dark:bg-violet-500/20
                "
            />

            <Puzzle
                size={53}
                strokeWidth={1.1}
                className="
                    absolute left-0 top-5
                    -rotate-[25deg]

                    fill-violet-300/60
                    text-violet-400/70

                    dark:fill-violet-800/60
                    dark:text-violet-500/70
                "
            />

            <div
                className="
                    absolute right-1 top-2

                    flex h-12 w-12
                    rotate-[12deg]

                    items-center justify-center

                    rounded-xl border
                    border-violet-300/80

                    bg-gradient-to-br
                    from-violet-400
                    via-violet-500
                    to-indigo-600

                    text-white shadow-lg

                    dark:border-violet-400/50
                    dark:from-violet-500
                    dark:via-violet-600
                    dark:to-indigo-800

                    transition-transform duration-500

                    motion-safe:group-hover/card:rotate-0
                    motion-reduce:transition-none
                "
            >
                <Code2
                    size={27}
                    strokeWidth={1.8}
                />
            </div>

            <span
                className="
                    absolute right-0 top-0
                    h-1.5 w-1.5 rounded-full
                    bg-violet-400/80
                "
            />

            <span
                className="
                    absolute bottom-1 right-3
                    h-1 w-1 rounded-full
                    bg-cyan-400/70
                "
            />
        </div>
    );
});


// =========================================================
// DIFFICULTY BADGE
// =========================================================

const DifficultyBadge = memo(function DifficultyBadge({
    difficulty,
    display,
}) {
    const config = getConfig(
        DIFFICULTY_CONFIG,
        difficulty,
        DEFAULT_DIFFICULTY
    );

    return (
        <span
            className={`
                inline-flex shrink-0 items-center gap-1.5
                rounded-full border px-2 py-1
                text-[10px] font-semibold

                ${config.style}
            `}
        >
            <span
                aria-hidden="true"
                className={`
                    h-1.5 w-1.5 rounded-full
                    ${config.dot}
                `}
            />

            {getText(display) || config.label}
        </span>
    );
});


// =========================================================
// STATUS BADGE
// =========================================================

const StatusBadge = memo(function StatusBadge({
    status,
    display,
}) {
    const config = getConfig(
        STATUS_CONFIG,
        status,
        DEFAULT_STATUS
    );

    return (
        <span
            className={`
                inline-flex shrink-0 items-center gap-1.5
                rounded-full px-2 py-1
                text-[10px] font-semibold

                ${config.style}
            `}
        >
            <span
                aria-hidden="true"
                className={`
                    h-1.5 w-1.5 rounded-full
                    ${config.dot}
                `}
            />

            {getText(display) || config.label}
        </span>
    );
});


// =========================================================
// FOOTER ITEM
// =========================================================

const FooterItem = memo(function FooterItem({
    icon: Icon,
    children,
    title,
    className = "",
    wrap = false,
}) {
    return (
        <span
            title={title}
            className={`
                inline-flex min-w-0 max-w-full
                items-center gap-1.5

                text-[10px] font-medium
                sm:text-[11px]

                ${className}
            `}
        >
            <Icon
                size={14}
                strokeWidth={1.9}
                className="shrink-0"
                aria-hidden="true"
            />

            <span
                className={`
                    min-w-0

                    ${
                        wrap
                            ? "whitespace-normal break-words"
                            : "truncate"
                    }
                `}
            >
                {children}
            </span>
        </span>
    );
});


// =========================================================
// MAIN ASSIGNMENT CARD
// =========================================================

function AssignmentCard({
    assignment,
    detailTo,
    className = "",
}) {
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
        getCatalogName(assignment.language) ||
        "Dasturlash";

    const topic =
        getCatalogName(assignment.topic);

    const mentorUsername =
        getText(assignment.created_by?.username)
            .replace(/^@+/, "");

    const reward =
        formatReward(assignment.reward_coins);

    const deadline =
        formatDeadline(assignment.deadline);

    const attempts =
        getAttemptInformation(assignment);

    const AttemptIcon = attempts.unlimited
        ? InfinityIcon
        : Layers3;


    // =====================================================
    // NAVIGATION
    // =====================================================

    const detailRoute =
        resolveDetailRoute(assignment, detailTo);

    const hasDetailLink =
        Boolean(detailRoute);

    const isHistorical =
        assignment.status === ASSIGNMENT_STATUS.CLOSED ||
        assignment.status === ASSIGNMENT_STATUS.ARCHIVED;

    const actionLabel = isHistorical
        ? "Batafsil ko‘rish"
        : "Topshiriq shartini ko‘rish";

    const CardContainer =
        hasDetailLink ? Link : "div";

    const navigationProps = hasDetailLink
        ? {
            to: detailRoute,
            "aria-label": `${title} — ${actionLabel}`,
        }
        : {};


    // =====================================================
    // DEADLINE STATE
    // =====================================================

    const isDeadlineExpired =
        deadline?.expired &&
        assignment.status === ASSIGNMENT_STATUS.PUBLISHED;

    const deadlineLabel = isDeadlineExpired
        ? "Tugagan"
        : deadline?.label ||
          (
              assignment.deadline
                  ? "Sana noma’lum"
                  : "Cheklanmagan"
          );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <article
            className={`h-full min-w-0 ${className}`}
        >

            {/* GRADIENT BORDER */}

            <CardContainer
                {...navigationProps}
                className={`
                    group/card relative isolate

                    flex h-full min-w-0 flex-col
                    rounded-2xl p-px

                    bg-gradient-to-br

                    from-violet-300/90
                    via-slate-200
                    to-indigo-300/70

                    dark:from-violet-500/65
                    dark:via-violet-500/10
                    dark:to-indigo-500/60

                    shadow-sm outline-none
                    transition-all duration-300

                    focus-visible:ring-2
                    focus-visible:ring-violet-500
                    focus-visible:ring-offset-2

                    dark:focus-visible:ring-offset-[#101720]

                    motion-reduce:transition-none

                    ${
                        hasDetailLink
                            ? `
                                cursor-pointer

                                hover:from-violet-500
                                hover:via-violet-400
                                hover:to-indigo-500

                                dark:hover:from-violet-400
                                dark:hover:via-violet-600
                                dark:hover:to-indigo-400

                                hover:shadow-lg
                                hover:shadow-violet-500/10

                                dark:hover:shadow-violet-500/15

                                motion-safe:hover:-translate-y-0.5
                            `
                            : ""
                    }
                `}
            >

                {/* CARD SURFACE */}

                <div
                    className="
                        relative isolate

                        flex h-full min-w-0 flex-col
                        overflow-hidden rounded-[15px]

                        bg-gradient-to-br
                        from-white
                        via-slate-50
                        to-violet-50

                        text-slate-900

                        dark:from-[#131a2b]
                        dark:via-[#15172c]
                        dark:to-[#211737]

                        dark:text-slate-100
                    "
                >

                    {/* BACKGROUND GLOW */}

                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            -right-16 -top-16 -z-10

                            h-48 w-48 rounded-full

                            bg-violet-500/[0.07]
                            blur-3xl

                            dark:bg-violet-500/[0.12]
                        "
                    />

                    {/* DECORATIVE PUZZLE */}

                    <PuzzleDecoration />


                    {/* =====================================
                        HEADER
                    ===================================== */}

                    <div
                        className="
                            flex min-w-0 items-start
                            gap-3 px-3.5

                            sm:px-4
                        "
                    >
                        <LanguageRibbon language={language} />

                        <div className="min-w-0 flex-1 pt-3.5">

                            {/* LANGUAGE & DIFFICULTY */}

                            <div
                                className="
                                    flex min-w-0 items-center
                                    justify-between gap-2
                                "
                            >
                                <span
                                    title={language}
                                    className="
                                        truncate text-xs font-bold

                                        text-slate-800
                                        dark:text-slate-200
                                    "
                                >
                                    {language}
                                </span>

                                <DifficultyBadge
                                    difficulty={assignment.difficulty}
                                    display={assignment.difficulty_display}
                                />
                            </div>

                            {/* TOPIC */}

                            {topic && (
                                <div
                                    title={topic}
                                    className="
                                        mt-1.5 flex min-w-0
                                        items-center gap-1.5

                                        text-[10px]

                                        text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    <Layers3
                                        size={12}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />

                                    <span className="truncate">
                                        {topic}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>


                    {/* =====================================
                        CONTENT
                    ===================================== */}

                    <div
                        className="
                            relative flex flex-1 flex-col

                            px-3.5 pb-3 pt-1

                            sm:px-4
                        "
                    >

                        {/* TITLE & DESCRIPTION */}

                        <div
                            className="
                                min-w-0
                                min-[360px]:pr-[76px]
                            "
                        >
                            <h3
                                title={title}
                                className="
                                    line-clamp-2 break-words

                                    text-base font-bold
                                    leading-snug tracking-tight

                                    text-slate-900
                                    dark:text-slate-100

                                    transition-colors

                                    group-hover/card:text-violet-700
                                    dark:group-hover/card:text-violet-300

                                    motion-reduce:transition-none
                                "
                            >
                                {title}
                            </h3>

                            <p
                                className="
                                    mt-2 min-h-[36px]

                                    line-clamp-2 break-words

                                    text-[11px] leading-relaxed

                                    text-slate-600
                                    dark:text-slate-400

                                    sm:text-xs
                                "
                            >
                                {summary ||
                                    "Topshiriqni ochib, shartlar bilan tanishing."}
                            </p>
                        </div>

                        <div className="flex-1" />


                        {/* STATUS & MENTOR */}

                        <div
                            className="
                                mt-3 flex min-w-0
                                flex-wrap items-center
                                gap-x-2.5 gap-y-2
                            "
                        >
                            <StatusBadge
                                status={assignment.status}
                                display={assignment.status_display}
                            />

                            {mentorUsername && (
                                <>
                                    <span
                                        aria-hidden="true"
                                        className="
                                            h-3.5 w-px

                                            bg-slate-300
                                            dark:bg-white/10
                                        "
                                    />

                                    <span
                                        title={`Mentor: @${mentorUsername}`}
                                        className="
                                            inline-flex min-w-0
                                            max-w-full items-center gap-1

                                            text-[10px]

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
                                </>
                            )}
                        </div>
                    </div>


                    {/* =====================================
                        FOOTER
                    ===================================== */}

                    <div className="mt-auto px-3.5 pb-3 sm:px-4">

                        <div
                            className="
                                flex min-w-0 items-center gap-2

                                border-t border-violet-200/70
                                pt-3

                                dark:border-white/[0.08]
                            "
                        >
                            <div
                                className="
                                    flex min-w-0 flex-1

                                    flex-wrap items-center
                                    gap-x-2.5 gap-y-2
                                "
                            >

                                {/* REWARD */}

                                <FooterItem
                                    icon={Coins}
                                    title="Maksimal FCoin mukofoti"
                                    className="
                                        font-bold
                                        text-amber-600
                                        dark:text-amber-400
                                    "
                                >
                                    {reward !== null
                                        ? `${reward} FC`
                                        : "—"}
                                </FooterItem>

                                <span
                                    aria-hidden="true"
                                    className="
                                        h-3.5 w-px

                                        bg-slate-300/80
                                        dark:bg-white/10
                                    "
                                />


                                {/* ATTEMPTS */}

                                <FooterItem
                                    icon={AttemptIcon}
                                    title={attempts.fullLabel}
                                    className="
                                        text-slate-600
                                        dark:text-slate-300
                                    "
                                >
                                    {attempts.label}
                                </FooterItem>


                                {/* DEADLINE */}

                                <FooterItem
                                    icon={CalendarClock}
                                    wrap
                                    title={
                                        deadline
                                            ? `${deadline.fullLabel} — Toshkent vaqti`
                                            : "Topshirish muddati"
                                    }
                                    className={
                                        isDeadlineExpired
                                            ? "text-rose-600 dark:text-rose-400"
                                            : "text-slate-500 dark:text-slate-400"
                                    }
                                >
                                    <span className="font-semibold">
                                        Muddati:{" "}
                                    </span>

                                    {deadlineLabel}
                                </FooterItem>
                            </div>


                            {/* DETAIL ARROW */}

                            {hasDetailLink ? (
                                <span
                                    aria-hidden="true"
                                    title={actionLabel}
                                    className="
                                        flex h-9 w-9 shrink-0
                                        items-center justify-center

                                        rounded-xl border
                                        border-violet-400/30

                                        bg-gradient-to-br
                                        from-violet-500
                                        to-indigo-600

                                        text-white

                                        shadow-sm
                                        shadow-violet-500/20

                                        transition-all duration-300

                                        group-hover/card:from-violet-400
                                        group-hover/card:to-indigo-500

                                        group-hover/card:shadow-md
                                        group-hover/card:shadow-violet-500/30

                                        motion-reduce:transition-none
                                    "
                                >
                                    <ArrowRight
                                        size={19}
                                        strokeWidth={2.2}
                                        className="
                                            transition-transform

                                            motion-safe:group-hover/card:translate-x-0.5
                                            motion-reduce:transition-none
                                        "
                                    />
                                </span>
                            ) : (
                                <span
                                    title={
                                        detailTo === null
                                            ? "Faqat ko‘rish rejimi"
                                            : "Topshiriq manzili mavjud emas"
                                    }
                                    className="
                                        flex h-9 w-9 shrink-0
                                        items-center justify-center

                                        rounded-xl
                                        bg-slate-200 text-slate-400

                                        dark:bg-white/[0.05]
                                    "
                                >
                                    <ArrowRight size={18} />
                                </span>
                            )}

                        </div>
                    </div>
                </div>
            </CardContainer>
        </article>
    );
}

export default memo(AssignmentCard);
