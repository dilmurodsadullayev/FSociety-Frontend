// src/components/assignments/mentor/assignments/MentorAssignmentCard.jsx

import React, { memo } from "react";
import { Link } from "react-router-dom";

import {
    Archive,
    ArrowUpRight,
    CalendarClock,
    Clock3,
    Code2,
    Coins,
    Eye,
    FilePenLine,
    Globe,
    GraduationCap,
    Layers3,
    Loader2,
    LockKeyhole,
    Rocket,
    Users,
} from "lucide-react";

// =========================================================
// FSOCIETY — COMPACT MENTOR ASSIGNMENT CARD
// =========================================================

const STATUS_CONFIG = Object.freeze({
    draft: {
        label: "Qoralama",
        icon: FilePenLine,
        dotClass: "bg-amber-500",
        accentClass: "from-amber-500/80",
        badgeClass: `
            border-amber-200 bg-amber-50 text-amber-700
            dark:border-amber-400/15
            dark:bg-amber-400/10 dark:text-amber-300
        `,
    },
    published: {
        label: "E’lon qilingan",
        icon: Rocket,
        dotClass: "bg-emerald-500",
        accentClass: "from-emerald-500/80",
        badgeClass: `
            border-emerald-200 bg-emerald-50 text-emerald-700
            dark:border-emerald-400/15
            dark:bg-emerald-400/10 dark:text-emerald-300
        `,
    },
    closed: {
        label: "Yopilgan",
        icon: LockKeyhole,
        dotClass: "bg-slate-500",
        accentClass: "from-slate-500/80",
        badgeClass: `
            border-slate-200 bg-slate-100 text-slate-600
            dark:border-white/10
            dark:bg-white/[0.05] dark:text-slate-400
        `,
    },
    archived: {
        label: "Arxivlangan",
        icon: Archive,
        dotClass: "bg-violet-500",
        accentClass: "from-violet-500/80",
        badgeClass: `
            border-violet-200 bg-violet-50 text-violet-700
            dark:border-violet-400/15
            dark:bg-violet-400/10 dark:text-violet-300
        `,
    },
});

const UNKNOWN_STATUS = Object.freeze({
    label: "Noma’lum holat",
    icon: Layers3,
    dotClass: "bg-slate-400",
    accentClass: "from-slate-400/70",
    badgeClass: `
        border-slate-200 bg-slate-100 text-slate-600
        dark:border-white/10
        dark:bg-white/[0.05] dark:text-slate-400
    `,
});

// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({
    easy: {
        label: "Oson",
        dotClass: "bg-emerald-500",
        className: "text-emerald-600 dark:text-emerald-400",
    },
    medium: {
        label: "O‘rta",
        dotClass: "bg-amber-500",
        className: "text-amber-600 dark:text-amber-400",
    },
    hard: {
        label: "Qiyin",
        dotClass: "bg-rose-500",
        className: "text-rose-600 dark:text-rose-400",
    },
});

const UNKNOWN_DIFFICULTY = Object.freeze({
    label: "Belgilanmagan",
    dotClass: "bg-slate-400",
    className: "text-slate-500 dark:text-slate-400",
});

// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[40px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border px-2.5 py-2
    text-center text-[11px] font-semibold
    transition-colors
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}
    border-slate-200 bg-white
    text-slate-700
    hover:border-cyan-300
    hover:text-cyan-700
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:border-cyan-500/30
    dark:hover:text-cyan-300
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

// =========================================================
// LIFECYCLE ACTION CONFIGURATION
// =========================================================

