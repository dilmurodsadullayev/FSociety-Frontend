import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    ArrowUpRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Code2,
    Coins,
    Eye,
    Infinity as InfinityIcon,
    Layers3,
    Play,
    RefreshCw,
    Send,
    UserRound,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
    SUBMISSION_STATUS,
} from "../../../services/assignments/assignmentsApi";

import {
    getAssignmentDetailRoute,
} from "../../../utils/assignments/assignmentFormConstants";


// =========================================================
// PERSONAL PROGRESS
// =========================================================

export const ASSIGNMENT_CARD_PROGRESS = Object.freeze({
    APPROVED: "approved",
    PENDING: "pending",
    SUBMITTED: "submitted",
    REVISION: "revision",
    IN_PROGRESS: "in_progress",
    NOT_STARTED: "not_started",
    UNKNOWN: "unknown",
});

const CARD_PROGRESS = ASSIGNMENT_CARD_PROGRESS;

const SUBMISSION_PROGRESS_MAP = Object.freeze({
    [SUBMISSION_STATUS.ACCEPTED]:
        CARD_PROGRESS.APPROVED,

    [SUBMISSION_STATUS.SUBMITTED]:
        CARD_PROGRESS.SUBMITTED,

    [SUBMISSION_STATUS.UNDER_REVIEW]:
        CARD_PROGRESS.PENDING,

    [SUBMISSION_STATUS.CHANGES_REQUESTED]:
        CARD_PROGRESS.REVISION,

    [SUBMISSION_STATUS.DRAFT]:
        CARD_PROGRESS.IN_PROGRESS,
});


// =========================================================
// PROGRESS DESIGN CONFIGURATION
// =========================================================

const VIOLET_STYLE = {
    border: `
        border-violet-300/80
        dark:border-violet-500/50
    `,

    surface: `
        from-white via-slate-50 to-violet-50
        dark:from-[#131a2b]
        dark:via-[#17192d]
        dark:to-[#201832]
    `,

    iconStyle: `
        text-violet-600
        dark:text-violet-400
    `,

    badge: `
        border-violet-400/30
        bg-violet-500/10
        text-violet-700
        dark:text-violet-300
    `,

    button: `
        border-violet-400/40
        bg-gradient-to-r
        from-violet-600 to-indigo-600
        text-white
        hover:from-violet-500
        hover:to-indigo-500
    `,

    glow: "bg-violet-500/10",

    hover: "hover:shadow-violet-500/15",
};

const AMBER_STYLE = {
    border: `
        border-amber-300/80
        dark:border-amber-500/50
    `,

    surface: `
        from-white via-slate-50 to-amber-50
        dark:from-[#171d2b]
        dark:via-[#1a1d2b]
        dark:to-[#272219]
    `,

    iconStyle: `
        text-amber-600
        dark:text-amber-400
    `,

    badge: `
        border-amber-400/30
        bg-amber-500/10
        text-amber-700
        dark:text-amber-300
    `,

    button: `
        border-amber-400/50
        bg-amber-500/10
        text-amber-800
        hover:bg-amber-500/20
        dark:text-amber-300
    `,

    glow: "bg-amber-500/10",

    hover: "hover:shadow-amber-500/10",
};


// =========================================================
// PROGRESS CONFIGURATION
// =========================================================

const PROGRESS_CONFIG = {
    [CARD_PROGRESS.APPROVED]: {
        label: "Qabul qilindi",

        action: "Natijani ko‘rish",

        icon: CheckCircle2,

        actionIcon: Eye,

        border: `
            border-emerald-400
            dark:border-emerald-500/80
        `,

        surface: `
            from-white via-emerald-50/80 to-teal-50
            dark:from-[#102524]
            dark:via-[#112522]
            dark:to-[#12202b]
        `,

        iconStyle: `
            text-emerald-600
            dark:text-emerald-400
        `,

        badge: `
            border-emerald-400/30
            bg-emerald-500/10
            text-emerald-700
            dark:text-emerald-300
        `,

        button: `
            border-emerald-500/40
            bg-gradient-to-r
            from-emerald-600 to-teal-600
            text-white
            hover:from-emerald-500
            hover:to-teal-500
        `,

        glow: "bg-emerald-500/10",

        hover: "hover:shadow-emerald-500/15",
    },

    [CARD_PROGRESS.SUBMITTED]: {
        ...AMBER_STYLE,

        label: "Yuborilgan",

        action: "Yuborilgan yechim",

        icon: Send,

        actionIcon: Eye,
    },

    [CARD_PROGRESS.PENDING]: {
        ...AMBER_STYLE,

        label: "Tekshiruvda",

        action: "Yuborilgan yechim",

        icon: Clock3,

        actionIcon: Eye,
    },

    [CARD_PROGRESS.IN_PROGRESS]: {
        label: "Jarayonda",

        action: "Davom ettirish",

        icon: Code2,

        actionIcon: Play,

        border: `
            border-sky-300/80
            dark:border-sky-500/50
        `,

        surface: `
            from-white via-sky-50 to-slate-50
            dark:from-[#10232e]
            dark:via-[#141f30]
            dark:to-[#171d30]
        `,

        iconStyle: `
            text-sky-600
            dark:text-sky-400
        `,

        badge: `
            border-sky-400/30
            bg-sky-500/10
            text-sky-700
            dark:text-sky-300
        `,

        button: `
            border-sky-500/40
            bg-gradient-to-r
            from-sky-600 to-blue-600
            text-white
            hover:from-sky-500
            hover:to-blue-500
        `,

        glow: "bg-sky-500/10",

        hover: "hover:shadow-sky-500/15",
    },

    [CARD_PROGRESS.REVISION]: {
        label: "Qayta ishlash",

        action: "Qayta topshirish",

        icon: RefreshCw,

        actionIcon: RefreshCw,

        border: `
            border-rose-300
            dark:border-rose-500/60
        `,

        surface: `
            from-white via-rose-50/60 to-slate-50
            dark:from-[#211923]
            dark:via-[#1d1a29]
            dark:to-[#201b30]
        `,

        iconStyle: `
            text-rose-600
            dark:text-rose-400
        `,

        badge: `
            border-rose-400/30
            bg-rose-500/10
            text-rose-700
            dark:text-rose-300
        `,

        button: `
            border-rose-500/40
            bg-rose-500/10
            text-rose-700
            hover:bg-rose-500/20
            dark:text-rose-300
        `,

        glow: "bg-rose-500/10",

        hover: "hover:shadow-rose-500/10",
    },

    [CARD_PROGRESS.NOT_STARTED]: {
        ...VIOLET_STYLE,

        label: "Boshlanmagan",

        action: "Boshlash",

        icon: Play,

        actionIcon: Play,
    },

    [CARD_PROGRESS.UNKNOWN]: {
        ...VIOLET_STYLE,

        label: "",

        action: "Topshiriqni ko‘rish",

        icon: Code2,

        actionIcon: Eye,
    },
};


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = {
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",

        dot: "bg-emerald-500",

        style: `
            border-emerald-400/30
            bg-emerald-500/10
            text-emerald-700
            dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rtacha",

        dot: "bg-amber-500",

        style: `
            border-amber-400/30
            bg-amber-500/10
            text-amber-700
            dark:text-amber-400
        `,
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",

        dot: "bg-rose-500",

        style: `
            border-rose-400/30
            bg-rose-500/10
            text-rose-700
            dark:text-rose-400
        `,
    },
};

const DEFAULT_DIFFICULTY = {
    label: "Belgilanmagan",

    dot: "bg-slate-400",

    style: `
        border-slate-300/50
        bg-slate-500/10
        text-slate-600
        dark:text-slate-400
    `,
};


// =========================================================
// ASSIGNMENT LIFECYCLE STATUS
// =========================================================

const STATUS_CONFIG = {
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",

        dot: "bg-amber-500",

        style: `
            bg-amber-500/10
            text-amber-700
            dark:text-amber-400
        `,
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",

        dot: "bg-emerald-500",

        style: `
            bg-emerald-500/10
            text-emerald-700
            dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",

        dot: "bg-orange-500",

        style: `
            bg-orange-500/10
            text-orange-700
            dark:text-orange-400
        `,
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",

        dot: "bg-violet-500",

        style: `
            bg-violet-500/10
            text-violet-700
            dark:text-violet-400
        `,
    },
};

