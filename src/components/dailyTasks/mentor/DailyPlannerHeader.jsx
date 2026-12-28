import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    CalendarDays,
    ChevronRight,
    Home,
    RefreshCw,
} from "lucide-react";


// ============================================================
// FSOCIETY — DAILY PLANNER HEADER
// ============================================================
//
// Responsibilities:
//
// - Compact planner heading
// - Mentor dashboard navigation
// - Refresh action
// - Existing plan creation component
// - Loading state
// - Dark / light mode
// - Responsive layout
//
// Presentation-only component.
//
// Redux requests and plan creation are controlled
// by the parent page and existing creator component.
//
// ============================================================


// ============================================================
// ROUTES
// ============================================================

const MENTOR_DASHBOARD_ROUTE =
    "/assignments/mentor";


// ============================================================
// SHARED STYLES
// ============================================================

const HEADER_CLASS = `
    min-w-0

    rounded-2xl
    border
    border-slate-200

    bg-white/95

    shadow-sm

    dark:border-slate-700/70
    dark:bg-[#101a2b]/95
`;


const REFRESH_BUTTON_CLASS = `
    inline-flex
    h-10
    min-w-10
    shrink-0

    items-center
    justify-center
    gap-2

    rounded-lg
    border
    border-slate-200

    bg-slate-50

    px-3

    text-xs
    font-semibold
    text-slate-600

    transition-colors
    duration-200

    hover:border-cyan-500/40
    hover:bg-cyan-500/5
    hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-50

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    dark:border-slate-700
    dark:bg-slate-800/70
    dark:text-slate-300

    dark:hover:bg-cyan-500/10
    dark:hover:text-cyan-300
`;


// ============================================================
// BREADCRUMB
// ============================================================

const DailyPlannerBreadcrumb = memo(
    function DailyPlannerBreadcrumb() {

        return (
            <nav
                aria-label="Sahifa navigatsiyasi"

                className="
                    flex
                    min-w-0

                    flex-wrap
                    items-center
                    gap-2

                    text-xs
                    font-medium

                    text-slate-500
                    dark:text-slate-400
                "
            >

                {/* MENTOR DASHBOARD */}

                <Link
                    to={MENTOR_DASHBOARD_ROUTE}

                    className="
                        inline-flex
                        items-center
                        gap-1.5

                        rounded-sm

                        transition-colors

                        hover:text-cyan-700
                        dark:hover:text-cyan-400

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >

                    <Home
                        size={14}
                        aria-hidden="true"
                    />

                    Mentor paneli

                </Link>


                {/* SEPARATOR */}

                <ChevronRight
                    size={13}

                    aria-hidden="true"

                    className="
                        shrink-0
                        text-slate-400
                        dark:text-slate-600
                    "
                />


                {/* CURRENT PAGE */}

                <span
                    aria-current="page"

                    className="
                        font-semibold

                        text-cyan-700
                        dark:text-cyan-400
                    "
                >

                    Kunlik rejalar

                </span>

            </nav>
        );
    }
);


// ============================================================
// HEADER TITLE
// ============================================================

const DailyPlannerTitle = memo(
    function DailyPlannerTitle() {

        return (
            <div
                className="
                    flex
                    min-w-0

                    items-center
                    gap-3
                "
            >

                {/* CALENDAR ICON */}

                <div
                    className="
                        flex

                        h-11
                        w-11

                        shrink-0

                        items-center
                        justify-center

                        rounded-xl
                        border
                        border-cyan-500/15

                        bg-cyan-500/10

                        text-cyan-700
                        dark:text-cyan-400
                    "
                >

                    <CalendarDays
                        size={23}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                </div>


                {/* PAGE TITLE */}

                <div className="min-w-0">

                    <h1
                        className="
                            break-words

                            text-xl
                            font-bold
                            tracking-tight

                            text-slate-900

                            dark:text-white

                            sm:text-2xl
                        "
                    >

                        Kunlik rejalar

                    </h1>

                </div>

            </div>
        );
    }
);


// ============================================================
// REFRESH BUTTON
// ============================================================

const DailyPlannerRefreshButton = memo(
    function DailyPlannerRefreshButton({
        loading = false,

        refreshing = false,

        disabled = false,

        onRefresh,
    }) {

        if (
            typeof onRefresh !== "function"
        ) {
            return null;
        }

        const isBusy =
            loading || refreshing;

        return (
            <button
                type="button"

                disabled={
                    disabled || isBusy
                }

                aria-label="Rejalarni yangilash"

                title="Yangilash"

                onClick={
                    () => onRefresh()
                }

                className={
                    REFRESH_BUTTON_CLASS
                }
            >

                <RefreshCw
                    size={17}

                    aria-hidden="true"

                    className={
                        isBusy
                            ? "motion-safe:animate-spin"
                            : ""
                    }
                />

                <span
                    className="
                        hidden
                        lg:inline
                    "
                >

                    {
                        isBusy
                            ? "Yuklanmoqda"
                            : "Yangilash"
                    }

                </span>

            </button>
        );
    }
);


// ============================================================
// MAIN HEADER
// ============================================================
//
// createAction:
//
// The existing DailyPlanCreator component can
// be supplied as a React element.
//
// Example:
//
// createAction={<DailyPlanCreator key={owner} />}
//
// This preserves the existing creation modal,
// permissions, Redux mutations and notifications.
//
// ============================================================

function DailyPlannerHeader({
    loading = false,

    refreshing = false,

    disabled = false,

    onRefresh,

    createAction = null,

    className = "",
}) {

    return (
        <header
            aria-busy={
                loading || refreshing
            }

            className={`
                ${HEADER_CLASS}

                space-y-3

                p-3

                sm:p-4

                ${className}
            `}
        >

            {/* ============================================
                BREADCRUMB
            ============================================ */}

            <DailyPlannerBreadcrumb />


            {/* ============================================
                MAIN HEADER ROW
            ============================================ */}

            <div
                className="
                    flex
                    min-w-0

                    flex-col
                    gap-3

                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                "
            >

                {/* HEADER LEFT */}

                <DailyPlannerTitle />


                {/* HEADER RIGHT */}

                <div
                    className="
                        flex
                        min-w-0

                        flex-wrap
                        items-center
                        gap-2

                        sm:shrink-0
                    "
                >

                    <DailyPlannerRefreshButton
                        loading={loading}

                        refreshing={refreshing}

                        disabled={disabled}

                        onRefresh={onRefresh}
                    />


                    {/* EXISTING CREATE PLAN ACTION */}

                    {createAction && (

                        <div
                            className="
                                min-w-0
                                flex-1

                                sm:flex-none
                            "
                        >

                            {createAction}

                        </div>

                    )}

                </div>

            </div>

        </header>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerHeader
);