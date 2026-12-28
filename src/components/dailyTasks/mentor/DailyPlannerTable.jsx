import React, {
    memo,
} from "react";

import {
    AlertCircle,
    CalendarDays,
    CalendarPlus,
    CheckCircle2,
    ChevronRight,
    Clock3,
    FileText,
    Globe,
    RefreshCw,
    Search,
    Users,
    X,
    XCircle,
    Zap,
} from "lucide-react";


// ============================================================
// PLANNER HELPERS
// ============================================================

import {
    DAILY_PLANNER_MONTHS,

    normalizePlannerDate,
} from "./DailyPlannerCalendar";

import {
    DAILY_PLANNER_STATUS,

    normalizeDailyPlannerCount,

    formatDailyPlannerCount,
} from "./DailyPlannerStats";


// ============================================================
// FSOCIETY — DAILY PLANNER TABLE
// ============================================================
//
// Responsibilities:
//
// - Compact daily plan catalog
// - Plan search
// - Plan status badges
// - Audience information
// - Selected plan highlighting
// - Accessible plan selection
// - Loading skeleton
// - Empty states
// - Error handling
// - Pagination slot
// - Responsive table
// - Dark / light mode
//
// All API requests and filters are controlled
// by the parent page.
//
// ============================================================


// ============================================================
// CONSTANTS
// ============================================================

const DEFAULT_SKELETON_ROWS = 6;

const EMPTY_ARRAY = Object.freeze([]);

export const DAILY_PLANNER_DETAILS_ID =
    "daily-planner-details";


// ============================================================
// SHARED PANEL STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0

    overflow-hidden

    rounded-2xl
    border
    border-slate-200

    bg-white/95

    shadow-sm

    dark:border-slate-700/70
    dark:bg-[#101a2b]/95
`;


// ============================================================
// STATUS CONFIGURATION
// ============================================================

const STATUS_CONFIG = Object.freeze({

    [DAILY_PLANNER_STATUS.DRAFT]: {

        label: "Qoralama",

        Icon: FileText,

        className: `
            border-slate-500/10

            bg-slate-500/10

            text-slate-600
            dark:text-slate-300
        `,
    },


    [DAILY_PLANNER_STATUS.SCHEDULED]: {

        label: "Rejalashtirilgan",

        Icon: Clock3,

        className: `
            border-violet-500/15

            bg-violet-500/10

            text-violet-700
            dark:text-violet-400
        `,
    },


    [DAILY_PLANNER_STATUS.ACTIVE]: {

        label: "Faol",

        Icon: Zap,

        className: `
            border-emerald-500/15

            bg-emerald-500/10

            text-emerald-700
            dark:text-emerald-400
        `,
    },


    [DAILY_PLANNER_STATUS.COMPLETED]: {

        label: "Yakunlangan",

        Icon: CheckCircle2,

        className: `
            border-cyan-500/15

            bg-cyan-500/10

            text-cyan-700
            dark:text-cyan-400
        `,
    },


    [DAILY_PLANNER_STATUS.CANCELLED]: {

        label: "Bekor qilingan",

        Icon: XCircle,

        className: `
            border-rose-500/15

            bg-rose-500/10

            text-rose-700
            dark:text-rose-400
        `,
    },


    unknown: {

        label: "Holat noma’lum",

        Icon: AlertCircle,

        className: `
            border-slate-500/10

            bg-slate-500/10

            text-slate-500
            dark:text-slate-400
        `,
    },

});


// ============================================================
// PLAN ID NORMALIZATION
// ============================================================
//
// Plan IDs may be strings or integers.
//
// Do not assume every resource uses an integer ID.
//
// ============================================================

export const normalizeDailyPlannerPlanId = (
    value
) => {

    if (
        typeof value === "number"
    ) {

        return (
            Number.isSafeInteger(value) &&
            value > 0
        )

            ? String(value)

            : null;
    }

    if (
        typeof value === "string" &&
        value.trim()
    ) {

        return value.trim();
    }

    return null;
};


// ============================================================
// GET PLAN ID
// ============================================================

export const getDailyPlannerPlanId = (
    plan
) => {

    return normalizeDailyPlannerPlanId(
        plan?.plan_id
    );
};


// ============================================================
// STATUS CONFIG HELPER
// ============================================================

export const getDailyPlannerStatusConfig = (
    status
) => {

    if (
        typeof status === "string" &&

        Object.prototype.hasOwnProperty.call(
            STATUS_CONFIG,

            status
        )
    ) {

        return STATUS_CONFIG[status];
    }

    return STATUS_CONFIG.unknown;
};


// ============================================================
// AUDIENCE LABEL
// ============================================================

export const getDailyPlannerAudienceLabel = (
    audience
) => {

    if (audience === "all") {

        return "Barcha o‘quvchilar";
    }

    if (audience === "selected") {

        return "Tanlangan o‘quvchilar";
    }

    return "Auditoriya noma’lum";
};


// ============================================================
// FORMAT PLAN DATE
// ============================================================

export const formatDailyPlannerPlanDate = (
    value,

    short = false
) => {

    const date =
        normalizePlannerDate(value);

    if (!date) {
        return "—";
    }

    const [
        year,
        month,
        day,
    ] = date
        .split("-")
        .map(Number);

    const monthName =
        DAILY_PLANNER_MONTHS[
            month - 1
        ].toLowerCase();

    if (short) {

        return (
            `${day} ` +
            monthName.slice(0, 3)
        );
    }

    return (
        `${day}-${monthName}, ` +
        `${year}-yil`
    );
};


// ============================================================
// SAFE PLAN TITLE
// ============================================================

const getPlanTitle = (plan) => {

    if (
        typeof plan?.title === "string" &&
        plan.title.trim()
    ) {

        return plan.title.trim();
    }

    return "Nomsiz reja";
};


// ============================================================
// DAILY PLANNER STATUS BADGE
// ============================================================
//
// Exported for use in:
//
// - Planner table
// - Plan details
// - Future planner cards
//
// ============================================================

export const DailyPlannerStatusBadge = memo(
    function DailyPlannerStatusBadge({
        status,

        showIcon = false,

        className = "",
    }) {

        const config =
            getDailyPlannerStatusConfig(
                status
            );

        const Icon = config.Icon;

        return (
            <span
                className={`
                    inline-flex
                    max-w-full

                    items-center
                    gap-1.5

                    rounded-md
                    border

                    px-2
                    py-1

                    text-[10px]
                    font-semibold
                    leading-tight

                    sm:text-xs

                    ${config.className}

                    ${className}
                `}
            >

                {showIcon ? (

                    <Icon
                        size={13}

                        aria-hidden="true"

                        className="shrink-0"
                    />

                ) : (

                    <span
                        aria-hidden="true"

                        className="
                            h-1.5
                            w-1.5

                            shrink-0

                            rounded-full

                            bg-current
                        "
                    />

                )}

                <span>

                    {config.label}

                </span>

            </span>
        );
    }
);


// ============================================================
// PLAN AUDIENCE
// ============================================================

export const DailyPlannerAudience = memo(
    function DailyPlannerAudience({
        audience,

        className = "",
    }) {

        const Icon =
            audience === "all"
                ? Globe
                : Users;

        return (
            <span
                className={`
                    inline-flex
                    min-w-0

                    items-center
                    gap-1.5

                    text-[11px]
                    font-medium

                    text-slate-500
                    dark:text-slate-400

                    ${className}
                `}
            >

                <Icon
                    size={14}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className="shrink-0"
                />

                <span className="break-words">

                    {
                        getDailyPlannerAudienceLabel(
                            audience
                        )
                    }

                </span>

            </span>
        );
    }
);


// ============================================================
// PLAN DATE BADGE
// ============================================================

const DailyPlannerDateBadge = memo(
    function DailyPlannerDateBadge({
        date,
    }) {

        return (
            <time
                dateTime={
                    normalizePlannerDate(date) ??
                    undefined
                }

                title={
                    formatDailyPlannerPlanDate(
                        date
                    )
                }

                className="
                    inline-flex

                    items-center
                    justify-center

                    whitespace-nowrap

                    rounded-md
                    border
                    border-violet-500/15

                    bg-violet-500/10

                    px-2
                    py-1

                    text-xs
                    font-semibold

                    text-violet-700

                    dark:text-violet-300
                "
            >

                {
                    formatDailyPlannerPlanDate(
                        date,

                        true
                    )
                }

            </time>
        );
    }
);


// ============================================================
// SEARCH TOOLBAR
// ============================================================

const DailyPlannerToolbar = memo(
    function DailyPlannerToolbar({
        search = "",

        totalCount = null,

        refreshing = false,

        disabled = false,

        onSearchChange,
    }) {

        const safeSearch =

            typeof search === "string"

                ? search

                : "";

        const count =
            normalizeDailyPlannerCount(
                totalCount
            );

        const searchDisabled = (
            disabled ||

            typeof onSearchChange !==
                "function"
        );


        return (
            <div
                className="
                    flex
                    min-w-0

                    flex-wrap
                    items-center
                    gap-2

                    border-b
                    border-slate-200

                    p-3

                    dark:border-slate-800
                "
            >

                {/* SEARCH INPUT */}

                <div
                    className="
                        relative

                        min-w-0

                        flex-1
                        basis-48
                    "
                >

                    <Search
                        size={17}

                        aria-hidden="true"

                        className="
                            pointer-events-none

                            absolute

                            left-3
                            top-1/2

                            -translate-y-1/2

                            text-slate-400
                        "
                    />

                    <input
                        type="search"

                        value={safeSearch}

                        disabled={
                            searchDisabled
                        }

                        maxLength={200}

                        placeholder="Reja qidirish..."

                        aria-label="Kunlik reja qidirish"

                        autoComplete="off"

                        onChange={(event) =>
                            onSearchChange(
                                event.target.value
                            )
                        }

                        className="
                            h-10
                            w-full

                            rounded-lg
                            border
                            border-slate-200

                            bg-slate-50

                            pl-10
                            pr-10

                            text-sm

                            text-slate-900

                            outline-none

                            transition-colors

                            placeholder:text-slate-400

                            focus:border-cyan-500/50
                            focus:ring-2
                            focus:ring-cyan-500/15

                            disabled:opacity-50

                            dark:border-slate-700
                            dark:bg-slate-950/40
                            dark:text-slate-100

                            [&::-webkit-search-cancel-button]:appearance-none
                        "
                    />

                    {safeSearch && (

                        <button
                            type="button"

                            disabled={
                                searchDisabled
                            }

                            title="Qidiruvni tozalash"

                            aria-label="Qidiruvni tozalash"

                            onClick={() =>
                                onSearchChange("")
                            }

                            className="
                                absolute

                                right-2
                                top-1/2

                                -translate-y-1/2

                                rounded-md

                                p-1.5

                                text-slate-400

                                hover:bg-slate-500/10
                                hover:text-cyan-600

                                disabled:opacity-50

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-cyan-500

                                dark:hover:text-cyan-400
                            "
                        >

                            <X size={15} />

                        </button>

                    )}

                </div>


                {/* REQUEST STATUS */}

                {refreshing && (

                    <RefreshCw
                        size={15}

                        aria-label="Rejalar yangilanmoqda"

                        className="
                            shrink-0

                            text-cyan-500

                            motion-safe:animate-spin
                        "
                    />

                )}


                {/* RESULT COUNTER */}

                {count !== null && (

                    <span
                        className="
                            inline-flex
                            shrink-0

                            items-center
                            gap-1.5

                            rounded-md

                            bg-slate-100

                            px-2.5
                            py-2

                            text-xs
                            font-medium

                            text-slate-600

                            dark:bg-slate-800
                            dark:text-slate-300
                        "
                    >

                        {
                            formatDailyPlannerCount(
                                count
                            )
                        } ta natija

                    </span>

                )}

            </div>
        );
    }
);


// ============================================================
// TABLE HEAD
// ============================================================

const DailyPlannerTableHead = memo(
    function DailyPlannerTableHead() {

        return (
            <thead
                className="
                    border-b
                    border-slate-200

                    bg-slate-50

                    text-xs
                    font-semibold

                    text-slate-500

                    dark:border-slate-800
                    dark:bg-slate-800/60
                    dark:text-slate-400
                "
            >

                <tr>

                    <th
                        scope="col"

                        className="
                            hidden

                            w-[105px]

                            px-4
                            py-3

                            text-left

                            sm:table-cell
                        "
                    >

                        Sana

                    </th>


                    <th
                        scope="col"

                        className="
                            px-3
                            py-3

                            text-left

                            sm:px-4
                        "
                    >

                        Reja nomi

                    </th>


                    <th
                        scope="col"

                        className="
                            hidden

                            px-4
                            py-3

                            text-left

                            xl:table-cell
                        "
                    >

                        Auditoriya

                    </th>


                    <th
                        scope="col"

                        className="
                            w-[112px]

                            px-2
                            py-3

                            text-left

                            sm:w-[160px]
                            sm:px-3
                        "
                    >

                        Holat

                    </th>


                    <th
                        scope="col"

                        className="
                            hidden

                            w-10

                            sm:table-cell
                        "
                    >

                        <span className="sr-only">

                            Rejani ochish

                        </span>

                    </th>

                </tr>

            </thead>
        );
    }
);


// ============================================================
// DAILY PLAN TABLE ROW
// ============================================================

const DailyPlannerTableRow = memo(
    function DailyPlannerTableRow({
        plan,

        selected = false,

        disabled = false,

        onSelectPlan,
    }) {

        const planId =
            getDailyPlannerPlanId(plan);

        const title =
            getPlanTitle(plan);

        const interactionDisabled = (
            disabled ||

            !planId ||

            typeof onSelectPlan !==
                "function"
        );


        // ====================================================
        // OPEN OR CLOSE PLAN
        // ====================================================

        const handleSelect = () => {

            if (interactionDisabled) {
                return;
            }

            onSelectPlan(planId);
        };


        return (
            <tr
                onClick={
                    interactionDisabled

                        ? undefined

                        : handleSelect
                }

                className={`
                    group

                    border-b
                    border-slate-200

                    transition-colors

                    last:border-b-0

                    dark:border-slate-800

                    ${
                        interactionDisabled

                            ? ""

                            : "cursor-pointer"
                    }

                    ${
                        selected

                            ? `
                                bg-cyan-500/[0.07]

                                dark:bg-cyan-500/10
                            `

                            : `
                                hover:bg-slate-50

                                dark:hover:bg-slate-800/40
                            `
                    }
                `}
            >

                {/* =========================================
                    DESKTOP DATE
                ========================================= */}

                <td
                    className={`
                        hidden

                        border-l-[3px]

                        px-3
                        py-3

                        align-middle

                        sm:table-cell

                        ${
                            selected

                                ? "border-l-cyan-500"

                                : "border-l-transparent"
                        }
                    `}
                >

                    <DailyPlannerDateBadge
                        date={plan.date}
                    />

                </td>


                {/* =========================================
                    PLAN TITLE
                ========================================= */}

                <td
                    className="
                        min-w-0

                        px-3
                        py-3

                        align-middle

                        sm:px-4
                    "
                >

                    <button
                        type="button"

                        disabled={
                            interactionDisabled
                        }

                        title={title}

                        aria-label={
                            `${title} rejasini ${
                                selected
                                    ? "yopish"
                                    : "ochish"
                            }`
                        }

                        aria-expanded={selected}

                        aria-controls={
                            selected

                                ? DAILY_PLANNER_DETAILS_ID

                                : undefined
                        }

                        onClick={(event) => {

                            event.stopPropagation();

                            handleSelect();
                        }}

                        className={`
                            block
                            max-w-full

                            break-words

                            rounded-sm

                            text-left
                            text-sm
                            font-semibold

                            transition-colors

                            disabled:cursor-default

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            ${
                                selected

                                    ? `
                                        text-cyan-800

                                        dark:text-cyan-300
                                    `

                                    : `
                                        text-slate-800

                                        group-hover:text-cyan-700

                                        dark:text-slate-100

                                        dark:group-hover:text-cyan-400
                                    `
                            }
                        `}
                    >

                        {title}

                    </button>


                    {/* MOBILE DATE */}

                    <span
                        className="
                            mt-1

                            block

                            text-[10px]
                            font-medium

                            text-violet-700

                            dark:text-violet-400

                            sm:hidden
                        "
                    >

                        {
                            formatDailyPlannerPlanDate(
                                plan.date
                            )
                        }

                    </span>


                    {/* COMPACT AUDIENCE */}

                    <div
                        className="
                            mt-1

                            xl:hidden
                        "
                    >

                        <DailyPlannerAudience
                            audience={
                                plan.audience
                            }
                        />

                    </div>

                </td>


                {/* =========================================
                    DESKTOP AUDIENCE
                ========================================= */}

                <td
                    className="
                        hidden

                        px-4
                        py-3

                        align-middle

                        xl:table-cell
                    "
                >

                    <DailyPlannerAudience
                        audience={
                            plan.audience
                        }
                    />

                </td>


                {/* =========================================
                    STATUS
                ========================================= */}

                <td
                    className="
                        px-2
                        py-3

                        align-middle

                        sm:px-3
                    "
                >

                    <DailyPlannerStatusBadge
                        status={plan.status}
                    />

                </td>


                {/* =========================================
                    OPEN INDICATOR
                ========================================= */}

                <td
                    className="
                        hidden

                        px-2

                        align-middle

                        sm:table-cell
                    "
                >

                    <ChevronRight
                        size={17}

                        aria-hidden="true"

                        className={`
                            mx-auto

                            motion-safe:transition-transform

                            ${
                                selected

                                    ? `
                                        rotate-90

                                        text-cyan-600

                                        dark:text-cyan-400
                                    `

                                    : `
                                        text-slate-400

                                        group-hover:text-cyan-500
                                    `
                            }
                        `}
                    />

                </td>

            </tr>
        );
    }
);


// ============================================================
// TABLE LOADING SKELETON
// ============================================================

export const DailyPlannerTableSkeleton = memo(
    function DailyPlannerTableSkeleton({
        rows = DEFAULT_SKELETON_ROWS,
    }) {

        const safeRows = (
            Number.isSafeInteger(rows) &&
            rows > 0
        )

            ? Math.min(rows, 20)

            : DEFAULT_SKELETON_ROWS;


        return (
            <div
                role="status"

                aria-busy="true"
            >

                <span className="sr-only">

                    Kunlik rejalar yuklanmoqda.

                </span>

                <table
                    aria-hidden="true"

                    className="
                        w-full
                        table-fixed

                        sm:table-auto
                    "
                >

                    <DailyPlannerTableHead />

                    <tbody>

                        {Array.from(
                            { length: safeRows },

                            (_, index) => (

                                <tr
                                    key={index}

                                    className="
                                        border-b
                                        border-slate-200

                                        last:border-b-0

                                        dark:border-slate-800
                                    "
                                >

                                    <td
                                        className="
                                            hidden

                                            px-4
                                            py-4

                                            sm:table-cell
                                        "
                                    >

                                        <div
                                            className="
                                                h-7
                                                w-16

                                                rounded-md

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60
                                            "
                                        />

                                    </td>


                                    <td
                                        className="
                                            space-y-2

                                            px-3
                                            py-4
                                        "
                                    >

                                        <div
                                            className="
                                                h-3
                                                w-4/5
                                                max-w-48

                                                rounded

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60
                                            "
                                        />

                                        <div
                                            className="
                                                h-2.5
                                                w-2/3
                                                max-w-32

                                                rounded

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60

                                                xl:hidden
                                            "
                                        />

                                    </td>


                                    <td
                                        className="
                                            hidden

                                            px-4

                                            xl:table-cell
                                        "
                                    >

                                        <div
                                            className="
                                                h-3
                                                w-28

                                                rounded

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60
                                            "
                                        />

                                    </td>


                                    <td className="px-2">

                                        <div
                                            className="
                                                h-6
                                                w-full
                                                max-w-24

                                                rounded-md

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60
                                            "
                                        />

                                    </td>


                                    <td
                                        className="
                                            hidden

                                            px-2

                                            sm:table-cell
                                        "
                                    >

                                        <div
                                            className="
                                                mx-auto

                                                h-4
                                                w-4

                                                rounded

                                                bg-slate-200

                                                motion-safe:animate-pulse

                                                dark:bg-slate-700/60
                                            "
                                        />

                                    </td>

                                </tr>

                            )
                        )}

                    </tbody>

                </table>

            </div>
        );
    }
);


// ============================================================
// EMPTY STATE
// ============================================================

const DailyPlannerEmpty = memo(
    function DailyPlannerEmpty({
        hasActiveFilters,

        onResetFilters,
    }) {

        const Icon =
            hasActiveFilters
                ? Search
                : CalendarPlus;

        return (
            <div
                className="
                    flex
                    min-w-0

                    flex-col

                    items-center
                    justify-center

                    px-4
                    py-10

                    text-center
                "
            >

                <div
                    className="
                        mb-3

                        flex
                        h-12
                        w-12

                        items-center
                        justify-center

                        rounded-xl

                        bg-cyan-500/10

                        text-cyan-600

                        dark:text-cyan-400
                    "
                >

                    <Icon
                        size={24}
                        aria-hidden="true"
                    />

                </div>


                <h3
                    className="
                        text-sm
                        font-bold

                        text-slate-800

                        dark:text-slate-100
                    "
                >

                    {
                        hasActiveFilters

                            ? "Rejalar topilmadi"

                            : "Hali kunlik reja yo‘q"
                    }

                </h3>


                <p
                    className="
                        mt-1

                        max-w-xs

                        text-xs
                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    {
                        hasActiveFilters

                            ? "Tanlangan sana yoki filtrlarga mos reja mavjud emas."

                            : "Birinchi kunlik rejani yaratish uchun «Yangi reja» tugmasini bosing."
                    }

                </p>


                {(
                    hasActiveFilters &&

                    typeof onResetFilters ===
                        "function"
                ) && (

                    <button
                        type="button"

                        onClick={() =>
                            onResetFilters()
                        }

                        className="
                            mt-4

                            rounded-lg
                            border
                            border-cyan-500/20

                            bg-cyan-500/5

                            px-3
                            py-2

                            text-xs
                            font-semibold

                            text-cyan-700

                            hover:bg-cyan-500/10

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            dark:text-cyan-300
                        "
                    >

                        Filtrlarni tozalash

                    </button>

                )}

            </div>
        );
    }
);


// ============================================================
// ERROR NOTICE
// ============================================================

const DailyPlannerTableError = memo(
    function DailyPlannerTableError({
        error,

        loading,

        onRetry,
    }) {

        const message =

            typeof error === "string"

                ? error

                : error?.message ||
                    "Rejalarni yuklab bo‘lmadi.";


        return (
            <div
                role="alert"

                className="
                    flex
                    flex-wrap

                    items-center
                    justify-between

                    gap-3

                    border-b
                    border-rose-500/15

                    bg-rose-500/5

                    p-4
                "
            >

                <div
                    className="
                        flex
                        min-w-0

                        items-center
                        gap-2

                        text-xs

                        text-rose-700

                        dark:text-rose-400
                    "
                >

                    <AlertCircle
                        size={18}

                        className="shrink-0"

                        aria-hidden="true"
                    />

                    <span className="break-words">

                        {message}

                    </span>

                </div>


                {typeof onRetry === "function" && (

                    <button
                        type="button"

                        disabled={loading}

                        onClick={() =>
                            onRetry()
                        }

                        className="
                            inline-flex

                            items-center
                            gap-1.5

                            rounded-lg

                            px-3
                            py-2

                            text-xs
                            font-semibold

                            text-rose-700

                            hover:bg-rose-500/10

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-rose-500

                            disabled:opacity-50

                            dark:text-rose-400
                        "
                    >

                        <RefreshCw
                            size={14}

                            className={
                                loading

                                    ? "motion-safe:animate-spin"

                                    : ""
                            }
                        />

                        Qayta urinish

                    </button>

                )}

            </div>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER TABLE
// ============================================================

function DailyPlannerTable({
    plans = EMPTY_ARRAY,

    totalCount = null,

    selectedPlanId = null,

    search = "",

    loading = false,

    refreshing = false,

    error = null,

    disabled = false,

    hasActiveFilters = false,

    onSelectPlan,

    onSearchChange,

    onResetFilters,

    onRetry,

    footer = null,

    className = "",
}) {

    // ========================================================
    // NORMALIZE RESULTS
    // ========================================================

    const safePlans =
        Array.isArray(plans)

            ? plans

            : EMPTY_ARRAY;

    const activePlanId =
        normalizeDailyPlannerPlanId(
            selectedPlanId
        );

    const isBusy =
        loading || refreshing;

    const hasResults =
        safePlans.length > 0;


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            aria-label="Kunlik rejalar ro‘yxati"

            aria-busy={isBusy}

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* ============================================
                SEARCH TOOLBAR
            ============================================ */}

            <DailyPlannerToolbar
                search={search}

                totalCount={totalCount}

                refreshing={refreshing}

                disabled={disabled}

                onSearchChange={
                    onSearchChange
                }
            />


            {/* ============================================
                ERROR
            ============================================ */}

            {error && (

                <DailyPlannerTableError
                    error={error}

                    loading={isBusy}

                    onRetry={onRetry}
                />

            )}


            {/* ============================================
                INITIAL LOADING
            ============================================ */}

            {loading && !hasResults ? (

                <DailyPlannerTableSkeleton />

            ) : hasResults ? (

                <div
                    className="
                        min-w-0

                        overflow-x-auto
                    "
                >

                    <table
                        className="
                            w-full
                            table-fixed

                            sm:table-auto
                        "
                    >

                        <DailyPlannerTableHead />

                        <tbody>

                            {safePlans.map(
                                (plan, index) => {

                                    const planId =
                                        getDailyPlannerPlanId(
                                            plan
                                        );

                                    return (

                                        <DailyPlannerTableRow
                                            key={
                                                planId ??
                                                `invalid-${index}`
                                            }

                                            plan={plan}

                                            selected={
                                                planId !== null &&

                                                planId ===
                                                activePlanId
                                            }

                                            disabled={
                                                disabled ||
                                                isBusy
                                            }

                                            onSelectPlan={
                                                onSelectPlan
                                            }
                                        />

                                    );
                                }
                            )}

                        </tbody>

                    </table>

                </div>

            ) : !error && !refreshing ? (

                <DailyPlannerEmpty
                    hasActiveFilters={
                        hasActiveFilters ||
                        Boolean(search.trim())
                    }

                    onResetFilters={
                        onResetFilters
                    }
                />

            ) : null}


            {/* ============================================
                PAGINATION SLOT
            ============================================ */}

            {footer && (

                <div
                    className="
                        border-t
                        border-slate-200

                        px-3
                        py-3

                        dark:border-slate-800
                    "
                >

                    {footer}

                </div>

            )}

        </section>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerTable
);