const DEFAULT_STATUS = {
    label: "Noma’lum",

    dot: "bg-slate-400",

    style: `
        bg-slate-500/10
        text-slate-600
        dark:text-slate-400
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

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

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
// GENERAL HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const getConfig = (config, key, fallback) =>
    Object.prototype.hasOwnProperty.call(config, key)
        ? config[key]
        : fallback;

const getCatalogName = (value) => (
    typeof value === "string"
        ? value.trim()
        : getText(value?.name) ||
          getText(value?.title) ||
          getText(value?.label)
);

const formatReward = (value) =>
    Number.isSafeInteger(value) && value >= 0
        ? numberFormatter.format(value)
        : null;


// =========================================================
// RESOLVE PERSONAL PROGRESS
// =========================================================

export const resolveAssignmentCardProgress = (
    assignment,
    showPersonalProgress = false,
) => {
    if (
        !showPersonalProgress ||
        !assignment ||
        !Object.prototype.hasOwnProperty.call(
            assignment,
            "my_submission_status"
        )
    ) {
        return CARD_PROGRESS.UNKNOWN;
    }

    if (assignment.my_submission_status === null) {
        return CARD_PROGRESS.NOT_STARTED;
    }

    return getConfig(
        SUBMISSION_PROGRESS_MAP,
        assignment.my_submission_status,
        CARD_PROGRESS.UNKNOWN,
    );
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
// SAFE NAVIGATION
// =========================================================

const isSafeInternalRoute = (value) => (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\u0000-\u0020\u007f]/.test(value)
);

const resolveDetailRoute = (
    assignment,
    detailTo,
) => {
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
        const route =
            getAssignmentDetailRoute(slug);

        return isSafeInternalRoute(route)
            ? route
            : null;

    } catch {
        return null;
    }
};


// =========================================================
// PROGRESS-BASED ACTION NAVIGATION
// =========================================================
//
// Accepted:
//     /assignments/<slug>?tab=results
//
// Submitted:
//     /assignments/<slug>?tab=results
//
// Under review:
//     /assignments/<slug>?tab=results
//
// Other progress states:
//     /assignments/<slug>
//
// Explicit detailTo overrides are preserved.
//
// =========================================================

const resolveActionRoute = (
    detailRoute,
    detailTo,
    progress,
) => {
    if (
        !detailRoute ||
        detailTo !== undefined
    ) {
        return detailRoute;
    }

    const shouldOpenResults = [
        CARD_PROGRESS.APPROVED,
        CARD_PROGRESS.SUBMITTED,
        CARD_PROGRESS.PENDING,
    ].includes(progress);

    if (!shouldOpenResults) {
        return detailRoute;
    }


    // Preserve URL hash.

    const hashIndex =
        detailRoute.indexOf("#");

    const hash =
        hashIndex >= 0
            ? detailRoute.slice(hashIndex)
            : "";

    const pathWithQuery =
        hashIndex >= 0
            ? detailRoute.slice(0, hashIndex)
            : detailRoute;


    // Preserve existing query parameters.

    const searchIndex =
        pathWithQuery.indexOf("?");

    const pathname =
        searchIndex >= 0
            ? pathWithQuery.slice(0, searchIndex)
            : pathWithQuery;

    const search =
        searchIndex >= 0
            ? pathWithQuery.slice(searchIndex + 1)
            : "";

    const params =
        new URLSearchParams(search);

    params.set(
        "tab",
        "results",
    );

    return `${pathname}?${params.toString()}${hash}`;
};


// =========================================================
// MENTOR PROFILE ROUTE
// =========================================================

const resolveProfileRoute = (
    username,
    profileTo,
) => {
    if (profileTo !== undefined) {
        return isSafeInternalRoute(profileTo)
            ? profileTo
            : null;
    }

    if (
        !username ||
        username === "." ||
        username === ".."
    ) {
        return null;
    }

    try {
        return `/${encodeURIComponent(username)}/profile`;
    } catch {
        return null;
    }
};


// =========================================================
// LANGUAGE SYMBOL
// =========================================================

const LanguageSymbol = memo(
    function LanguageSymbol({
        language,
    }) {
        const normalized =
            getText(language).toLowerCase();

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

        const symbol = getConfig(
            symbols,
            normalized,
            null,
        );

        if (symbol) {
            return (
                <span
                    aria-hidden="true"
                    className="
                        font-mono text-[11px]
                        font-black

                        text-violet-700
                        dark:text-violet-300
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
    }
);


// =========================================================
// LANGUAGE ICON
// =========================================================

const LanguageIcon = memo(
    function LanguageIcon({
        language,
    }) {
        return (
            <div
                aria-hidden="true"
                className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center

                    rounded-xl border
                    border-violet-200

                    bg-violet-100/70
                    text-violet-600

                    dark:border-violet-400/15
                    dark:bg-violet-500/10
                    dark:text-violet-300

                    sm:h-12 sm:w-12
                "
            >
                <LanguageSymbol language={language} />
            </div>
        );
    }
);


// =========================================================
// DIFFICULTY BADGE
// =========================================================

const DifficultyBadge = memo(
    function DifficultyBadge({
        difficulty,
        display,
    }) {
        const config = getConfig(
            DIFFICULTY_CONFIG,
            difficulty,
            DEFAULT_DIFFICULTY,
        );

        return (
            <span
                className={`
                    inline-flex shrink-0
                    items-center gap-1.5

                    rounded-full border
                    px-2 py-1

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
    }
);


