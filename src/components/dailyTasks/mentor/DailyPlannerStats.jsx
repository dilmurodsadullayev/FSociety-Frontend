import React, {
    memo,
} from "react";

import {
    CalendarDays,
    FileText,
    Send,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
} from "lucide-react";


// ============================================================
// FSOCIETY — DAILY PLANNER STATISTICS
// ============================================================
//
// Responsibilities:
//
// - Total daily plans
// - Draft plans
// - Published plans
// - Completed plans
// - Shared status filter constants
// - Safe statistics normalization
// - Loading states
// - Error states
// - Dark / light mode
// - Responsive statistics strip
//
// Statistics must represent confirmed backend data.
//
// Never calculate global statistics using only
// the current paginated list.
//
// ============================================================


// ============================================================
// ACTUAL BACKEND PLAN STATUSES
// ============================================================

export const DAILY_PLANNER_STATUS = Object.freeze({

    DRAFT:
        "draft",

    SCHEDULED:
        "scheduled",

    ACTIVE:
        "active",

    COMPLETED:
        "completed",

    CANCELLED:
        "cancelled",

});


// ============================================================
// UI FILTER IDENTIFIERS
// ============================================================
//
// PUBLISHED is a UI grouping:
//
//     scheduled + active
//
// It is not an actual backend status.
//
// ============================================================

export const DAILY_PLANNER_FILTER = Object.freeze({

    ALL:
        "all",

    DRAFT:
        "draft",

    PUBLISHED:
        "published",

    COMPLETED:
        "completed",

    CANCELLED:
        "cancelled",

});


// ============================================================
// FILTER STATUS MAPPING
// ============================================================

const FILTER_STATUS_MAP = Object.freeze({

    [DAILY_PLANNER_FILTER.ALL]:

        Object.freeze([]),


    [DAILY_PLANNER_FILTER.DRAFT]:

        Object.freeze([
            DAILY_PLANNER_STATUS.DRAFT,
        ]),


    [DAILY_PLANNER_FILTER.PUBLISHED]:

        Object.freeze([
            DAILY_PLANNER_STATUS.SCHEDULED,

            DAILY_PLANNER_STATUS.ACTIVE,
        ]),


    [DAILY_PLANNER_FILTER.COMPLETED]:

        Object.freeze([
            DAILY_PLANNER_STATUS.COMPLETED,
        ]),


    [DAILY_PLANNER_FILTER.CANCELLED]:

        Object.freeze([
            DAILY_PLANNER_STATUS.CANCELLED,
        ]),

});


// ============================================================
// NUMBER FORMATTER
// ============================================================

const NUMBER_FORMATTER =
    new Intl.NumberFormat("uz-UZ");


// ============================================================
// MAIN PANEL STYLES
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
// STATISTIC CONFIGURATION
// ============================================================

const STAT_CONFIG = Object.freeze([

    {
        key: DAILY_PLANNER_FILTER.ALL,

        label: "Jami rejalar",

        Icon: CalendarDays,

        iconClass: `
            bg-cyan-500/10

            text-cyan-700
            dark:text-cyan-400
        `,
    },


    {
        key: DAILY_PLANNER_FILTER.DRAFT,

        label: "Qoralamalar",

        Icon: FileText,

        iconClass: `
            bg-violet-500/10

            text-violet-700
            dark:text-violet-400
        `,
    },


    {
        key: DAILY_PLANNER_FILTER.PUBLISHED,

        label: "E’lon qilingan",

        title:
            "Rejalashtirilgan va faol rejalar",

        Icon: Send,

        iconClass: `
            bg-emerald-500/10

            text-emerald-700
            dark:text-emerald-400
        `,
    },


    {
        key: DAILY_PLANNER_FILTER.COMPLETED,

        label: "Yakunlangan",

        Icon: CheckCircle2,

        iconClass: `
            bg-blue-500/10

            text-blue-700
            dark:text-blue-400
        `,
    },

]);


// ============================================================
// NORMALIZE STATISTIC COUNTS
// ============================================================
//
// null means that the actual value is unknown.
//
// Zero is a valid confirmed statistic.
//
// Never convert missing data to zero.
//
// ============================================================

export const normalizeDailyPlannerCount = (
    value
) => {

    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean"
    ) {
        return null;
    }

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&

        !/^\d+$/.test(
            value.trim()
        )
    ) {
        return null;
    }

    const count = Number(value);

    if (
        !Number.isSafeInteger(count) ||
        count < 0
    ) {
        return null;
    }

    return count;
};


// ============================================================
// FORMAT COUNT
// ============================================================

export const formatDailyPlannerCount = (
    value
) => {

    const count =
        normalizeDailyPlannerCount(
            value
        );

    return count === null

        ? "—"

        : NUMBER_FORMATTER.format(
            count
        );
};


// ============================================================
// NORMALIZE UI FILTER
// ============================================================

export const normalizeDailyPlannerFilter = (
    value
) => {

    if (
        typeof value !== "string" ||

        !Object.prototype.hasOwnProperty.call(
            FILTER_STATUS_MAP,

            value
        )
    ) {

        return DAILY_PLANNER_FILTER.ALL;
    }

    return value;
};


// ============================================================
// GET BACKEND STATUSES FOR FILTER
// ============================================================

export const getDailyPlannerFilterStatuses = (
    filter
) => {

    const normalized =
        normalizeDailyPlannerFilter(
            filter
        );

    return FILTER_STATUS_MAP[
        normalized
    ];
};


// ============================================================
// MATCH PLAN STATUS AGAINST UI FILTER
// ============================================================
//
// Useful for local presentation and testing.
//
// Global list filtering should be handled by a
// compatible backend query.
//
// ============================================================

export const matchesDailyPlannerStatus = (
    status,

    filter
) => {

    const normalized =
        normalizeDailyPlannerFilter(
            filter
        );

    if (
        normalized ===
        DAILY_PLANNER_FILTER.ALL
    ) {
        return true;
    }

    return getDailyPlannerFilterStatuses(
        normalized
    ).includes(status);
};


// ============================================================
// GET CONFIRMED STATISTIC VALUE
// ============================================================
//
// Expected statistics:
//
// {
//     total: 10,
//     draft: 3,
//     scheduled: 1,
//     active: 2,
//     completed: 2,
//     cancelled: 2,
// }
//
// ============================================================

export const getDailyPlannerFilterCount = (
    statistics,

    filter
) => {

    if (
        !statistics ||

        typeof statistics !== "object" ||

        Array.isArray(statistics)
    ) {
        return null;
    }

    const normalized =
        normalizeDailyPlannerFilter(
            filter
        );


    // ========================================================
    // TOTAL PLANS
    // ========================================================

    if (
        normalized ===
        DAILY_PLANNER_FILTER.ALL
    ) {

        return normalizeDailyPlannerCount(
            statistics.total
        );
    }


    // ========================================================
    // PUBLISHED PLANS
    // ========================================================
    //
    // Both scheduled and active plans are published.
    //
    // If one value is unknown, the combined value
    // must also remain unknown.
    //
    // ========================================================

    if (
        normalized ===
        DAILY_PLANNER_FILTER.PUBLISHED
    ) {

        const scheduled =
            normalizeDailyPlannerCount(
                statistics.scheduled
            );

        const active =
            normalizeDailyPlannerCount(
                statistics.active
            );

        if (
            scheduled === null ||
            active === null
        ) {
            return null;
        }

        const total =
            scheduled + active;

        return normalizeDailyPlannerCount(
            total
        );
    }


    // ========================================================
    // INDIVIDUAL STATUS
    // ========================================================

    return normalizeDailyPlannerCount(
        statistics[normalized]
    );
};


// ============================================================
// SINGLE STATISTIC SKELETON
// ============================================================

const DailyPlannerStatSkeleton = memo(
    function DailyPlannerStatSkeleton() {

        return (
            <div
                aria-hidden="true"

                className="
                    flex
                    min-w-0

                    items-center
                    gap-3

                    p-3

                    sm:p-4
                "
            >

                <div
                    className="
                        h-10
                        w-10

                        shrink-0

                        rounded-xl

                        bg-slate-200

                        motion-safe:animate-pulse

                        dark:bg-slate-700/60
                    "
                />

                <div
                    className="
                        min-w-0
                        flex-1
                        space-y-2
                    "
                >

                    <div
                        className="
                            h-2.5
                            w-full
                            max-w-24

                            rounded

                            bg-slate-200

                            motion-safe:animate-pulse

                            dark:bg-slate-700/60
                        "
                    />

                    <div
                        className="
                            h-6
                            w-12

                            rounded-md

                            bg-slate-200

                            motion-safe:animate-pulse

                            dark:bg-slate-700/60
                        "
                    />

                </div>

            </div>
        );
    }
);


// ============================================================
// SINGLE STATISTIC ITEM
// ============================================================

const DailyPlannerStatItem = memo(
    function DailyPlannerStatItem({
        config,

        value,

        loading = false,
    }) {

        const {
            Icon,

            label,

            title,

            iconClass,
        } = config;


        // ====================================================
        // LOADING WITHOUT PREVIOUS DATA
        // ====================================================

        if (
            loading &&
            value === null
        ) {

            return (
                <DailyPlannerStatSkeleton />
            );
        }


        // ====================================================
        // STATISTIC ITEM
        // ====================================================

        return (
            <div
                title={
                    title || label
                }

                className="
                    flex
                    min-w-0

                    items-center
                    gap-3

                    p-3

                    sm:p-4
                "
            >

                {/* ICON */}

                <div
                    className={`
                        flex

                        h-10
                        w-10

                        shrink-0

                        items-center
                        justify-center

                        rounded-xl

                        ${iconClass}
                    `}
                >

                    <Icon
                        size={21}

                        strokeWidth={1.8}

                        aria-hidden="true"
                    />

                </div>


                {/* LABEL AND VALUE */}

                <div
                    className="
                        min-w-0
                        flex-1
                    "
                >

                    <p
                        className="
                            break-words

                            text-[11px]
                            font-medium

                            text-slate-500

                            dark:text-slate-400

                            sm:text-xs
                        "
                    >

                        {label}

                    </p>

                    <p
                        className="
                            mt-1

                            text-xl
                            font-bold
                            leading-none
                            tracking-tight
                            tabular-nums

                            text-slate-900

                            dark:text-white

                            sm:text-2xl
                        "
                    >

                        {
                            formatDailyPlannerCount(
                                value
                            )
                        }

                    </p>

                </div>

            </div>
        );
    }
);


// ============================================================
// STATISTICS ERROR
// ============================================================

const DailyPlannerStatsError = memo(
    function DailyPlannerStatsError({
        error,

        loading,

        onRetry,
    }) {

        if (!error) {
            return null;
        }

        const message =

            typeof error === "string"

                ? error

                : error?.message ||
                    "Statistikalarni yuklab bo‘lmadi.";


        return (
            <div
                role="alert"

                className="
                    flex
                    flex-wrap

                    items-center
                    justify-between
                    gap-2

                    border-t
                    border-amber-500/15

                    bg-amber-500/5

                    px-3
                    py-2
                "
            >

                <div
                    className="
                        flex
                        min-w-0

                        items-center
                        gap-2

                        text-xs

                        text-amber-700

                        dark:text-amber-400
                    "
                >

                    <AlertCircle
                        size={15}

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

                            rounded-md

                            px-2
                            py-1.5

                            text-xs
                            font-semibold

                            text-amber-700

                            hover:bg-amber-500/10

                            disabled:opacity-50

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-amber-500

                            dark:text-amber-400
                        "
                    >

                        <RefreshCw
                            size={13}

                            aria-hidden="true"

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
// FULL STATISTICS SKELETON
// ============================================================

export const DailyPlannerStatsSkeleton = memo(
    function DailyPlannerStatsSkeleton({
        className = "",
    }) {

        return (
            <section
                role="status"

                aria-busy="true"

                className={`
                    ${PANEL_CLASS}

                    ${className}
                `}
            >

                <span className="sr-only">

                    Statistikalar yuklanmoqda.

                </span>

                <div
                    className="
                        grid

                        grid-cols-1

                        divide-y
                        divide-slate-200

                        min-[380px]:grid-cols-2

                        min-[380px]:divide-y-0

                        lg:grid-cols-4

                        dark:divide-slate-800
                    "
                >

                    {STAT_CONFIG.map(
                        (config) => (

                            <DailyPlannerStatSkeleton
                                key={config.key}
                            />

                        )
                    )}

                </div>

            </section>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER STATISTICS
// ============================================================

function DailyPlannerStats({
    statistics = null,

    loading = false,

    refreshing = false,

    error = null,

    onRetry,

    className = "",
}) {

    // ========================================================
    // INITIAL LOADING
    // ========================================================

    if (
        loading &&
        !statistics &&
        !error
    ) {

        return (
            <DailyPlannerStatsSkeleton
                className={className}
            />
        );
    }

    const isBusy =
        loading || refreshing;


    // ========================================================
    // RENDER STATISTICS
    // ========================================================

    return (
        <section
            aria-label="Kunlik rejalar statistikasi"

            aria-busy={isBusy}

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            {/* ============================================
                SCREEN READER LOADING STATUS
            ============================================ */}

            {isBusy && (

                <span
                    role="status"

                    className="sr-only"
                >

                    Statistikalar yangilanmoqda.

                </span>

            )}


            {/* ============================================
                STATISTIC STRIP
            ============================================ */}

            <div
                className="
                    grid
                    min-w-0

                    grid-cols-1

                    divide-y
                    divide-slate-200

                    min-[380px]:grid-cols-2

                    min-[380px]:divide-y-0

                    lg:grid-cols-4

                    lg:divide-x

                    dark:divide-slate-800
                "
            >

                {STAT_CONFIG.map(
                    (config) => (

                        <DailyPlannerStatItem
                            key={config.key}

                            config={config}

                            value={
                                getDailyPlannerFilterCount(
                                    statistics,

                                    config.key
                                )
                            }

                            loading={isBusy}
                        />

                    )
                )}

            </div>


            {/* ============================================
                ERROR NOTICE
            ============================================ */}

            <DailyPlannerStatsError
                error={error}

                loading={isBusy}

                onRetry={onRetry}
            />

        </section>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerStats
);