const ACTION_CONFIG = Object.freeze({
    publish: {
        label: "E’lon qilish",
        loadingLabel: "E’lon qilinmoqda...",
        icon: Rocket,
        className: `
            border-emerald-200
            bg-emerald-50 text-emerald-700
            hover:border-emerald-300
            hover:bg-emerald-100
            dark:border-emerald-400/15
            dark:bg-emerald-400/10
            dark:text-emerald-300
            dark:hover:bg-emerald-400/15
        `,
    },
    close: {
        label: "Topshiriqni yopish",
        loadingLabel: "Yopilmoqda...",
        icon: LockKeyhole,
        className: `
            border-amber-200
            bg-amber-50 text-amber-700
            hover:border-amber-300
            hover:bg-amber-100
            dark:border-amber-400/15
            dark:bg-amber-400/10
            dark:text-amber-300
            dark:hover:bg-amber-400/15
        `,
    },
    archive: {
        label: "Arxivlash",
        loadingLabel: "Arxivlanmoqda...",
        icon: Archive,
        className: `
            border-violet-200
            bg-violet-50 text-violet-700
            hover:border-violet-300
            hover:bg-violet-100
            dark:border-violet-400/15
            dark:bg-violet-400/10
            dark:text-violet-300
            dark:hover:bg-violet-400/15
        `,
    },
});

// =========================================================
// UZBEK DATE FORMAT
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

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

// =========================================================
// GENERAL HELPERS
// =========================================================

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const getConfig = (config, key, fallback) =>
    Object.prototype.hasOwnProperty.call(config, key)
        ? config[key]
        : fallback;

const getCatalogName = (value, fallback) => {
    if (value && typeof value === "object") {
        return (
            normalizeText(value.name) ||
            normalizeText(value.title) ||
            normalizeText(value.label) ||
            fallback
        );
    }

    if (
        typeof value === "string" &&
        value.trim() &&
        !/^\d+$/.test(value.trim())
    ) {
        return value.trim();
    }

    return fallback;
};

const getValidSlug = (value) => {
    if (
        typeof value !== "string" ||
        value.length > 180 ||
        !/^[a-zA-Z0-9_-]+$/.test(value)
    ) {
        return "";
    }

    return value;
};

const getRewardLabel = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    const reward = Number(value);

    if (
        !Number.isSafeInteger(reward) ||
        reward < 0
    ) {
        return "—";
    }

    return NUMBER_FORMATTER.format(reward);
};

// =========================================================
// DATE HELPERS
// =========================================================

const parseDate = (value) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    const date = new Date(value);

    return Number.isFinite(date.getTime())
        ? date
        : null;
};

const formatDate = (value) => {
    const date =
        value instanceof Date
            ? value
            : parseDate(value);

    if (
        !date ||
        !Number.isFinite(date.getTime())
    ) {
        return "";
    }

    const parts = Object.fromEntries(
        DATE_FORMATTER.formatToParts(date).map(
            ({ type, value }) => [type, value]
        )
    );

    const month = MONTHS[Number(parts.month) - 1];

    if (!month) {
        return "";
    }

    return (
        `${Number(parts.day)}-${month}, ` +
        `${parts.year}-yil, ` +
        `${parts.hour}:${parts.minute}`
    );
};

// =========================================================
// DEADLINE INFORMATION
// =========================================================

const getDeadlineInformation = (value) => {
    if (!value) {
        return {
            label: "Muddatsiz",
            expired: false,
            dateTime: null,
        };
    }

    const date = parseDate(value);

    if (!date) {
        return {
            label: "Noto‘g‘ri sana",
            expired: false,
            dateTime: null,
        };
    }

    return {
        label: formatDate(date),
        expired: date.getTime() <= Date.now(),
        dateTime: date.toISOString(),
    };
};

// =========================================================
// AVAILABLE LIFECYCLE ACTION
// =========================================================

const getLifecycleAction = (status) => {
    switch (status) {
        case "draft":
            return "publish";

        case "published":
            return "close";

        case "closed":
            return "archive";

        default:
            return null;
    }
};

// =========================================================
// AUDIENCE INFORMATION
// =========================================================

const getAudienceLabel = (assignment) => {
    if (assignment?.audience === "all") {
        return "Barcha foydalanuvchilar";
    }

    if (assignment?.audience === "selected") {
        const count = assignment.selected_students_count;

        if (
            Number.isSafeInteger(count) &&
            count >= 0
        ) {
            return `${NUMBER_FORMATTER.format(count)} nafar o‘quvchi`;
        }

        if (Array.isArray(assignment.selected_students)) {
            return (
                `${NUMBER_FORMATTER.format(
                    assignment.selected_students.length
                )} nafar o‘quvchi`
            );
        }

        return "Tanlangan o‘quvchilar";
    }

    return "Auditoriya belgilanmagan";
};

