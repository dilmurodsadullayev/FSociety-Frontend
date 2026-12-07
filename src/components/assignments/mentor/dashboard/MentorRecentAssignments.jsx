import React, {
    memo,
} from "react";

import {
    AlertCircle,
    Archive,
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    ClipboardList,
    Clock3,
    Code2,
    Coins,
    FileText,
    Gauge,
    Lock,
    Plus,
    RefreshCw,
} from "lucide-react";

import {
    ASSIGNMENT_STATUS,

    ASSIGNMENT_DIFFICULTY,
} from "../../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR RECENT ASSIGNMENTS
// =========================================================
//
// Features:
//
// - Recent mentor assignments
// - Assignment lifecycle status
// - Difficulty indicator
// - Programming language and topic
// - FCoin reward
// - Assignment deadline
// - Assignment details navigation
// - View all assignments
// - Loading skeleton
// - Empty state
// - Error state
// - Responsive design
// - Dark and light mode
//
// Presentation-only component.
//
// The parent must supply mentor-owned assignments
// ordered by the desired server-side ordering.
//
// No API requests.
// No automatic assignment mutations.
//
// =========================================================


// =========================================================
// CONFIGURATION
// =========================================================

const DEFAULT_MAX_ITEMS = 5;

const SLUG_PATTERN = /^[a-zA-Z0-9_-]+$/;


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border
    border-slate-200

    bg-white
    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[34px]

    items-center justify-center
    gap-1.5

    rounded-lg border
    border-slate-200

    bg-white

    px-2.5 py-1.5

    text-[11px] font-semibold

    text-slate-600

    transition-colors duration-150

    enabled:hover:border-cyan-300
    enabled:hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-300

    dark:enabled:hover:border-cyan-500/30
    dark:enabled:hover:text-cyan-400

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;


// =========================================================
// ASSIGNMENT STATUS CONFIGURATION
// =========================================================

const STATUS_CONFIG = Object.freeze({
    [ASSIGNMENT_STATUS.DRAFT]: {
        label: "Qoralama",

        Icon: FileText,

        className: `
            border-slate-200
            bg-slate-100
            text-slate-600

            dark:border-slate-500/15
            dark:bg-slate-500/10
            dark:text-slate-400
        `,
    },

    [ASSIGNMENT_STATUS.PUBLISHED]: {
        label: "E’lon qilingan",

        Icon: CheckCircle2,

        className: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-500/15
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,
    },

    [ASSIGNMENT_STATUS.CLOSED]: {
        label: "Yopilgan",

        Icon: Lock,

        className: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-500/15
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },

    [ASSIGNMENT_STATUS.ARCHIVED]: {
        label: "Arxivlangan",

        Icon: Archive,

        className: `
            border-violet-200
            bg-violet-50
            text-violet-700

            dark:border-violet-500/15
            dark:bg-violet-500/10
            dark:text-violet-400
        `,
    },
});


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_CONFIG = Object.freeze({
    [ASSIGNMENT_DIFFICULTY.EASY]: {
        label: "Oson",

        className:
            "text-emerald-700 dark:text-emerald-400",
    },

    [ASSIGNMENT_DIFFICULTY.MEDIUM]: {
        label: "O‘rta",

        className:
            "text-amber-700 dark:text-amber-400",
    },

    [ASSIGNMENT_DIFFICULTY.HARD]: {
        label: "Qiyin",

        className:
            "text-red-600 dark:text-red-400",
    },
});


// =========================================================
// VALIDATION HELPERS
// =========================================================

const isRecord = (value) =>
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value);

const getText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const isCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const isValidSlug = (value) =>
    typeof value === "string" &&
    SLUG_PATTERN.test(value);

const isValidAssignment = (assignment) =>
    isRecord(assignment) &&
    isValidSlug(assignment.slug) &&
    Boolean(getText(assignment.title));

const getOwnConfig = (config, key) =>
    Object.prototype.hasOwnProperty.call(
        config,
        key
    )
        ? config[key]
        : null;


// =========================================================
// NORMALIZE CATALOG LABEL
// =========================================================

function getCatalogName(value) {
    if (typeof value === "string") {
        return value.trim();
    }

    return getText(value?.name);
}


// =========================================================
// NORMALIZE MAXIMUM ITEMS
// =========================================================

function normalizeMaxItems(value) {
    if (!Number.isSafeInteger(value)) {
        return DEFAULT_MAX_ITEMS;
    }

    return Math.max(
        1,
        Math.min(10, value)
    );
}


// =========================================================
// NORMALIZE ASSIGNMENTS
// =========================================================
//
// Preserve the order received from the backend.
//
// Remove malformed or duplicated records.
//
// =========================================================

function normalizeAssignments(assignments) {
    if (!Array.isArray(assignments)) {
        return [];
    }

    const seen = new Set();

    return assignments.filter((assignment) => {

        if (
            !isValidAssignment(assignment) ||
            seen.has(assignment.slug)
        ) {
            return false;
        }

        seen.add(assignment.slug);

        return true;
    });
}


// =========================================================
// NUMBER AND DATE FORMATTERS
// =========================================================

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");

const dateFormatter =
    new Intl.DateTimeFormat(
        "uz-UZ",
        {
            day: "numeric",

            month: "long",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit",

            hour12: false,

            timeZone: "Asia/Tashkent",
        }
    );

function formatDeadline(value) {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return null;
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return null;
    }

    return dateFormatter.format(date);
}


// =========================================================
// STATUS BADGE
// =========================================================

const AssignmentStatusBadge = memo(
    function AssignmentStatusBadge({
        assignment,
    }) {

        const config =
            getOwnConfig(
                STATUS_CONFIG,
                assignment.status
            );

        const label =
            getText(
                assignment.status_display
            ) ||
            config?.label ||
            "Holat aniqlanmagan";

        const Icon =
            config?.Icon || AlertCircle;

        const className =
            config?.className ||
            `
                border-slate-200
                bg-slate-100
                text-slate-500

                dark:border-[#344256]
                dark:bg-white/[0.035]
                dark:text-slate-400
            `;

        return (
            <span
                className={`
                    inline-flex max-w-full

                    items-center gap-1

                    rounded-md border

                    px-1.5 py-1

                    text-[10px] font-medium

                    ${className}
                `}
            >
                <Icon
                    size={12}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="break-words">
                    {label}
                </span>

            </span>
        );
    }
);


// =========================================================
// DIFFICULTY INDICATOR
// =========================================================

const AssignmentDifficulty = memo(
    function AssignmentDifficulty({
        assignment,
    }) {

        const config =
            getOwnConfig(
                DIFFICULTY_CONFIG,
                assignment.difficulty
            );

        const label =
            getText(
                assignment.difficulty_display
            ) ||
            config?.label;

        if (!label) {
            return null;
        }

        return (
            <span
                className={`
                    inline-flex items-center gap-1

                    text-[10px] font-medium

                    ${
                        config?.className ||
                        "text-slate-500 dark:text-slate-400"
                    }
                `}
            >
                <Gauge
                    size={12}
                    aria-hidden="true"
                    className="shrink-0"
                />

                {label}

            </span>
        );
    }
);


// =========================================================
// METADATA ITEM
// =========================================================

const MetadataItem = memo(
    function MetadataItem({
        Icon,

        children,

        className = "",
    }) {
        return (
            <span
                className={`
                    inline-flex min-w-0

                    items-center gap-1

                    text-[10px]

                    text-slate-500
                    dark:text-slate-400

                    ${className}
                `}
            >
                <Icon
                    size={12}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0"
                />

                <span className="min-w-0 break-words">
                    {children}
                </span>

            </span>
        );
    }
);


// =========================================================
// RECENT ASSIGNMENT ROW
// =========================================================

