import React, {
    memo,
} from "react";


// ============================================================
// EXISTING PLANNER SKELETONS
// ============================================================

import {
    DailyPlannerStatsSkeleton,
} from "./DailyPlannerStats";

import {
    DailyPlannerSidebarSkeleton,
} from "./DailyPlannerSidebar";

import {
    DailyPlannerTableSkeleton,

    normalizeDailyPlannerPlanId,
} from "./DailyPlannerTable";

import {
    DailyPlannerDetailsSkeleton,
} from "./DailyPlannerDetails";


// ============================================================
// FSOCIETY — DAILY PLANNER SKELETON
// ============================================================
//
// Responsibilities:
//
// - Compact header loading
// - Statistics loading
// - Calendar loading
// - Status filter loading
// - Plan table loading
// - Pagination loading
// - Selected plan details loading
// - Responsive workspace layout
// - Dark / light mode
// - Reduced motion support
//
// Existing skeleton components are reused.
//
// No fake statistics.
// No fake plan data.
// No independent API requests.
//
// ============================================================


// ============================================================
// CONSTANTS
// ============================================================

const DEFAULT_TABLE_ROWS = 6;

const DEFAULT_PAGINATION_ITEMS = 5;


// ============================================================
// COMMON PANEL STYLES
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
// SKELETON BLOCK STYLES
// ============================================================

const BLOCK_CLASS = `
    shrink-0

    rounded-md

    bg-slate-200

    motion-safe:animate-pulse

    dark:bg-slate-700/60
`;


// ============================================================
// WORKSPACE GRID
// ============================================================
//
// Shared structure:
//
// Desktop:
//     Calendar and filters on the left.
//     Plan table on the right.
//
// Mobile:
//     Single column layout.
//
// ============================================================

export const DAILY_PLANNER_WORKSPACE_GRID_CLASS = `
    grid
    min-w-0

    grid-cols-1

    items-start
    gap-3

    lg:grid-cols-[250px_minmax(0,1fr)]

    xl:grid-cols-[280px_minmax(0,1fr)]
`;


// ============================================================
// NORMALIZE PLACEHOLDER COUNT
// ============================================================

const normalizeSkeletonCount = (
    value,

    fallback,

    maximum
) => {

    if (
        !Number.isSafeInteger(value) ||
        value <= 0
    ) {

        return fallback;
    }

    return Math.min(
        value,

        maximum
    );
};


// ============================================================
// BASE SKELETON BLOCK
// ============================================================

const SkeletonBlock = memo(
    function SkeletonBlock({
        className = "",

        style,
    }) {

        return (
            <div
                aria-hidden="true"

                style={style}

                className={`
                    ${BLOCK_CLASS}

                    ${className}
                `}
            />
        );
    }
);


// ============================================================
// HEADER SKELETON
// ============================================================

export const DailyPlannerHeaderSkeleton = memo(
    function DailyPlannerHeaderSkeleton({
        className = "",
    }) {

        return (
            <header
                aria-hidden="true"

                className={`
                    ${PANEL_CLASS}

                    space-y-3

                    p-3

                    sm:p-4

                    ${className}
                `}
            >

                {/* =========================================
                    BREADCRUMB
                ========================================= */}

                <div
                    className="
                        flex

                        items-center
                        gap-2
                    "
                >

                    <SkeletonBlock
                        className="
                            h-3
                            w-3
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-2.5
                            w-20
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-2
                            w-2
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-2.5
                            w-24
                        "
                    />

                </div>


                {/* =========================================
                    HEADER CONTENT
                ========================================= */}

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

                    {/* TITLE */}

                    <div
                        className="
                            flex
                            min-w-0

                            items-center
                            gap-3
                        "
                    >

                        <SkeletonBlock
                            className="
                                h-11
                                w-11

                                !rounded-xl
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-5
                                w-40

                                sm:h-6
                                sm:w-48
                            "
                        />

                    </div>


                    {/* ACTION BUTTONS */}

                    <div
                        className="
                            flex

                            items-center
                            gap-2
                        "
                    >

                        <SkeletonBlock
                            className="
                                h-10
                                w-10

                                !rounded-lg

                                lg:w-28
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-10
                                w-32

                                !rounded-lg
                            "
                        />

                    </div>

                </div>

            </header>
        );
    }
);


// ============================================================
// SEARCH TOOLBAR SKELETON
// ============================================================

export const DailyPlannerToolbarSkeleton = memo(
    function DailyPlannerToolbarSkeleton({
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"

                className={`
                    flex
                    min-w-0

                    items-center
                    gap-2

                    border-b
                    border-slate-200

                    p-3

                    dark:border-slate-800

                    ${className}
                `}
            >

                {/* SEARCH FIELD */}

                <div
                    className="
                        flex
                        h-10

                        min-w-0
                        flex-1

                        items-center
                        gap-3

                        rounded-lg
                        border
                        border-slate-200

                        bg-slate-50

                        px-3

                        dark:border-slate-700
                        dark:bg-slate-950/40
                    "
                >

                    <SkeletonBlock
                        className="
                            h-4
                            w-4
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-2.5
                            w-1/2
                            max-w-32
                        "
                    />

                </div>


                {/* RESULT COUNTER */}

                <SkeletonBlock
                    className="
                        hidden

                        h-8
                        w-20

                        !rounded-lg

                        sm:block
                    "
                />

            </div>
        );
    }
);


// ============================================================
// PAGINATION SKELETON
// ============================================================

export const DailyPlannerPaginationSkeleton = memo(
    function DailyPlannerPaginationSkeleton({
        count =
            DEFAULT_PAGINATION_ITEMS,

        className = "",
    }) {

        const safeCount =
            normalizeSkeletonCount(
                count,

                DEFAULT_PAGINATION_ITEMS,

                7
            );


        return (
            <div
                aria-hidden="true"

                className={`
                    flex
                    min-w-0

                    flex-wrap
                    items-center
                    justify-center

                    gap-1.5

                    border-t
                    border-slate-200

                    px-3
                    py-3

                    dark:border-slate-800

                    ${className}
                `}
            >

                {/* PREVIOUS PAGE */}

                <SkeletonBlock
                    className="
                        h-8
                        w-8

                        !rounded-lg
                    "
                />


                {/* NUMBERED PAGES */}

                {Array.from(
                    { length: safeCount },

                    (_, index) => (

                        <SkeletonBlock
                            key={index}

                            className="
                                h-8
                                w-8

                                !rounded-lg
                            "
                        />

                    )
                )}


                {/* NEXT PAGE */}

                <SkeletonBlock
                    className="
                        h-8
                        w-8

                        !rounded-lg
                    "
                />

            </div>
        );
    }
);


// ============================================================
// COMPLETE PLAN CATALOG SKELETON
// ============================================================

export const DailyPlannerCatalogSkeleton = memo(
    function DailyPlannerCatalogSkeleton({
        rows =
            DEFAULT_TABLE_ROWS,

        includeToolbar = true,

        includePagination = true,

        paginationItems =
            DEFAULT_PAGINATION_ITEMS,

        className = "",
    }) {

        const safeRows =
            normalizeSkeletonCount(
                rows,

                DEFAULT_TABLE_ROWS,

                20
            );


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

                    Kunlik rejalar ro‘yxati yuklanmoqda.

                </span>


                <div aria-hidden="true">

                    {/* =====================================
                        TOOLBAR
                    ===================================== */}

                    {includeToolbar && (

                        <DailyPlannerToolbarSkeleton />

                    )}


                    {/* =====================================
                        TABLE
                    ===================================== */}

                    <DailyPlannerTableSkeleton
                        rows={safeRows}
                    />


                    {/* =====================================
                        PAGINATION
                    ===================================== */}

                    {includePagination && (

                        <DailyPlannerPaginationSkeleton
                            count={
                                paginationItems
                            }
                        />

                    )}

                </div>

            </section>
        );
    }
);


// ============================================================
// OPTIONAL DETAILS PANEL SKELETON
// ============================================================
//
// This skeleton must only be shown if a real
// plan has already been selected.
//
// No selected plan means no details panel.
//
// ============================================================

export const DailyPlannerDetailsPanelSkeleton = memo(
    function DailyPlannerDetailsPanelSkeleton({
        selectedPlanId = null,

        className = "",
    }) {

        const planId =
            normalizeDailyPlannerPlanId(
                selectedPlanId
            );


        // ====================================================
        // NO SELECTED PLAN
        // ====================================================

        if (!planId) {

            return null;
        }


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

                    Tanlangan reja yuklanmoqda.

                </span>

                <div aria-hidden="true">

                    {/* =====================================
                        DETAILS HEADER
                    ===================================== */}

                    <header
                        className="
                            flex
                            min-w-0

                            items-center
                            gap-3

                            border-b
                            border-slate-200

                            p-3

                            dark:border-slate-800
                        "
                    >

                        <SkeletonBlock
                            className="
                                h-10
                                w-10

                                !rounded-xl
                            "
                        />


                        <div
                            className="
                                min-w-0
                                flex-1

                                space-y-2
                            "
                        >

                            <SkeletonBlock
                                className="
                                    h-4
                                    w-4/5
                                    max-w-48
                                "
                            />

                            <SkeletonBlock
                                className="
                                    h-2.5
                                    w-24
                                "
                            />

                        </div>


                        <SkeletonBlock
                            className="
                                h-6
                                w-20

                                !rounded-md
                            "
                        />


                        <SkeletonBlock
                            className="
                                h-8
                                w-8

                                !rounded-lg
                            "
                        />

                    </header>


                    {/* =====================================
                        DETAILS CONTENT
                    ===================================== */}

                    <DailyPlannerDetailsSkeleton />

                </div>

            </section>
        );
    }
);


// ============================================================
// MAIN DAILY PLANNER SKELETON
// ============================================================
//
// Props:
//
// includeHeader:
//     Show complete header placeholder.
//
// includeStats:
//     Show statistics strip.
//
// includeSidebar:
//     Show calendar and navigation placeholders.
//
// includeToolbar:
//     Show plan search placeholder.
//
// includePagination:
//     Show pagination placeholders.
//
// selectedPlanId:
//     Optional confirmed selected plan ID.
//
// ============================================================

function DailyPlannerSkeleton({
    includeHeader = true,

    includeStats = true,

    includeSidebar = true,

    includeToolbar = true,

    includePagination = true,

    selectedPlanId = null,

    rows = DEFAULT_TABLE_ROWS,

    paginationItems =
        DEFAULT_PAGINATION_ITEMS,

    className = "",
}) {

    return (
        <div
            role="status"

            aria-busy="true"

            className={`
                min-w-0

                ${className}
            `}
        >

            <span className="sr-only">

                Kunlik rejalar boshqaruv markazi yuklanmoqda.

            </span>


            <div
                aria-hidden="true"

                className="
                    min-w-0

                    space-y-3
                "
            >

                {/* ========================================
                    HEADER
                ======================================== */}

                {includeHeader && (

                    <DailyPlannerHeaderSkeleton />

                )}


                {/* ========================================
                    STATISTICS STRIP
                ======================================== */}

                {includeStats && (

                    <DailyPlannerStatsSkeleton />

                )}


                {/* ========================================
                    WORKSPACE BODY
                ======================================== */}

                <div
                    className={

                        includeSidebar

                            ? DAILY_PLANNER_WORKSPACE_GRID_CLASS

                            : "min-w-0"
                    }
                >

                    {/* =====================================
                        LEFT SIDEBAR
                    ===================================== */}

                    {includeSidebar && (

                        <DailyPlannerSidebarSkeleton />

                    )}


                    {/* =====================================
                        MAIN CATALOG
                    ===================================== */}

                    <div
                        className="
                            min-w-0

                            space-y-3
                        "
                    >

                        <DailyPlannerCatalogSkeleton
                            rows={rows}

                            includeToolbar={
                                includeToolbar
                            }

                            includePagination={
                                includePagination
                            }

                            paginationItems={
                                paginationItems
                            }
                        />


                        {/* =================================
                            OPTIONAL PLAN DETAILS
                        ================================= */}

                        <DailyPlannerDetailsPanelSkeleton
                            selectedPlanId={
                                selectedPlanId
                            }
                        />

                    </div>

                </div>

            </div>

        </div>
    );
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default memo(
    DailyPlannerSkeleton
);