// =========================================================
// LIFECYCLE STATUS BADGE
// =========================================================

const StatusBadge = memo(
    function StatusBadge({
        status,
        display,
    }) {
        const config = getConfig(
            STATUS_CONFIG,
            status,
            DEFAULT_STATUS,
        );

        return (
            <span
                className={`
                    inline-flex shrink-0
                    items-center gap-1.5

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
    }
);


// =========================================================
// PERSONAL PROGRESS INDICATOR
// =========================================================

const ProgressIndicator = memo(
    function ProgressIndicator({
        config,
    }) {
        const Icon = config.icon;

        if (!config.label) {
            return (
                <div
                    aria-hidden="true"
                    className="
                        hidden h-12 w-12 shrink-0

                        items-center justify-center

                        rounded-xl bg-violet-500/10

                        text-violet-500
                        dark:text-violet-400

                        sm:flex
                    "
                >
                    <Code2
                        size={25}
                        strokeWidth={1.7}
                    />
                </div>
            );
        }

        return (
            <div
                className="
                    flex shrink-0
                    items-center gap-1.5

                    sm:w-[106px]
                    sm:flex-col sm:gap-2
                "
            >
                <div
                    className={`
                        flex h-7 w-7
                        items-center justify-center

                        sm:h-11 sm:w-11

                        motion-safe:transition-transform
                        motion-safe:duration-300
                        motion-safe:group-hover/card:scale-110

                        ${config.iconStyle}
                    `}
                >
                    <Icon
                        strokeWidth={1.8}
                        className="
                            h-6 w-6
                            sm:h-10 sm:w-10
                        "
                        aria-hidden="true"
                    />
                </div>

                <span
                    className={`
                        inline-flex
                        items-center justify-center

                        rounded-full border
                        px-2 py-1

                        whitespace-nowrap

                        text-[9px] font-bold
                        sm:text-[10px]

                        ${config.badge}
                    `}
                >
                    {config.label}
                </span>
            </div>
        );
    }
);


// =========================================================
// MENTOR PROFILE
// =========================================================

const MentorProfile = memo(
    function MentorProfile({
        username,
        avatarUrl,
        profileTo,
    }) {
        if (!username) {
            return null;
        }

        const hasProfileLink =
            isSafeInternalRoute(profileTo);

        const content = (
            <>
                <span
                    className="
                        flex h-7 w-7 shrink-0
                        items-center justify-center

                        overflow-hidden rounded-full

                        border border-slate-200
                        bg-slate-100 text-slate-500

                        dark:border-white/10
                        dark:bg-white/[0.06]
                        dark:text-slate-400
                    "
                >
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt=""
                            loading="lazy"
                            className="
                                h-full w-full
                                object-cover
                            "
                        />
                    ) : (
                        <UserRound
                            size={14}
                            aria-hidden="true"
                        />
                    )}
                </span>

                <span
                    className={`
                        truncate text-xs font-semibold

                        ${
                            hasProfileLink
                                ? `
                                    text-sky-700
                                    underline-offset-2

                                    group-hover/profile:underline

                                    dark:text-sky-400
                                `
                                : `
                                    text-slate-600
                                    dark:text-slate-400
                                `
                        }
                    `}
                >
                    @{username}
                </span>

                {hasProfileLink && (
                    <ArrowUpRight
                        size={13}
                        aria-hidden="true"
                        className="
                            shrink-0 text-sky-600
                            dark:text-sky-400
                        "
                    />
                )}
            </>
        );

        if (!hasProfileLink) {
            return (
                <span
                    title={`Mentor: @${username}`}
                    className="
                        inline-flex min-w-0
                        max-w-full items-center gap-1.5
                    "
                >
                    {content}
                </span>
            );
        }

        return (
            <Link
                to={profileTo}
                title={`@${username} profilini ko‘rish`}
                className="
                    group/profile relative z-20

                    inline-flex min-w-0
                    max-w-full items-center gap-1.5

                    rounded-lg outline-none

                    focus-visible:ring-2
                    focus-visible:ring-sky-500
                "
            >
                {content}
            </Link>
        );
    }
);


// =========================================================
// FOOTER ITEM
// =========================================================

const FooterItem = memo(
    function FooterItem({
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
    }
);


// =========================================================
// MAIN ASSIGNMENT CARD
// =========================================================

function AssignmentCard({
    assignment,
    detailTo,
    profileTo,
    mentorAvatarUrl,
    progress,
    showPersonalProgress = false,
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
    // PERSONAL PROGRESS
    // =====================================================

    const resolvedProgress =
        progress !== undefined
            ? progress
            : resolveAssignmentCardProgress(
                assignment,
                showPersonalProgress,
            );

    const progressConfig = getConfig(
        PROGRESS_CONFIG,
        resolvedProgress,
        PROGRESS_CONFIG[CARD_PROGRESS.UNKNOWN],
    );

    const hasPersonalProgress =
        Boolean(progressConfig.label);

    const showLifecycleStatus =
        !hasPersonalProgress ||
        assignment.status !== ASSIGNMENT_STATUS.PUBLISHED;


    // =====================================================
    // NAVIGATION
    // =====================================================

    const detailRoute =
        resolveDetailRoute(
            assignment,
            detailTo,
        );

    const mentorProfileRoute =
        resolveProfileRoute(
            mentorUsername,
            profileTo,
        );

    const actionRoute =
        resolveActionRoute(
            detailRoute,
            detailTo,
            resolvedProgress,
        );

    const hasDetailLink =
        Boolean(actionRoute);


    // =====================================================
    // DEADLINE STATE
    // =====================================================

    const isDeadlineExpired = Boolean(
        (
            assignment.is_expired === true ||
            deadline?.expired
        ) &&
        assignment.status === ASSIGNMENT_STATUS.PUBLISHED
    );

    const deadlineLabel = isDeadlineExpired
        ? "Tugagan"
        : deadline?.label ||
          (
              assignment.deadline
                  ? "Sana noma’lum"
                  : "Cheklanmagan"
          );


    // =====================================================
    // ACTION STATE
    // =====================================================

    const canStartAssignment =
        assignment.status === ASSIGNMENT_STATUS.PUBLISHED &&
        !isDeadlineExpired &&
        assignment.is_accepting_submissions !== false;

    const isHistorical =
        assignment.status === ASSIGNMENT_STATUS.CLOSED ||
        assignment.status === ASSIGNMENT_STATUS.ARCHIVED;

    const isWorkAction = [
        CARD_PROGRESS.NOT_STARTED,
        CARD_PROGRESS.IN_PROGRESS,
        CARD_PROGRESS.REVISION,
    ].includes(resolvedProgress);

    const useDetailsAction =
        (isWorkAction && !canStartAssignment) ||
        (!hasPersonalProgress && isHistorical);

    const actionLabel = useDetailsAction
        ? "Batafsil ko‘rish"
        : progressConfig.action;

    const ActionIcon = useDetailsAction
        ? Eye
        : progressConfig.actionIcon;


    // =====================================================
    // CARD RENDER
    // =====================================================

    return (
        <article
            className={`
                group/card relative isolate

                flex h-full min-w-0 flex-col

                overflow-hidden
                rounded-2xl border

                bg-gradient-to-br

                text-slate-900
                dark:text-slate-100

                shadow-sm

                transition-all duration-300
                motion-reduce:transition-none

                ${progressConfig.border}
                ${progressConfig.surface}

                ${
                    hasDetailLink
                        ? `
                            hover:shadow-lg

                            ${progressConfig.hover}

                            motion-safe:hover:-translate-y-0.5
                        `
                        : ""
                }

                ${className}
            `}
        >
            {/* =========================================
                BACKGROUND GLOW
            ========================================= */}

            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute

                    -right-12 -top-20 -z-10

                    h-48 w-48 rounded-full
                    blur-3xl

                    ${progressConfig.glow}
                `}
            />


            {/* =========================================
                TOP ACCENT
            ========================================= */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    inset-x-6 top-0 h-px

                    bg-gradient-to-r
                    from-transparent
                    via-white/40
                    to-transparent
                "
            />


            {/* =========================================
                MAIN CONTENT
            ========================================= */}

            <div
                className="
                    flex flex-1 flex-col

                    gap-3 p-3.5

                    sm:p-4
                "
            >

                {/* =====================================
                    HEADER
                ===================================== */}

                <div
                    className="
                        flex min-w-0 items-start
                        gap-3
                    "
                >
                    <LanguageIcon
                        language={language}
                    />

                    <div className="min-w-0 flex-1">
                        <div
                            className="
                                flex flex-wrap
                                items-center justify-between

                                gap-x-2 gap-y-1.5
                            "
                        >
                            <span
                                title={language}
                                className="
                                    truncate text-sm font-bold

                                    text-slate-800
                                    dark:text-slate-100
                                "
                            >
                                {language}
                            </span>

                            <DifficultyBadge
                                difficulty={assignment.difficulty}
                                display={assignment.difficulty_display}
                            />
                        </div>

                        {topic && (
                            <div
                                title={topic}
                                className="
                                    mt-1 flex min-w-0
                                    items-center gap-1.5

                                    text-[11px]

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
                    TITLE, DESCRIPTION & PROGRESS
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-col gap-2

                        sm:flex-row
                        sm:items-center
                        sm:justify-between
                        sm:gap-3
                    "
                >
                    <div className="min-w-0 flex-1">

                        <h3
                            title={title}
                            className="
                                line-clamp-2 break-words

                                text-base font-bold
                                leading-snug tracking-tight

                                text-slate-900
                                dark:text-slate-100
                            "
                        >
                            {title}
                        </h3>

                        <p
                            className="
                                mt-1.5 line-clamp-2

                                min-h-[36px]
                                break-words

                                text-xs leading-relaxed

                                text-slate-600
                                dark:text-slate-400
                            "
                        >
                            {summary ||
                                "Topshiriqni ochib, shartlar bilan tanishing."}
                        </p>

                    </div>

                    <ProgressIndicator
                        config={progressConfig}
                    />

                </div>


                {/* FLEXIBLE SPACE */}

                <div className="flex-1" />


                {/* =====================================
                    MENTOR & LIFECYCLE STATUS
                ===================================== */}

                <div
                    className="
                        flex min-w-0 flex-wrap

                        items-center justify-between

                        gap-x-2 gap-y-2
                    "
                >
                    <MentorProfile
                        username={mentorUsername}
                        avatarUrl={mentorAvatarUrl}
                        profileTo={mentorProfileRoute}
                    />

                    {showLifecycleStatus && (
                        <StatusBadge
                            status={assignment.status}
                            display={assignment.status_display}
                        />
                    )}
                </div>


                {/* =====================================
                    ACTION BUTTON
                ===================================== */}

                {hasDetailLink ? (
                    <Link
                        to={actionRoute}
                        aria-label={`${title} — ${actionLabel}`}
                        className={`
                            flex min-h-[39px] w-full

                            items-center justify-between
                            gap-2

                            rounded-xl border

                            px-3 py-2

                            text-xs font-bold
                            outline-none

                            transition-all duration-200

                            focus-visible:ring-2
                            focus-visible:ring-violet-500

                            after:absolute
                            after:inset-0
                            after:z-10
                            after:rounded-2xl
                            after:content-['']

                            motion-reduce:transition-none

                            ${progressConfig.button}
                        `}
                    >
                        <span
                            aria-hidden="true"
                            className="w-4"
                        />

                        <span
                            className="
                                flex min-w-0 items-center
                                justify-center gap-1.5

                                text-center
                            "
                        >
                            <ActionIcon
                                size={15}
                                strokeWidth={2}
                                className="shrink-0"
                                aria-hidden="true"
                            />

                            {actionLabel}
                        </span>

                        <ArrowRight
                            size={17}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="
                                shrink-0

                                motion-safe:transition-transform
                                motion-safe:group-hover/card:translate-x-1
                            "
                        />
                    </Link>
                ) : (
                    <span
                        title={
                            detailTo === null
                                ? "Faqat ko‘rish rejimi"
                                : "Topshiriq manzili mavjud emas"
                        }
                        className="
                            flex min-h-[39px] w-full

                            items-center justify-center
                            gap-2

                            rounded-xl

                            bg-slate-100

                            text-xs font-semibold
                            text-slate-400

                            dark:bg-white/[0.05]
                            dark:text-slate-500
                        "
                    >
                        <Eye
                            size={15}
                            aria-hidden="true"
                        />

                        Batafsil ko‘rish
                    </span>
                )}


                {/* =====================================
                    FOOTER
                ===================================== */}

                <div
                    className="
                        relative z-20

                        flex min-w-0 flex-wrap
                        items-center

                        gap-x-2.5 gap-y-2

                        border-t border-slate-200/80

                        pt-3

                        dark:border-white/[0.08]
                    "
                >

                    {/* FCOIN REWARD */}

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

                    <span
                        aria-hidden="true"
                        className="
                            h-3.5 w-px

                            bg-slate-300/80
                            dark:bg-white/10
                        "
                    />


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
            </div>
        </article>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentCard);