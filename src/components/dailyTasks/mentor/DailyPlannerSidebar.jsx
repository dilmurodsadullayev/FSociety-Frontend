import React, {
    memo,
} from "react";

import {
    Layers3,
    FileText,
    Send,
    CheckCircle2,
    XCircle,
} from "lucide-react";


// ============================================================
// PLANNER COMPONENTS
// ============================================================

import DailyPlannerCalendar
    from "./DailyPlannerCalendar";


// ============================================================
// SHARED STATISTICS AND FILTER HELPERS
// ============================================================

import {
    DAILY_PLANNER_FILTER,

    normalizeDailyPlannerFilter,

    getDailyPlannerFilterCount,

    formatDailyPlannerCount,
} from "./DailyPlannerStats";


// ============================================================
// FSOCIETY — DAILY PLANNER SIDEBAR
// ============================================================
//
// Responsibilities:
//
// - Calendar workspace
// - Date filtering
// - Plan status filtering
// - Status counters
// - Controlled filter state
// - Responsive layout
// - Dark / light mode
//
// No API requests.
//
// All data and callbacks are supplied by
// the parent daily planner page.
//
// ============================================================


// ============================================================
// SHARED PANEL STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0

    rounded-2xl
    border
    border-slate-200

    bg-white/95

    shadow-sm

    dark:border-slate-700/70
    dark:bg-[#101a2b]/95
`;


// ============================================================
// STATUS FILTER CONFIGURATION
// ============================================================

const FILTER_CONFIG = Object.freeze([

    {
        key:
            DAILY_PLANNER_FILTER.ALL,

        label:
            "Barcha rejalar",

        Icon:
            Layers3,

        color: `
            text-cyan-700
            dark:text-cyan-400
        `,
    },


    {
        key:
            DAILY_PLANNER_FILTER.DRAFT,

        label:
            "Qoralamalar",

        Icon:
            FileText,

        color: `
            text-violet-700
            dark:text-violet-400
        `,
    },


    {
        key:
            DAILY_PLANNER_FILTER.PUBLISHED,

        label:
            "E’lon qilingan",

        title:
            "Rejalashtirilgan va faol rejalar",

        Icon:
            Send,

        color: `
            text-emerald-700
            dark:text-emerald-400
        `,
    },


    {
        key:
            DAILY_PLANNER_FILTER.COMPLETED,

        label:
            "Yakunlangan",

        Icon:
            CheckCircle2,

        color: `
            text-blue-700
            dark:text-blue-400
        `,
    },


    {
        key:
            DAILY_PLANNER_FILTER.CANCELLED,

        label:
            "Bekor qilingan",

        Icon:
            XCircle,

        color: `
            text-rose-700
            dark:text-rose-400
        `,
    },

]);


// ============================================================
// FILTER BUTTON STYLES
// ============================================================

const FILTER_BUTTON_CLASS = `
    group

    flex
    min-h-11
    w-full
    min-w-0

    items-center
    gap-2.5

    rounded-lg
    border

    px-3
    py-2

    text-left
    text-xs
    font-medium

    transition-colors
    duration-200

    disabled:cursor-not-allowed
    disabled:opacity-50

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;


// ============================================================
// ACTIVE FILTER STYLES
// ============================================================

const ACTIVE_FILTER_CLASS = `
    border-cyan-500/25

    bg-cyan-500/10

    font-semibold

    text-cyan-800

    dark:border-cyan-500/25
    dark:bg-cyan-500/[0.12]
    dark:text-cyan-300
`;


// ============================================================
// INACTIVE FILTER STYLES
// ============================================================

const INACTIVE_FILTER_CLASS = `
    border-transparent

    text-slate-600

    hover:border-slate-200
    hover:bg-slate-50
    hover:text-slate-900

    dark:text-slate-300

    dark:hover:border-slate-700
    dark:hover:bg-slate-800/80
    dark:hover:text-white
`;


// ============================================================
// STATUS COUNT
// ============================================================

const DailyPlannerFilterCount = memo(
    function DailyPlannerFilterCount({
        count,

        active,

        loading = false,
    }) {

        // ====================================================
        // UNKNOWN COUNTER DURING LOADING
        // ====================================================

        if (
            loading &&
            count === null
        ) {

            return (
                <span
                    aria-hidden="true"

                    className="
                        h-5
                        w-7

                        shrink-0

                        rounded-md

                        bg-slate-200

                        motion-safe:animate-pulse

                        dark:bg-slate-700/60
                    "
                />
            );
        }


        // ====================================================
        // UNKNOWN COUNTER
        // ====================================================

        if (count === null) {

            return null;
        }


        // ====================================================
        // COUNTER BADGE
        // ====================================================

        return (
            <span
                aria-label={
                    `${formatDailyPlannerCount(count)} ta reja`
                }

                className={`
                    inline-flex

                    min-h-5
                    min-w-6

                    shrink-0

                    items-center
                    justify-center

                    rounded-md

                    px-1.5
                    py-0.5

                    text-[10px]
                    font-semibold
                    tabular-nums

                    ${
                        active

                            ? `
                                bg-cyan-500/15

                                text-cyan-800

                                dark:text-cyan-300
                            `

                            : `
                                bg-slate-100

                                text-slate-500

                                dark:bg-slate-800
                                dark:text-slate-400
                            `
                    }
                `}
            >

                {
                    formatDailyPlannerCount(
                        count
                    )
                }

            </span>
        );
    }
);


// ============================================================
// SINGLE STATUS FILTER
// ============================================================

const DailyPlannerFilterButton = memo(
    function DailyPlannerFilterButton({
        config,

        count,

        active = false,

        loading = false,

        disabled = false,

        onSelect,
    }) {

        const {
            key,

            label,

            title,

            Icon,

            color,
        } = config;


        // ====================================================
        // SELECT ACTION
        // ====================================================

        const handleClick = () => {

            if (
                disabled ||
                active ||

                typeof onSelect !==
                    "function"
            ) {
                return;
            }

            onSelect(key);
        };


        // ====================================================
        // RENDER
        // ====================================================

        return (
            <button
                type="button"

                aria-pressed={active}

                title={
                    title || label
                }

                disabled={disabled}

                onClick={handleClick}

                className={`
                    ${FILTER_BUTTON_CLASS}

                    ${
                        active

                            ? ACTIVE_FILTER_CLASS

                            : INACTIVE_FILTER_CLASS
                    }
                `}
            >

                {/* STATUS ICON */}

                <Icon
                    size={18}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className={`
                        shrink-0

                        ${color}
                    `}
                />


                {/* LABEL */}

                <span
                    className="
                        min-w-0
                        flex-1

                        break-words
                        leading-tight
                    "
                >

                    {label}

                </span>


                {/* CONFIRMED STATUS COUNTER */}

                <DailyPlannerFilterCount
                    count={count}

                    active={active}

                    loading={loading}
                />

            </button>
        );
    }
);


// ============================================================
// STATUS FILTER NAVIGATION
// ============================================================
//
// Exported separately because the status
// filters may also be used outside the sidebar
// in a future mobile layout.
//
// ============================================================

export const DailyPlannerStatusFilters = memo(
    function DailyPlannerStatusFilters({
        status =
            DAILY_PLANNER_FILTER.ALL,

        statistics = null,

        loading = false,

        disabled = false,

        onChange,

        className = "",
    }) {

        // ====================================================
        // NORMALIZE CURRENT FILTER
        // ====================================================

        const activeFilter =
            normalizeDailyPlannerFilter(
                status
            );


        // ====================================================
        // FILTER INTERACTION
        // ====================================================

        const interactionDisabled = (
            disabled ||

            typeof onChange !==
                "function"
        );


        // ====================================================
        // HANDLE FILTER CHANGE
        // ====================================================

        const handleSelect = (filter) => {

            if (interactionDisabled) {
                return;
            }

            const normalized =
                normalizeDailyPlannerFilter(
                    filter
                );

            if (
                normalized === activeFilter
            ) {
                return;
            }

            onChange(normalized);
        };


        // ====================================================
        // RENDER FILTER NAVIGATION
        // ====================================================

        return (
            <nav
                aria-label="Rejalarni holati bo‘yicha filtrlash"

                aria-busy={loading}

                className={`
                    ${PANEL_CLASS}

                    p-2

                    ${className}
                `}
            >

                {/* LOADING STATUS */}

                {loading && (

                    <span
                        role="status"

                        className="sr-only"
                    >

                        Rejalar soni yuklanmoqda.

                    </span>

                )}


                {/* FILTER BUTTONS */}

                <div
                    className="
                        grid
                        min-w-0

                        grid-cols-1

                        gap-1
                    "
                >

                    {FILTER_CONFIG.map(
                        (config) => (

                            <DailyPlannerFilterButton
                                key={config.key}

                                config={config}

                                count={
                                    getDailyPlannerFilterCount(
                                        statistics,

                                        config.key
                                    )
                                }

                                active={
                                    activeFilter ===
                                    config.key
                                }

                                loading={loading}

                                disabled={
                                    interactionDisabled
                                }

                                onSelect={
                                    handleSelect
                                }
                            />

                        )
                    )}

                </div>

            </nav>
        );
    }
);


// ============================================================
// SIDEBAR SKELETON
// ============================================================

export const DailyPlannerSidebarSkeleton = memo(
    function DailyPlannerSidebarSkeleton({
        className = "",
    }) {

        return (
            <aside
                role="status"

                aria-busy="true"

                className={`
                    min-w-0

                    space-y-3

                    ${className}
                `}
            >

                <span className="sr-only">

                    Kalendar va filtrlar yuklanmoqda.

                </span>


                {/* =========================================
                    CALENDAR SKELETON
                ========================================= */}

                <div
                    aria-hidden="true"

                    className={`
                        ${PANEL_CLASS}

                        space-y-3

                        p-3
                    `}
                >

                    {/* MONTH NAVIGATION */}

                    <div
                        className="
                            flex

                            items-center
                            justify-between

                            gap-2
                        "
                    >

                        <div
                            className="
                                h-8
                                w-8

                                rounded-lg

                                bg-slate-200

                                motion-safe:animate-pulse

                                dark:bg-slate-700/60
                            "
                        />

                        <div
                            className="
                                h-4
                                w-28

                                rounded

                                bg-slate-200

                                motion-safe:animate-pulse

                                dark:bg-slate-700/60
                            "
                        />

                        <div
                            className="
                                h-8
                                w-8

                                rounded-lg

                                bg-slate-200

                                motion-safe:animate-pulse

                                dark:bg-slate-700/60
                            "
                        />

                    </div>


                    {/* WEEKDAY LABELS */}

                    <div
                        className="
                            grid
                            grid-cols-7

                            gap-1
                        "
                    >

                        {Array.from(
                            { length: 7 },

                            (_, index) => (

                                <div
                                    key={index}

                                    className="
                                        mx-auto

                                        h-2
                                        w-4

                                        rounded

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                            )
                        )}

                    </div>


                    {/* DAYS */}

                    <div
                        className="
                            grid
                            grid-cols-7

                            gap-1
                        "
                    >

                        {Array.from(
                            { length: 35 },

                            (_, index) => (

                                <div
                                    key={index}

                                    className="
                                        h-9

                                        rounded-lg

                                        bg-slate-100

                                        motion-safe:animate-pulse

                                        dark:bg-slate-800
                                    "
                                />

                            )
                        )}

                    </div>


                    {/* CALENDAR FOOTER */}

                    <div
                        className="
                            flex

                            items-center
                            justify-between

                            border-t
                            border-slate-200

                            pt-3

                            dark:border-slate-800
                        "
                    >

                        <div
                            className="
                                h-2.5
                                w-24

                                rounded

                                bg-slate-200

                                motion-safe:animate-pulse

                                dark:bg-slate-700/60
                            "
                        />

                        <div
                            className="
                                h-7
                                w-14

                                rounded-md

                                bg-slate-200

                                motion-safe:animate-pulse

                                dark:bg-slate-700/60
                            "
                        />

                    </div>

                </div>


                {/* =========================================
                    STATUS FILTER SKELETON
                ========================================= */}

                <div
                    aria-hidden="true"

                    className={`
                        ${PANEL_CLASS}

                        space-y-1

                        p-2
                    `}
                >

                    {FILTER_CONFIG.map(
                        (config) => (

                            <div
                                key={config.key}

                                className="
                                    flex

                                    min-h-11

                                    items-center
                                    gap-3

                                    px-3
                                    py-2
                                "
                            >

                                <div
                                    className="
                                        h-5
                                        w-5

                                        shrink-0

                                        rounded-md

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                                <div
                                    className="
                                        h-3
                                        w-28
                                        max-w-full

                                        rounded

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                                <div
                                    className="
                                        ml-auto

                                        h-5
                                        w-6

                                        shrink-0

                                        rounded-md

                                        bg-slate-200

                                        motion-safe:animate-pulse

                                        dark:bg-slate-700/60
                                    "
                                />

                            </div>

                        )
                    )}

                </div>

            </aside>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER SIDEBAR
// ============================================================
//
// Calendar props:
//
// month
// selectedDate
// today
// dayCounts
// markersLoading
// markersError
// onMonthChange
// onDateChange
//
// Status filter props:
//
// status
// statistics
// statusLoading
// onStatusChange
//
// ============================================================

function DailyPlannerSidebar({

    // Calendar

    month,

    selectedDate = null,

    today,

    dayCounts = null,

    markersLoading = false,

    markersError = null,


    // Status filters

    status =
        DAILY_PLANNER_FILTER.ALL,

    statistics = null,

    statusLoading = false,


    // Interaction state

    disabled = false,


    // Callbacks

    onMonthChange,

    onDateChange,

    onStatusChange,


    // Custom styles

    className = "",

}) {

    return (
        <aside
            aria-label="Kunlik rejalar navigatsiyasi"

            className={`
                grid
                min-w-0

                grid-cols-1

                items-start
                gap-3

                md:grid-cols-2

                lg:grid-cols-1

                ${className}
            `}
        >

            {/* ============================================
                CALENDAR
            ============================================ */}

            <DailyPlannerCalendar
                month={month}

                selectedDate={selectedDate}

                today={today}

                dayCounts={dayCounts}

                markersLoading={
                    markersLoading
                }

                markersError={
                    markersError
                }

                disabled={disabled}

                onMonthChange={
                    onMonthChange
                }

                onDateChange={
                    onDateChange
                }
            />


            {/* ============================================
                FILTER NAVIGATION
            ============================================ */}

            <DailyPlannerStatusFilters
                status={status}

                statistics={statistics}

                loading={statusLoading}

                disabled={disabled}

                onChange={
                    onStatusChange
                }
            />

        </aside>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerSidebar
);