// =========================================================
// STATUS BADGE
// =========================================================

const StatusBadge = memo(function StatusBadge({
    config,
}) {
    return (
        <span
            className={`
                inline-flex max-w-full
                shrink-0 items-center gap-1.5
                rounded-md border
                px-2 py-1
                text-[10px] font-semibold
                ${config.badgeClass}
            `}
        >
            <span
                aria-hidden="true"
                className={`
                    h-1.5 w-1.5 shrink-0 rounded-full
                    ${config.dotClass}
                `}
            />

            <span className="min-w-0 break-words">
                {config.label}
            </span>
        </span>
    );
});

// =========================================================
// COMPACT CARD HEADER
// =========================================================

const CardHeader = memo(function CardHeader({
    topic,
    statusConfig,
}) {
    return (
        <header
            className="
                flex min-w-0 flex-wrap
                items-start justify-between gap-2
            "
        >
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <div
                    className="
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-lg border
                        border-cyan-200/80
                        bg-cyan-50 text-cyan-700
                        dark:border-cyan-400/10
                        dark:bg-cyan-400/10
                        dark:text-cyan-300
                    "
                >
                    <GraduationCap
                        size={19}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        className="
                            font-mono text-[9px]
                            font-bold tracking-wider
                            text-cyan-700 dark:text-cyan-400
                        "
                    >
                        CODE LAB
                    </p>

                    <p
                        title={topic}
                        className={`
                            mt-0.5 truncate
                            text-[11px] font-medium
                            ${MUTED_CLASS}
                        `}
                    >
                        {topic}
                    </p>
                </div>
            </div>

            <StatusBadge config={statusConfig} />
        </header>
    );
});

// =========================================================
// ASSIGNMENT TITLE AND SUMMARY
// =========================================================

const CardDescription = memo(function CardDescription({
    title,
    summary,
}) {
    return (
        <div className="min-w-0 space-y-1">
            <h3
                title={title}
                className="
                    min-w-0 line-clamp-2
                    break-words [overflow-wrap:anywhere]
                    text-base font-bold leading-snug
                    text-slate-900 dark:text-slate-100
                "
            >
                {title}
            </h3>

            <p
                title={summary || undefined}
                className={`
                    min-w-0 line-clamp-2
                    break-words [overflow-wrap:anywhere]
                    text-xs leading-relaxed
                    ${MUTED_CLASS}
                `}
            >
                {summary || "Qisqa tavsif kiritilmagan."}
            </p>
        </div>
    );
});

// =========================================================
// LANGUAGE AND DIFFICULTY
// =========================================================

const AssignmentTags = memo(function AssignmentTags({
    language,
    difficulty,
}) {
    return (
        <div
            className="
                flex min-w-0 flex-wrap
                items-center gap-x-3 gap-y-1.5
            "
        >
            <span
                className="
                    inline-flex max-w-full min-w-0
                    items-center gap-1.5
                    rounded-md border
                    border-slate-200 bg-slate-50
                    px-2 py-1
                    text-[10px] font-semibold
                    text-slate-600
                    dark:border-white/[0.08]
                    dark:bg-white/[0.035]
                    dark:text-slate-300
                "
            >
                <Code2
                    size={13}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="min-w-0 break-words">
                    {language}
                </span>
            </span>

            <span
                className={`
                    inline-flex min-w-0
                    items-center gap-1.5
                    text-[11px] font-semibold
                    ${difficulty.className}
                `}
            >
                <span
                    aria-hidden="true"
                    className={`
                        h-1.5 w-1.5 shrink-0 rounded-full
                        ${difficulty.dotClass}
                    `}
                />

                {difficulty.label}
            </span>
        </div>
    );
});

// =========================================================
// REWARD AND DEADLINE
// =========================================================

const AssignmentMetadata = memo(function AssignmentMetadata({
    reward,
    deadline,
}) {
    return (
        <dl
            className="
                min-w-0 divide-y
                divide-slate-200/80
                overflow-hidden rounded-lg border
                border-slate-200/80
                bg-slate-50/80
                dark:divide-white/[0.06]
                dark:border-white/[0.07]
                dark:bg-[#0e1520]/80
            "
        >
            {/* REWARD */}

            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between
                    gap-x-3 gap-y-1
                    px-2.5 py-2.5
                "
            >
                <dt
                    className={`
                        flex min-w-0 items-center
                        gap-2 text-[11px] font-medium
                        ${MUTED_CLASS}
                    `}
                >
                    <Coins
                        size={16}
                        strokeWidth={1.8}
                        className="
                            shrink-0 text-amber-600
                            dark:text-amber-400
                        "
                        aria-hidden="true"
                    />

                    <span className="min-w-0 break-words">
                        Maksimal mukofot
                    </span>
                </dt>

                <dd
                    className="
                        min-w-0 break-words
                        font-bold tabular-nums
                        text-sm leading-snug
                        text-amber-600 dark:text-amber-400
                    "
                >
                    {reward}

                    {reward !== "—" && (
                        <span
                            className="
                                ml-1 text-[10px]
                                font-semibold
                            "
                        >
                            FCoin
                        </span>
                    )}
                </dd>
            </div>

            {/* DEADLINE */}

            <div
                className="
                    flex min-w-0 items-start
                    gap-2 px-2.5 py-2.5
                "
            >
                <CalendarClock
                    size={16}
                    strokeWidth={1.8}
                    className={`
                        mt-0.5 shrink-0
                        ${deadline.expired
                            ? "text-rose-500"
                            : "text-cyan-600 dark:text-cyan-400"}
                    `}
                    aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                    <dt
                        className={`
                            text-[10px] font-medium
                            ${MUTED_CLASS}
                        `}
                    >
                        Topshirish muddati
                    </dt>

                    <dd
                        className={`
                            mt-1 min-w-0 break-words
                            [overflow-wrap:anywhere]
                            text-xs font-semibold
                            leading-relaxed tabular-nums
                            ${deadline.expired
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-slate-800 dark:text-slate-200"}
                        `}
                    >
                        {deadline.dateTime ? (
                            <time dateTime={deadline.dateTime}>
                                {deadline.label}
                            </time>
                        ) : (
                            deadline.label
                        )}
                    </dd>

                    {deadline.expired && (
                        <span
                            className="
                                mt-0.5 inline-block
                                text-[10px] font-medium
                                text-rose-600 dark:text-rose-400
                            "
                        >
                            Muddat tugagan
                        </span>
                    )}
                </div>
            </div>
        </dl>
    );
});

// =========================================================
// ADDITIONAL INFORMATION
// =========================================================

const AdditionalInformation = memo(
    function AdditionalInformation({
        audience,
        allUsers,
        createdAt,
        createdDateTime,
    }) {
        const AudienceIcon = allUsers
            ? Globe
            : Users;

        return (
            <div className="min-w-0 space-y-1.5">
                {/* AUDIENCE */}

                <div
                    className={`
                        flex min-w-0 items-start
                        gap-2 text-[11px]
                        leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    <AudienceIcon
                        size={14}
                        strokeWidth={1.8}
                        className="
                            mt-0.5 shrink-0
                            text-violet-500
                        "
                        aria-hidden="true"
                    />

                    <span className="min-w-0 break-words">
                        {audience}
                    </span>
                </div>

                {/* CREATION DATE */}

                {createdAt && (
                    <div
                        className={`
                            flex min-w-0 items-start
                            gap-2 text-[10px]
                            leading-relaxed
                            ${MUTED_CLASS}
                        `}
                    >
                        <Clock3
                            size={14}
                            strokeWidth={1.8}
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                        />

                        <div
                            className="
                                flex min-w-0 flex-wrap
                                gap-x-1 gap-y-0.5
                            "
                        >
                            <span>Yaratilgan:</span>

                            <time
                                dateTime={createdDateTime}
                                className="
                                    min-w-0 break-words
                                    font-medium tabular-nums
                                "
                            >
                                {createdAt}
                            </time>
                        </div>
                    </div>
                )}
            </div>
        );
    }
);

// =========================================================
// NAVIGATION ACTION
// =========================================================

const NavigationAction = memo(function NavigationAction({
    icon: Icon,
    label,
    to,
    disabled,
    externalArrow = false,
}) {
    const content = (
        <>
            <Icon
                size={15}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {label}
            </span>

            {externalArrow && (
                <ArrowUpRight
                    size={12}
                    className="shrink-0 opacity-70"
                    aria-hidden="true"
                />
            )}
        </>
    );

    if (disabled) {
        return (
            <span
                aria-disabled="true"
                className={`
                    ${SECONDARY_BUTTON_CLASS}
                    w-full cursor-not-allowed opacity-50
                `}
            >
                {content}
            </span>
        );
    }

    return (
        <Link
            to={to}
            className={`${SECONDARY_BUTTON_CLASS} w-full`}
        >
            {content}
        </Link>
    );
});

// =========================================================
// LIFECYCLE ACTION BUTTON
// =========================================================

const LifecycleAction = memo(function LifecycleAction({
    assignment,
    action,
    config,
    busy,
    disabled,
    onAction,
}) {
    if (!config || !action) {
        return null;
    }

    const Icon = busy
        ? Loader2
        : config.icon;

    const handleClick = () => {
        if (
            disabled ||
            busy ||
            typeof onAction !== "function"
        ) {
            return;
        }

        onAction(assignment, action);
    };

    return (
        <button
            type="button"
            disabled={
                disabled ||
                busy ||
                typeof onAction !== "function"
            }
            aria-busy={busy}
            onClick={handleClick}
            className={`
                ${BUTTON_CLASS}
                ${config.className}
                w-full
            `}
        >
            <Icon
                size={15}
                strokeWidth={1.8}
                className={`
                    shrink-0
                    ${busy ? "motion-safe:animate-spin" : ""}
                `}
                aria-hidden="true"
            />

            <span className="min-w-0 break-words">
                {busy
                    ? config.loadingLabel
                    : config.label}
            </span>
        </button>
    );
});

// =========================================================
// CARD ACTION BAR
// =========================================================

const CardActions = memo(function CardActions({
    assignment,
    status,
    statusConfig,
    canEdit,
    canView,
    editRoute,
    detailRoute,
    action,
    actionConfig,
    busy,
    disabled,
    onAction,
}) {
    const StatusIcon = statusConfig.icon;

    const hasNavigation = canEdit || canView;
    const hasAction = Boolean(actionConfig && action);
    const archived = status === "archived";

    if (
        !hasNavigation &&
        !hasAction &&
        !archived
    ) {
        return null;
    }

    return (
        <footer
            className="
                mt-auto min-w-0
                border-t border-slate-200/80
                bg-slate-50/60 p-3
                dark:border-white/[0.07]
                dark:bg-[#0e1520]/60
            "
        >
            <div
                className={`
                    grid min-w-0 items-center gap-2
                    ${hasNavigation && (hasAction || archived)
                        ? "grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
                        : "grid-cols-1"}
                `}
            >
                {canEdit && (
                    <NavigationAction
                        icon={FilePenLine}
                        label="Tahrirlash"
                        to={editRoute}
                        disabled={disabled}
                    />
                )}

                {canView && (
                    <NavigationAction
                        icon={Eye}
                        label="Ko‘rish"
                        to={detailRoute}
                        disabled={disabled}
                        externalArrow
                    />
                )}

                {hasAction && (
                    <LifecycleAction
                        assignment={assignment}
                        action={action}
                        config={actionConfig}
                        busy={busy}
                        disabled={disabled}
                        onAction={onAction}
                    />
                )}

                {archived && (
                    <span
                        className="
                            flex min-w-0 items-center
                            justify-center gap-1.5
                            text-center text-[10px]
                            font-medium
                            text-violet-600
                            dark:text-violet-400
                        "
                    >
                        <StatusIcon
                            size={14}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span className="min-w-0 break-words">
                            Tarixda saqlangan
                        </span>
                    </span>
                )}
            </div>
        </footer>
    );
});

// =========================================================
// MAIN MENTOR ASSIGNMENT CARD
// =========================================================

function MentorAssignmentCard({
    assignment,
    disabled = false,
    pendingAction = null,
    onAction,
    editBasePath = "/assignments/mentor",
    detailBasePath = "/assignments",
}) {
    if (
        !assignment ||
        typeof assignment !== "object" ||
        Array.isArray(assignment)
    ) {
        return null;
    }

    // =====================================================
    // ASSIGNMENT INFORMATION
    // =====================================================

    const slug = getValidSlug(assignment.slug);

    const status = normalizeText(assignment.status);

    const statusConfig = getConfig(
        STATUS_CONFIG,
        status,
        UNKNOWN_STATUS
    );

    const difficulty = getConfig(
        DIFFICULTY_CONFIG,
        assignment.difficulty,
        UNKNOWN_DIFFICULTY
    );

    const title =
        normalizeText(assignment.title) ||
        "Nomsiz topshiriq";

    const summary = normalizeText(
        assignment.summary
    );

    const topic = getCatalogName(
        assignment.topic,
        "Mavzu"
    );

    const language = getCatalogName(
        assignment.language,
        "Til belgilanmagan"
    );

    const reward = getRewardLabel(
        assignment.reward_coins
    );

    const deadline = getDeadlineInformation(
        assignment.deadline
    );

    const createdDate = parseDate(
        assignment.created_at
    );

    const createdAt = createdDate
        ? formatDate(createdDate)
        : "";

    const audience = getAudienceLabel(
        assignment
    );

    // =====================================================
    // LIFECYCLE ACTION STATE
    // =====================================================

    const action = getLifecycleAction(status);

    const actionConfig = action
        ? ACTION_CONFIG[action]
        : null;

    const isBusy = Boolean(pendingAction);

    const isDisabled =
        disabled ||
        isBusy ||
        !slug;

    const canEdit =
        status === "draft" &&
        Boolean(slug);

    const canView =
        Boolean(slug) &&
        [
            "published",
            "closed",
            "archived",
        ].includes(status);

    const editRoute =
        `${editBasePath}/${slug}/edit`;

    const detailRoute =
        `${detailBasePath}/${slug}`;

    // =====================================================
    // MAIN CARD
    // =====================================================

    return (
        <article
            aria-busy={isBusy}
            className="
                group relative isolate
                flex h-full min-w-0 flex-col
                overflow-hidden rounded-xl border
                border-slate-200/90
                bg-white shadow-sm

                hover:border-cyan-400/50
                hover:shadow-md

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95
                dark:hover:border-cyan-400/25

                transition-[border-color,box-shadow]
                duration-200
                motion-reduce:transition-none
            "
        >
            {/* STATUS ACCENT */}

            <div
                aria-hidden="true"
                className={`
                    pointer-events-none absolute
                    inset-x-0 top-0 h-[2px]
                    bg-gradient-to-r
                    ${statusConfig.accentClass}
                    via-transparent to-transparent
                `}
            />

            {/* COMPACT CARD CONTENT */}

            <div
                className="
                    min-w-0 space-y-2.5
                    p-3 sm:p-3.5
                "
            >
                <CardHeader
                    topic={topic}
                    statusConfig={statusConfig}
                />

                <CardDescription
                    title={title}
                    summary={summary}
                />

                <AssignmentTags
                    language={language}
                    difficulty={difficulty}
                />

                <AssignmentMetadata
                    reward={reward}
                    deadline={deadline}
                />

                <AdditionalInformation
                    audience={audience}
                    allUsers={assignment.audience === "all"}
                    createdAt={createdAt}
                    createdDateTime={
                        createdDate?.toISOString()
                    }
                />
            </div>

            {/* CARD ACTION BAR */}

            <CardActions
                assignment={assignment}
                status={status}
                statusConfig={statusConfig}
                canEdit={canEdit}
                canView={canView}
                editRoute={editRoute}
                detailRoute={detailRoute}
                action={action}
                actionConfig={actionConfig}
                busy={isBusy}
                disabled={isDisabled}
                onAction={onAction}
            />
        </article>
    );
}

export default memo(MentorAssignmentCard);