const RecentAssignmentRow = memo(
    function RecentAssignmentRow({
        assignment,

        disabled,

        onOpenAssignment,
    }) {

        // =================================================
        // METADATA
        // =================================================

        const language =
            getCatalogName(
                assignment.language
            );

        const topic =
            getCatalogName(
                assignment.topic
            );

        const reward =
            isCount(assignment.reward_coins)
                ? assignment.reward_coins
                : null;

        const deadline =
            formatDeadline(
                assignment.deadline
            );

        const canOpen =
            !disabled &&
            typeof onOpenAssignment === "function";


        // =================================================
        // OPEN ASSIGNMENT
        // =================================================

        const handleOpen = () => {
            if (!canOpen) {
                return;
            }

            onOpenAssignment(
                assignment
            );
        };


        // =================================================
        // RENDER
        // =================================================

        return (
            <article
                className="
                    group flex min-w-0

                    flex-wrap items-start

                    gap-2.5

                    px-3 py-3

                    transition-colors duration-150

                    hover:bg-slate-50/80

                    dark:hover:bg-white/[0.025]

                    sm:flex-nowrap
                    sm:items-center
                    sm:px-4

                    motion-reduce:transition-none
                "
            >

                {/* =========================================
                    ASSIGNMENT ICON
                ========================================= */}

                <div
                    aria-hidden="true"

                    className="
                        relative flex h-10 w-10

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
                        size={21}
                        strokeWidth={1.7}
                    />

                    <span
                        className="
                            absolute bottom-0.5
                            right-0.5

                            h-1.5 w-1.5

                            rounded-full
                            bg-cyan-500/70
                        "
                    />
                </div>


                {/* =========================================
                    ASSIGNMENT INFORMATION
                ========================================= */}

                <div className="min-w-0 flex-1">

                    <h3
                        className="
                            break-words

                            text-sm font-semibold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        {assignment.title}
                    </h3>


                    {/* Language and topic */}

                    <div
                        className="
                            mt-1.5 flex flex-wrap

                            items-center
                            gap-x-2.5 gap-y-1
                        "
                    >
                        {language && (
                            <MetadataItem
                                Icon={Code2}

                                className="
                                    text-cyan-700
                                    dark:text-cyan-400
                                "
                            >
                                {language}
                            </MetadataItem>
                        )}

                        {topic && (
                            <MetadataItem Icon={BookOpen}>
                                {topic}
                            </MetadataItem>
                        )}

                        <AssignmentDifficulty
                            assignment={assignment}
                        />

                        {reward !== null && (
                            <MetadataItem
                                Icon={Coins}

                                className="
                                    text-amber-700
                                    dark:text-amber-400
                                "
                            >
                                {
                                    numberFormatter.format(
                                        reward
                                    )
                                } FC
                            </MetadataItem>
                        )}

                    </div>


                    {/* Deadline and mobile status */}

                    <div
                        className="
                            mt-1.5 flex flex-wrap

                            items-center
                            gap-x-2 gap-y-1.5
                        "
                    >
                        {deadline && (
                            <MetadataItem Icon={Clock3}>
                                <time
                                    dateTime={
                                        assignment.deadline
                                    }
                                >
                                    {deadline}
                                </time>
                            </MetadataItem>
                        )}

                        <div className="sm:hidden">

                            <AssignmentStatusBadge
                                assignment={assignment}
                            />

                        </div>

                    </div>

                </div>


                {/* =========================================
                    DESKTOP STATUS
                ========================================= */}

                <div className="hidden shrink-0 sm:block">

                    <AssignmentStatusBadge
                        assignment={assignment}
                    />

                </div>


                {/* =========================================
                    OPEN ASSIGNMENT ACTION
                ========================================= */}

                {typeof onOpenAssignment === "function" && (
                    <button
                        type="button"

                        disabled={!canOpen}

                        onClick={handleOpen}

                        title="Topshiriqni ochish"

                        aria-label={
                            `${assignment.title} topshirig‘ini ochish`
                        }

                        className={`
                            ${BUTTON_CLASS}

                            h-9 w-9 shrink-0

                            self-center p-0
                        `}
                    >
                        <ArrowUpRight
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </button>
                )}

            </article>
        );
    }
);


// =========================================================
// RECENT ASSIGNMENTS SKELETON
// =========================================================

const RecentAssignmentsSkeleton = memo(
    function RecentAssignmentsSkeleton({
        count = 3,
    }) {
        return (
            <div
                role="status"

                aria-busy="true"

                className="
                    divide-y divide-slate-200

                    dark:divide-[#263244]

                    motion-safe:animate-pulse
                "
            >
                <span className="sr-only">
                    Topshiriqlar yuklanmoqda...
                </span>

                {Array.from(
                    {
                        length: normalizeMaxItems(count),
                    },
                    (_, index) => (
                        <div
                            key={index}

                            aria-hidden="true"

                            className="
                                flex min-w-0 items-center

                                gap-3

                                px-3 py-3

                                sm:px-4
                            "
                        >

                            <div
                                className="
                                    h-10 w-10 shrink-0

                                    rounded-lg

                                    bg-slate-200
                                    dark:bg-[#263244]
                                "
                            />

                            <div className="min-w-0 flex-1 space-y-2">

                                <div
                                    className="
                                        h-3 w-3/4

                                        rounded-md

                                        bg-slate-200
                                        dark:bg-[#334155]
                                    "
                                />

                                <div
                                    className="
                                        flex items-center gap-2
                                    "
                                >
                                    <div
                                        className="
                                            h-2 w-12 rounded

                                            bg-slate-100
                                            dark:bg-[#263244]
                                        "
                                    />

                                    <div
                                        className="
                                            h-2 w-16 rounded

                                            bg-slate-100
                                            dark:bg-[#263244]
                                        "
                                    />

                                    <div
                                        className="
                                            h-2 w-10 rounded

                                            bg-slate-100
                                            dark:bg-[#263244]
                                        "
                                    />
                                </div>

                                <div
                                    className="
                                        h-2 w-28 max-w-full

                                        rounded

                                        bg-slate-100
                                        dark:bg-[#1e293b]
                                    "
                                />

                            </div>

                            <div
                                className="
                                    hidden h-6 w-[78px]

                                    shrink-0 rounded-md

                                    bg-slate-100
                                    dark:bg-[#263244]

                                    sm:block
                                "
                            />

                            <div
                                className="
                                    h-9 w-9 shrink-0

                                    rounded-lg

                                    bg-slate-100
                                    dark:bg-[#263244]
                                "
                            />

                        </div>
                    )
                )}

            </div>
        );
    }
);


// =========================================================
// EMPTY / ERROR STATE
// =========================================================

function RecentAssignmentsMessage({
    error = false,

    title,

    description,

    disabled = false,

    onAction,
}) {

    const Icon =
        error
            ? AlertCircle
            : ClipboardList;

    const ActionIcon =
        error
            ? RefreshCw
            : Plus;

    return (
        <div
            role={error ? "alert" : undefined}

            className="
                flex min-h-[210px]

                flex-col items-center
                justify-center

                px-4 py-6

                text-center
            "
        >

            {/* State icon */}

            <div
                className={`
                    mb-3 flex h-12 w-12

                    items-center justify-center

                    rounded-xl border

                    ${
                        error
                            ? `
                                border-red-200
                                bg-red-50
                                text-red-600

                                dark:border-red-500/15
                                dark:bg-red-500/10
                                dark:text-red-400
                            `
                            : `
                                border-cyan-200
                                bg-cyan-50
                                text-cyan-700

                                dark:border-cyan-500/15
                                dark:bg-cyan-500/[0.07]
                                dark:text-cyan-400
                            `
                    }
                `}
            >
                <Icon
                    size={25}
                    strokeWidth={1.7}
                    aria-hidden="true"
                />
            </div>


            {/* Message */}

            <h3
                className="
                    text-sm font-bold

                    text-slate-900
                    dark:text-slate-100
                "
            >
                {title}
            </h3>

            <p
                className="
                    mt-1.5 max-w-xs

                    text-xs leading-relaxed

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {description}
            </p>


            {/* Action */}

            {typeof onAction === "function" && (
                <button
                    type="button"

                    disabled={disabled}

                    onClick={onAction}

                    className={`${BUTTON_CLASS} mt-3`}
                >
                    <ActionIcon
                        size={15}
                        aria-hidden="true"
                    />

                    {error
                        ? "Qayta urinish"
                        : "Topshiriq yaratish"}

                </button>
            )}

        </div>
    );
}


// =========================================================
// PANEL HEADER
// =========================================================

const RecentAssignmentsHeader = memo(
    function RecentAssignmentsHeader({
        total,

        loading,

        disabled,

        onViewAll,
    }) {
        return (
            <header
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between
                    gap-2

                    border-b border-slate-200

                    bg-slate-50/60

                    px-3 py-3

                    dark:border-[#263244]
                    dark:bg-white/[0.015]

                    sm:px-4
                "
            >

                <div className="flex min-w-0 items-center gap-2">

                    <ClipboardList
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"

                        className="
                            shrink-0

                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Oxirgi topshiriqlar
                    </h2>

                    {isCount(total) && !loading && (
                        <span
                            className="
                                rounded-md

                                bg-slate-100

                                px-1.5 py-0.5

                                font-mono text-[10px]

                                text-slate-500

                                dark:bg-white/[0.05]
                                dark:text-slate-400
                            "
                        >
                            {
                                numberFormatter.format(
                                    total
                                )
                            }
                        </span>
                    )}

                </div>


                {/* View all assignments */}

                {typeof onViewAll === "function" && (
                    <button
                        type="button"

                        disabled={disabled}

                        onClick={onViewAll}

                        className="
                            inline-flex items-center gap-1

                            rounded-md

                            px-1.5 py-1

                            text-[11px] font-semibold

                            text-cyan-700
                            dark:text-cyan-400

                            enabled:hover:bg-cyan-50
                            dark:enabled:hover:bg-cyan-500/10

                            disabled:opacity-40
                            disabled:cursor-not-allowed

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                        "
                    >
                        Barchasi

                        <ArrowRight
                            size={14}
                            aria-hidden="true"
                        />
                    </button>
                )}

            </header>
        );
    }
);


// =========================================================
// PANEL FOOTER
// =========================================================

function RecentAssignmentsFooter({
    visibleCount,

    total,
}) {
    return (
        <footer
            className="
                flex min-w-0 flex-wrap

                items-center justify-between
                gap-2

                border-t border-slate-200

                bg-slate-50/60

                px-3 py-2

                text-[10px]

                text-slate-500

                dark:border-[#263244]
                dark:bg-white/[0.015]
                dark:text-slate-400

                sm:px-4
            "
        >

            <span>
                {visibleCount} ta topshiriq ko‘rsatilmoqda

                {isCount(total) &&
                    total >= visibleCount && (
                        <>
                            {" / "}
                            Jami {numberFormatter.format(total)}
                        </>
                    )}
            </span>

            <span
                className="
                    font-mono text-[9px]

                    tracking-wider
                "
            >
                MISSION CATALOG
            </span>

        </footer>
    );
}


// =========================================================
// MAIN MENTOR RECENT ASSIGNMENTS
// =========================================================
//
// Props:
//
// assignments:
//     Mentor-owned assignments returned by the API.
//
// total:
//     Total count from server pagination.
//
// maxItems:
//     Maximum number of visible assignments.
//
// loading:
//     Assignment list loading state.
//
// error:
//     Assignment list request error.
//
// disabled:
//     Disable available actions.
//
// onOpenAssignment:
//     Receives the selected assignment object.
//
// onViewAll:
//     Open the mentor assignment catalog.
//
// onCreateAssignment:
//     Open assignment creation.
//
// onRetry:
//     Retry failed assignment requests.
//
// className:
//     Additional panel styles.
//
// =========================================================

function MentorRecentAssignments({
    assignments = null,

    total = null,

    maxItems = DEFAULT_MAX_ITEMS,

    loading = false,

    error = null,

    disabled = false,

    onOpenAssignment,

    onViewAll,

    onCreateAssignment,

    onRetry,

    className = "",
}) {

    // =====================================================
    // NORMALIZE ASSIGNMENT RECORDS
    // =====================================================

    const normalized =
        normalizeAssignments(
            assignments
        );

    const limit =
        normalizeMaxItems(maxItems);

    const visibleAssignments =
        normalized.slice(0, limit);

    const invalidResponse =
        assignments !== null &&
        (
            !Array.isArray(assignments) ||
            (
                assignments.length > 0 &&
                normalized.length === 0
            )
        );

    const hasError =
        Boolean(error) ||
        invalidResponse;

    const hasResponse =
        Array.isArray(assignments) &&
        !invalidResponse;


    // =====================================================
    // MAIN RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentorning oxirgi topshiriqlari"

            aria-busy={loading}

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* =============================================
                HEADER
            ============================================= */}

            <RecentAssignmentsHeader
                total={
                    hasError
                        ? null
                        : total
                }

                loading={loading}

                disabled={disabled}

                onViewAll={onViewAll}
            />


            {/* =============================================
                LOADING STATE
            ============================================= */}

            {loading && (
                <RecentAssignmentsSkeleton
                    count={Math.min(limit, 3)}
                />
            )}


            {/* =============================================
                ERROR STATE
            ============================================= */}

            {!loading && hasError && (
                <RecentAssignmentsMessage
                    error

                    title="Topshiriqlar yuklanmadi"

                    description="Ma’lumotlarni serverdan olishda xatolik yuz berdi. Qayta urinib ko‘ring."

                    disabled={disabled}

                    onAction={onRetry}
                />
            )}


            {/* =============================================
                UNKNOWN STATE
            ============================================= */}

            {!loading &&
                !hasError &&
                !hasResponse && (
                    <RecentAssignmentsMessage
                        title="Ma’lumot hali yuklanmagan"

                        description="Mentor topshiriqlari yuklangandan keyin shu yerda ko‘rinadi."
                    />
                )}


            {/* =============================================
                CONFIRMED EMPTY STATE
            ============================================= */}

            {!loading &&
                !hasError &&
                hasResponse &&
                normalized.length === 0 && (
                    <RecentAssignmentsMessage
                        title="Hali topshiriq yaratilmagan"

                        description="Birinchi topshirig‘ingizni yarating va o‘quvchilaringizga yangi coding mission taqdim eting."

                        disabled={disabled}

                        onAction={
                            onCreateAssignment
                        }
                    />
                )}


            {/* =============================================
                ASSIGNMENT LIST
            ============================================= */}

            {!loading &&
                !hasError &&
                visibleAssignments.length > 0 && (
                    <div
                        className="
                            divide-y divide-slate-200

                            dark:divide-[#263244]
                        "
                    >

                        {visibleAssignments.map(
                            (assignment) => (

                                <RecentAssignmentRow
                                    key={assignment.slug}

                                    assignment={assignment}

                                    disabled={disabled}

                                    onOpenAssignment={
                                        onOpenAssignment
                                    }
                                />

                            )
                        )}

                    </div>
                )}


            {/* =============================================
                FOOTER
            ============================================= */}

            {!loading &&
                !hasError &&
                visibleAssignments.length > 0 && (
                    <RecentAssignmentsFooter
                        visibleCount={
                            visibleAssignments.length
                        }

                        total={total}
                    />
                )}

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorRecentAssignments);