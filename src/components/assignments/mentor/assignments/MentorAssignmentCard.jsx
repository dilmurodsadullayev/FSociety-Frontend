import React, {
    memo,
} from "react";

import {
    AlertCircle,
    Archive,
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    Clock3,
    Code2,
    Coins,
    Eye,
    FileText,
    Gauge,
    Loader2,
    Lock,
    Pencil,
    Send,
    Users,
} from "lucide-react";

import {
    ASSIGNMENT_STATUS,
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_AUDIENCE,
} from "../../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR ASSIGNMENT CARD
// =========================================================
//
// - Assignment lifecycle
// - Dynamic management actions
// - Assignment statistics
// - Audience information
// - Reward and deadline
// - Dark / light mode
// - Responsive layout
//
// All API operations are controlled by the parent.
//
// =========================================================


// =========================================================
// ACTION IDENTIFIERS
// =========================================================

export const MENTOR_ASSIGNMENT_ACTION = Object.freeze({
    PUBLISH: "publish",
    CLOSE: "close",
    ARCHIVE: "archive",
});


// =========================================================
// STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = {
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",
        Icon: FileText,
        accent: "bg-slate-400",
        style: `
            border-slate-200 bg-slate-100
            text-slate-600

            dark:border-slate-500/15
            dark:bg-slate-500/10
            dark:text-slate-400
        `,
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",
        Icon: CheckCircle2,
        accent: "bg-emerald-500",
        style: `
            border-emerald-200 bg-emerald-50
            text-emerald-700

            dark:border-emerald-500/15
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",
        Icon: Lock,
        accent: "bg-amber-500",
        style: `
            border-amber-200 bg-amber-50
            text-amber-700

            dark:border-amber-500/15
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",
        Icon: Archive,
        accent: "bg-violet-500",
        style: `
            border-violet-200 bg-violet-50
            text-violet-700

            dark:border-violet-500/15
            dark:bg-violet-500/10
            dark:text-violet-400
        `,
    },
};

const UNKNOWN_STATUS = {
    label: "Noma’lum holat",
    Icon: AlertCircle,
    accent: "bg-slate-400",
    style: "border-slate-200 text-slate-500 dark:border-[#344256] dark:text-slate-400",
};


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = {
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",
        style: "text-emerald-700 dark:text-emerald-400",
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rta",
        style: "text-amber-700 dark:text-amber-400",
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",
        style: "text-red-600 dark:text-red-400",
    },
};


// =========================================================
// LIFECYCLE CONFIGURATION
// =========================================================

const LIFECYCLE_CONFIG = {
    [ASSIGNMENT_STATUS.DRAFT]: {
        action: MENTOR_ASSIGNMENT_ACTION.PUBLISH,
        label: "E’lon qilish",
        Icon: Send,
        style: "bg-cyan-600 text-white border-cyan-600 hover:bg-cyan-700",
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        action: MENTOR_ASSIGNMENT_ACTION.CLOSE,
        label: "Topshiriqni yopish",
        Icon: Lock,
        style: `
            border-amber-200 text-amber-700
            bg-amber-50 hover:bg-amber-100

            dark:border-amber-500/20
            dark:text-amber-400
            dark:bg-amber-500/[0.07]
            dark:hover:bg-amber-500/15
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        action: MENTOR_ASSIGNMENT_ACTION.ARCHIVE,
        label: "Arxivlash",
        Icon: Archive,
        style: `
            border-violet-200 text-violet-700
            bg-violet-50 hover:bg-violet-100

            dark:border-violet-500/20
            dark:text-violet-400
            dark:bg-violet-500/[0.07]
            dark:hover:bg-violet-500/15
        `,
    },
};


// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[36px]

    min-w-0 items-center justify-center gap-1.5

    rounded-lg border px-3 py-2

    text-[11px] font-semibold

    transition-colors duration-150

    disabled:cursor-not-allowed
    disabled:opacity-40

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-slate-200 bg-slate-50

    text-slate-700

    enabled:hover:border-cyan-300
    enabled:hover:text-cyan-700

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-300

    dark:enabled:hover:text-cyan-400
`;


// =========================================================
// VALIDATION HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const isCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const getConfig = (config, key) =>
    Object.prototype.hasOwnProperty.call(
        config,
        key
    )
        ? config[key]
        : null;

const getCatalogName = (value) =>
    typeof value === "string"
        ? value.trim()
        : getText(value?.name);

const isValidAssignment = (value) =>
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.slug === "string" &&
    /^[a-zA-Z0-9_-]+$/.test(value.slug) &&
    Boolean(getText(value.title));


// =========================================================
// FORMATTERS
// =========================================================

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

const dateFormatter =
    new Intl.DateTimeFormat("uz-UZ", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Tashkent",
    });

function formatDeadline(value) {
    if (value === null) {
        return "Muddatsiz";
    }

    if (typeof value !== "string" || !value) {
        return "Muddati aniqlanmagan";
    }

    const date = new Date(value);

    return Number.isFinite(date.getTime())
        ? dateFormatter.format(date)
        : "Muddati aniqlanmagan";
}

function getAudienceLabel(assignment) {
    if (assignment.audience === ASSIGNMENT_AUDIENCE.ALL) {
        return "Barcha o‘quvchilar";
    }

    if (assignment.audience === ASSIGNMENT_AUDIENCE.SELECTED) {
        return "Tanlangan o‘quvchilar";
    }

    return getText(assignment.audience_display) ||
        "Auditoriya aniqlanmagan";
}

function getAttemptLimit(assignment) {
    if (assignment.allow_resubmission === false) {
        return "1 ta urinish";
    }

    const limit =
        assignment.effective_max_attempts !== undefined
            ? assignment.effective_max_attempts
            : assignment.max_attempts;

    if (
        Number.isSafeInteger(limit) &&
        limit > 0
    ) {
        return `${limit} ta urinish`;
    }

    if (
        limit === null &&
        assignment.allow_resubmission === true
    ) {
        return "Cheklanmagan urinishlar";
    }

    return "Urinishlar soni aniqlanmagan";
}


// =========================================================
// STATUS BADGE
// =========================================================

const StatusBadge = memo(function StatusBadge({
    assignment,
    config,
}) {
    const Icon = config.Icon;

    return (
        <span
            className={`
                inline-flex max-w-full
                items-center gap-1.5

                rounded-md border px-2 py-1

                text-[10px] font-medium

                ${config.style}
            `}
        >
            <Icon
                size={13}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="break-words">
                {getText(assignment.status_display) ||
                    config.label}
            </span>
        </span>
    );
});


// =========================================================
// METADATA
// =========================================================

const MetaItem = memo(function MetaItem({
    Icon,
    children,
    className = "",
}) {
    return (
        <span
            className={`
                inline-flex min-w-0 items-center gap-1.5

                text-[11px]

                text-slate-500 dark:text-slate-400

                ${className}
            `}
        >
            <Icon
                size={14}
                strokeWidth={1.7}
                aria-hidden="true"
                className="shrink-0"
            />

            <span className="min-w-0 break-words">
                {children}
            </span>
        </span>
    );
});


// =========================================================
// STATISTICS ITEM
// =========================================================

const StatisticItem = memo(function StatisticItem({
    label,
    value,
    colorClass,
}) {
    const known = isCount(value);

    return (
        <div
            className="
                min-w-0 rounded-lg border

                border-slate-200 bg-slate-50

                p-2.5

                dark:border-[#263244]
                dark:bg-[#0b111b]
            "
        >
            <p
                className={`
                    break-words text-lg font-bold
                    tabular-nums

                    ${
                        known
                            ? colorClass
                            : "text-slate-400 dark:text-slate-500"
                    }
                `}
            >
                {known
                    ? numberFormatter.format(value)
                    : "—"}
            </p>

            <p
                className="
                    mt-1 break-words text-[10px]

                    text-slate-500 dark:text-slate-400
                "
            >
                {label}
            </p>
        </div>
    );
});


// =========================================================
// ASSIGNMENT STATISTICS
// =========================================================
//
// Statistics must be supplied explicitly by the parent.
//
// Never assume missing statistics equal zero.
// Never calculate totals from paginated results.length.
//
// =========================================================

const AssignmentStatistics = memo(
    function AssignmentStatistics({
        statistics,
        loading = false,
        error = null,
    }) {
        if (loading) {
            return (
                <div
                    role="status"
                    aria-busy="true"
                    className="
                        grid grid-cols-3 gap-2

                        motion-safe:animate-pulse
                    "
                >
                    <span className="sr-only">
                        Statistika yuklanmoqda...
                    </span>

                    {[0, 1, 2].map((index) => (
                        <div
                            key={index}
                            aria-hidden="true"
                            className="
                                space-y-2 rounded-lg border

                                border-slate-200
                                bg-slate-50 p-2.5

                                dark:border-[#263244]
                                dark:bg-[#0b111b]
                            "
                        >
                            <div
                                className="
                                    h-5 w-10 rounded-md

                                    bg-slate-200
                                    dark:bg-[#334155]
                                "
                            />

                            <div
                                className="
                                    h-2 w-3/4 rounded

                                    bg-slate-200
                                    dark:bg-[#263244]
                                "
                            />
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">

                    <StatisticItem
                        label="Yechimlar"
                        value={error ? null : statistics?.total}
                        colorClass="text-cyan-700 dark:text-cyan-400"
                    />

                    <StatisticItem
                        label="Navbatda"
                        value={error ? null : statistics?.pending}
                        colorClass="text-amber-700 dark:text-amber-400"
                    />

                    <StatisticItem
                        label="Qabul qilingan"
                        value={error ? null : statistics?.accepted}
                        colorClass="text-emerald-700 dark:text-emerald-400"
                    />

                </div>

                {error && (
                    <p
                        role="status"
                        className="
                            flex items-center gap-1.5

                            text-[10px]
                            text-red-600 dark:text-red-400
                        "
                    >
                        <AlertCircle size={13} />

                        Statistikani yuklab bo‘lmadi.
                    </p>
                )}
            </div>
        );
    }
);


// =========================================================
// ACTION BUTTON
// =========================================================

const ActionButton = memo(function ActionButton({
    Icon,
    children,
    onClick,
    disabled = false,
    loading = false,
    className = "",
}) {
    if (typeof onClick !== "function") {
        return null;
    }

    return (
        <button
            type="button"

            disabled={disabled || loading}
            aria-busy={loading}

            onClick={onClick}

            className={className || SECONDARY_BUTTON_CLASS}
        >
            {loading ? (
                <Loader2
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 motion-safe:animate-spin"
                />
            ) : (
                <Icon
                    size={15}
                    aria-hidden="true"
                    className="shrink-0"
                />
            )}

            <span className="min-w-0 break-words">
                {loading ? "Bajarilmoqda..." : children}
            </span>
        </button>
    );
});


// =========================================================
// MANAGEMENT ACTIONS
// =========================================================

function ManagementActions({
    assignment,
    disabled,
    busyAction,
    onView,
    onEdit,
    onOpenReviews,
    onLifecycleAction,
}) {
    const status = assignment.status;

    const isDraft =
        status === ASSIGNMENT_STATUS.DRAFT;

    const canReview = [
        ASSIGNMENT_STATUS.PUBLISHED,
        ASSIGNMENT_STATUS.CLOSED,
        ASSIGNMENT_STATUS.ARCHIVED,
    ].includes(status);

    const lifecycle =
        getConfig(LIFECYCLE_CONFIG, status);

    const locked =
        disabled || Boolean(busyAction);

    const hasLifecycleAction =
        lifecycle &&
        typeof onLifecycleAction === "function";

    return (
        <div className="space-y-2">

            {/* Preview and management navigation */}

            <div className="grid grid-cols-2 gap-2">

                <ActionButton
                    Icon={Eye}

                    disabled={locked}

                    onClick={
                        typeof onView === "function"
                            ? () => onView(assignment)
                            : undefined
                    }
                >
                    Ko‘rish
                </ActionButton>

                {isDraft && (
                    <ActionButton
                        Icon={Pencil}

                        disabled={locked}

                        onClick={
                            typeof onEdit === "function"
                                ? () => onEdit(assignment)
                                : undefined
                        }
                    >
                        Tahrirlash
                    </ActionButton>
                )}

                {canReview && (
                    <ActionButton
                        Icon={ClipboardCheck}

                        disabled={locked}

                        onClick={
                            typeof onOpenReviews === "function"
                                ? () => onOpenReviews(assignment)
                                : undefined
                        }
                    >
                        {status === ASSIGNMENT_STATUS.ARCHIVED
                            ? "Natijalar"
                            : "Tekshirish"}
                    </ActionButton>
                )}

            </div>


            {/* Lifecycle mutation */}
            {/*
                Parent must open a confirmation dialog
                before executing publish / close / archive.

                This component never dispatches mutations.
            */}

            {hasLifecycleAction && (
                <ActionButton
                    Icon={lifecycle.Icon}

                    disabled={locked}

                    loading={busyAction === lifecycle.action}

                    onClick={() =>
                        onLifecycleAction(
                            lifecycle.action,
                            assignment
                        )
                    }

                    className={`
                        ${BUTTON_CLASS}
                        ${lifecycle.style}
                        w-full
                    `}
                >
                    {lifecycle.label}
                </ActionButton>
            )}

        </div>
    );
}


// =========================================================
// MAIN MENTOR ASSIGNMENT CARD
// =========================================================

function MentorAssignmentCard({
    assignment,

    statistics = null,
    statisticsLoading = false,
    statisticsError = null,

    disabled = false,
    busyAction = null,

    onView,
    onEdit,
    onOpenReviews,
    onLifecycleAction,

    className = "",
}) {
    if (!isValidAssignment(assignment)) {
        return null;
    }

    const statusConfig =
        getConfig(
            STATUS_CONFIG,
            assignment.status
        ) || UNKNOWN_STATUS;

    const difficulty =
        getConfig(
            DIFFICULTY_CONFIG,
            assignment.difficulty
        );

    const language =
        getCatalogName(assignment.language);

    const topic =
        getCatalogName(assignment.topic);

    const reward =
        isCount(assignment.reward_coins)
            ? numberFormatter.format(
                assignment.reward_coins
            )
            : "—";

    const summary =
        getText(assignment.summary);

    const isExpired =
        assignment.is_expired === true ||
        (
            typeof assignment.deadline === "string" &&
            Number.isFinite(
                Date.parse(assignment.deadline)
            ) &&
            Date.parse(assignment.deadline) <= Date.now()
        );

    return (
        <article
            className={`
                group relative isolate

                flex min-w-0 flex-col

                overflow-hidden rounded-xl border

                border-slate-200 bg-white

                shadow-sm

                transition-colors duration-150

                hover:border-slate-300

                dark:border-[#263244]
                dark:bg-[#111925]
                dark:hover:border-[#344256]

                motion-reduce:transition-none

                ${className}
            `}
        >

            {/* =============================================
                STATUS ACCENT
            ============================================= */}

            <div
                aria-hidden="true"
                className={`
                    h-[2px] shrink-0
                    ${statusConfig.accent}
                `}
            />


            {/* Decorative background */}

            <div
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    -right-12 -top-20 -z-10

                    h-48 w-48 rounded-full

                    bg-cyan-500/[0.045] blur-3xl
                "
            />


            {/* =============================================
                CARD CONTENT
            ============================================= */}

            <div className="flex flex-1 flex-col gap-3 p-3.5">

                {/* Mission header */}

                <div className="flex min-w-0 items-center gap-3">

                    <div
                        className="
                            flex h-11 w-11

                            shrink-0 items-center
                            justify-center

                            rounded-lg border

                            border-cyan-200
                            bg-cyan-50
                            text-cyan-700

                            dark:border-cyan-500/15
                            dark:bg-cyan-500/[0.07]
                            dark:text-cyan-400
                        "
                    >
                        <Code2
                            size={24}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">

                        <p
                            className="
                                font-mono text-[9px]

                                tracking-widest

                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            MISSION
                            {isCount(assignment.id)
                                ? ` #${String(assignment.id).padStart(3, "0")}`
                                : ""}
                        </p>

                        <h3
                            title={assignment.title}
                            className="
                                mt-1 line-clamp-2

                                break-words

                                text-sm font-bold

                                leading-snug

                                text-slate-950
                                dark:text-white
                            "
                        >
                            {assignment.title}
                        </h3>

                    </div>

                    {typeof onView === "function" && (
                        <button
                            type="button"

                            disabled={disabled || Boolean(busyAction)}

                            aria-label={`${assignment.title} topshirig‘ini ochish`}

                            onClick={() => onView(assignment)}

                            className="
                                flex h-8 w-8 shrink-0

                                items-center justify-center

                                rounded-md

                                text-slate-400

                                enabled:hover:bg-cyan-50
                                enabled:hover:text-cyan-600

                                dark:enabled:hover:bg-cyan-500/10
                                dark:enabled:hover:text-cyan-400

                                disabled:opacity-40

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-500
                            "
                        >
                            <ArrowUpRight size={17} />
                        </button>
                    )}

                </div>


                {/* Assignment status and reward */}

                <div className="flex flex-wrap items-center justify-between gap-2">

                    <StatusBadge
                        assignment={assignment}
                        config={statusConfig}
                    />

                    <MetaItem
                        Icon={Coins}

                        className="
                            font-semibold
                            text-amber-700 dark:text-amber-400
                        "
                    >
                        {reward} FC
                    </MetaItem>

                </div>


                {/* Summary */}

                {summary && (
                    <p
                        className="
                            line-clamp-2 break-words

                            text-xs leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {summary}
                    </p>
                )}


                {/* Language, topic, difficulty */}

                <div className="flex flex-wrap gap-x-3 gap-y-1.5">

                    {language && (
                        <MetaItem
                            Icon={Code2}

                            className="
                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            {language}
                        </MetaItem>
                    )}

                    {topic && (
                        <MetaItem Icon={BookOpen}>
                            {topic}
                        </MetaItem>
                    )}

                    {difficulty && (
                        <MetaItem
                            Icon={Gauge}
                            className={difficulty.style}
                        >
                            {getText(
                                assignment.difficulty_display
                            ) || difficulty.label}
                        </MetaItem>
                    )}

                </div>


                {/* =========================================
                    REAL SERVER STATISTICS
                ========================================= */}

                <div className="mt-auto">

                    <AssignmentStatistics
                        statistics={statistics}
                        loading={statisticsLoading}
                        error={statisticsError}
                    />

                </div>


                {/* =========================================
                    ASSIGNMENT RULES
                ========================================= */}

                <div
                    className="
                        flex flex-col gap-2

                        border-t border-slate-200

                        pt-3

                        dark:border-[#263244]
                    "
                >

                    <MetaItem Icon={Users}>
                        {getAudienceLabel(assignment)}
                    </MetaItem>

                    <MetaItem Icon={ClipboardCheck}>
                        {getAttemptLimit(assignment)}
                    </MetaItem>

                    <MetaItem
                        Icon={Clock3}

                        className={
                            isExpired
                                ? "text-red-600 dark:text-red-400"
                                : ""
                        }
                    >
                        {isExpired && "Muddati tugagan · "}

                        {formatDeadline(
                            assignment.deadline
                        )}
                    </MetaItem>

                </div>

            </div>


            {/* =============================================
                MENTOR MANAGEMENT CONTROLS
            ============================================= */}

            <footer
                className="
                    shrink-0

                    border-t border-slate-200

                    bg-slate-50/70

                    p-3

                    dark:border-[#263244]
                    dark:bg-[#101925]
                "
            >

                <ManagementActions
                    assignment={assignment}

                    disabled={disabled}
                    busyAction={busyAction}

                    onView={onView}
                    onEdit={onEdit}
                    onOpenReviews={onOpenReviews}

                    onLifecycleAction={onLifecycleAction}
                />

            </footer>

        </article>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorAssignmentCard);