import React, { memo } from "react";

import {
    MentorDashboardStatStripSkeleton,
} from "./MentorDashboardStats";

import {
    MentorProgressMatrixSkeleton,
} from "./MentorProgressMatrix";


// ============================================================
// FSOCIETY — MENTOR DASHBOARD SKELETONS
// ============================================================
//
// Progress Workspace loading components.
//
// Responsibilities:
//
// - Compact dashboard header
// - Sidebar navigation
// - Statistics strip
// - Progress filters
// - Student progress matrix
// - Assignment catalog
// - Overview activity
// - Review queue
// - Optional student inspector
// - Dark / light mode
// - Responsive layout
// - Reduced motion
//
// Previous skeleton exports are preserved for
// compatibility with existing dashboard imports.
//
// ============================================================


// ============================================================
// CONSTANTS
// ============================================================

const DEFAULT_ASSIGNMENT_COLUMNS = 5;

const DEFAULT_STUDENT_ROWS = 5;

const DEFAULT_ASSIGNMENT_CARD_COUNT = 6;

const DEFAULT_ACTIVITY_DAYS = 7;


// ============================================================
// COMMON STYLES
// ============================================================

const PANEL_CLASS_NAME = `
    min-w-0
    rounded-2xl
    border
    border-slate-200
    bg-white/95
    dark:border-slate-700/70
    dark:bg-slate-900/95
`;

const SKELETON_CLASS_NAME = `
    shrink-0
    rounded-md
    bg-slate-200
    motion-safe:animate-pulse
    dark:bg-slate-700/60
`;


// ============================================================
// SAFE PLACEHOLDER COUNTS
// ============================================================

const normalizeSkeletonCount = (
    value,
    fallback,
    maximum = 24
) => {

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number <= 0
    ) {
        return fallback;
    }

    return Math.min(
        number,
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
                    ${SKELETON_CLASS_NAME}
                    ${className}
                `}
            />
        );
    }
);


// ============================================================
// COMPACT HEADER SKELETON
// ============================================================

export const MentorDashboardHeaderSkeleton = memo(
    function MentorDashboardHeaderSkeleton({
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    flex
                    flex-wrap
                    items-center
                    justify-between
                    gap-3
                    p-3
                    sm:p-4
                    ${className}
                `}
            >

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
                            h-10
                            w-10
                            !rounded-xl
                        "
                    />

                    <div
                        className="
                            min-w-0
                            space-y-2
                        "
                    >

                        <SkeletonBlock
                            className="
                                h-4
                                w-36
                                sm:w-52
                            "
                        />

                        <SkeletonBlock
                            className="
                                h-2.5
                                w-28
                                sm:w-64
                            "
                        />

                    </div>

                </div>

                <div
                    className="
                        flex
                        items-center
                        gap-2
                    "
                >

                    <SkeletonBlock
                        className="
                            h-9
                            w-9
                            !rounded-lg
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-9
                            w-28
                            !rounded-lg
                            sm:w-36
                        "
                    />

                </div>

            </div>
        );
    }
);


// ============================================================
// SIDEBAR SKELETON
// ============================================================

export const MentorDashboardSidebarSkeleton = memo(
    function MentorDashboardSidebarSkeleton({
        collapsed = false,
        className = "",
    }) {

        return (
            <aside
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    hidden
                    shrink-0
                    flex-col
                    gap-4
                    p-3
                    lg:flex
                    ${
                        collapsed
                            ? "w-[72px]"
                            : "w-[220px]"
                    }
                    ${className}
                `}
            >

                {/* SIDEBAR HEADER */}

                <div
                    className="
                        flex
                        items-center
                        gap-2
                        pb-2
                    "
                >

                    <SkeletonBlock
                        className="
                            h-9
                            w-9
                            !rounded-lg
                        "
                    />

                    {!collapsed && (
                        <div
                            className="
                                min-w-0
                                space-y-2
                            "
                        >

                            <SkeletonBlock
                                className="h-3 w-28"
                            />

                            <SkeletonBlock
                                className="h-2 w-20"
                            />

                        </div>
                    )}

                </div>


                {/* SIDEBAR NAVIGATION */}

                <div className="space-y-2">

                    {Array.from(
                        { length: 5 },
                        (_, index) => (
                            <div
                                key={index}
                                className="
                                    flex
                                    items-center
                                    gap-3
                                    rounded-lg
                                    px-2
                                    py-2.5
                                "
                            >

                                <SkeletonBlock
                                    className="h-4 w-4"
                                />

                                {!collapsed && (
                                    <SkeletonBlock
                                        className={
                                            index % 2 === 0
                                                ? "h-3 w-28"
                                                : "h-3 w-20"
                                        }
                                    />
                                )}

                            </div>
                        )
                    )}

                </div>


                {/* SECONDARY NAVIGATION */}

                <div
                    className="
                        space-y-2
                        border-t
                        border-slate-200
                        pt-3
                        dark:border-slate-800
                    "
                >

                    {Array.from(
                        { length: 2 },
                        (_, index) => (
                            <div
                                key={index}
                                className="
                                    flex
                                    items-center
                                    gap-3
                                    px-2
                                    py-2
                                "
                            >

                                <SkeletonBlock
                                    className="h-4 w-4"
                                />

                                {!collapsed && (
                                    <SkeletonBlock
                                        className="h-3 w-24"
                                    />
                                )}

                            </div>
                        )
                    )}

                </div>


                {/* MENTOR PROFILE */}

                <div
                    className="
                        mt-auto
                        flex
                        items-center
                        gap-2.5
                        border-t
                        border-slate-200
                        pt-3
                        dark:border-slate-800
                    "
                >

                    <SkeletonBlock
                        className="
                            h-9
                            w-9
                            !rounded-full
                        "
                    />

                    {!collapsed && (
                        <div className="space-y-2">

                            <SkeletonBlock
                                className="h-3 w-24"
                            />

                            <SkeletonBlock
                                className="h-2 w-16"
                            />

                        </div>
                    )}

                </div>

            </aside>
        );
    }
);


// ============================================================
// LEGACY NAVIGATION SKELETON
// ============================================================
//
// Preserved for existing imports.
//
// The new Progress Workspace uses the sidebar
// instead of horizontal tabs by default.
//
// ============================================================

export const MentorDashboardTabsSkeleton = memo(
    function MentorDashboardTabsSkeleton({
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    flex
                    items-center
                    gap-2
                    overflow-hidden
                    p-2
                    ${className}
                `}
            >

                {Array.from(
                    { length: 5 },
                    (_, index) => (
                        <SkeletonBlock
                            key={index}
                            className="
                                h-9
                                w-24
                                !rounded-lg
                                sm:w-32
                            "
                        />
                    )
                )}

            </div>
        );
    }
);


// ============================================================
// DASHBOARD STATISTICS SKELETON
// ============================================================

export const MentorDashboardStatsSkeleton = memo(
    function MentorDashboardStatsSkeleton({
        compact = true,
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    min-w-0
                    ${className}
                `}
            >

                <MentorDashboardStatStripSkeleton
                    compact={compact}
                />

            </div>
        );
    }
);


// ============================================================
// QUICK ACTIONS SKELETON
// ============================================================

export const MentorDashboardQuickActionsSkeleton = memo(
    function MentorDashboardQuickActionsSkeleton({
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    grid
                    grid-cols-1
                    gap-3
                    sm:grid-cols-2
                    xl:grid-cols-3
                    ${className}
                `}
            >

                {Array.from(
                    { length: 3 },
                    (_, index) => (
                        <div
                            key={index}
                            className={`
                                ${PANEL_CLASS_NAME}
                                flex
                                items-center
                                gap-3
                                p-3
                            `}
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
                                    className="h-3 w-24"
                                />

                                <SkeletonBlock
                                    className="h-2.5 w-full"
                                />

                            </div>

                            <SkeletonBlock
                                className="h-4 w-4"
                            />

                        </div>
                    )
                )}

            </div>
        );
    }
);


// ============================================================
// COMPACT PROGRESS FILTERS SKELETON
// ============================================================

export const MentorProgressFiltersSkeleton = memo(
    function MentorProgressFiltersSkeleton({
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    p-3
                    ${className}
                `}
            >

                <div
                    className="
                        grid
                        grid-cols-1
                        gap-2
                        sm:grid-cols-2
                        xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]
                    "
                >

                    {/* ASSIGNMENT SEARCH */}

                    <SkeletonBlock
                        className="
                            h-10
                            w-full
                            !rounded-lg
                        "
                    />


                    {/* STUDENT SEARCH */}

                    <SkeletonBlock
                        className="
                            h-10
                            w-full
                            !rounded-lg
                        "
                    />


                    {/* FILTER BUTTON */}

                    <SkeletonBlock
                        className="
                            h-10
                            w-full
                            !rounded-lg
                            xl:w-24
                        "
                    />


                    {/* APPLY BUTTON */}

                    <SkeletonBlock
                        className="
                            h-10
                            w-full
                            !rounded-lg
                            xl:w-24
                        "
                    />

                </div>

            </div>
        );
    }
);


// ============================================================
// PROGRESS MATRIX SKELETON
// ============================================================

export const MentorDashboardMatrixSkeleton = memo(
    function MentorDashboardMatrixSkeleton({
        assignmentColumns =
            DEFAULT_ASSIGNMENT_COLUMNS,

        studentRows =
            DEFAULT_STUDENT_ROWS,

        className = "",
    }) {

        const columns = normalizeSkeletonCount(
            assignmentColumns,
            DEFAULT_ASSIGNMENT_COLUMNS,
            10
        );

        const rows = normalizeSkeletonCount(
            studentRows,
            DEFAULT_STUDENT_ROWS,
            12
        );

        return (
            <div
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    overflow-hidden
                    ${className}
                `}
            >

                {/* MATRIX HEADER */}

                <div
                    className="
                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-2
                        border-b
                        border-slate-200
                        p-3
                        dark:border-slate-800
                        sm:p-4
                    "
                >

                    <div className="space-y-2">

                        <SkeletonBlock
                            className="h-4 w-40"
                        />

                        <SkeletonBlock
                            className="h-2.5 w-28"
                        />

                    </div>

                    <div
                        className="
                            flex
                            items-center
                            gap-2
                        "
                    >

                        <SkeletonBlock
                            className="h-7 w-16"
                        />

                        <SkeletonBlock
                            className="h-7 w-7"
                        />

                    </div>

                </div>


                {/* MATRIX TABLE */}

                <div
                    className="
                        min-w-0
                        overflow-x-auto
                        p-2
                    "
                >

                    <MentorProgressMatrixSkeleton
                        rows={rows}
                        columns={columns}
                    />

                </div>

            </div>
        );
    }
);


// ============================================================
// ACTIVITY SKELETON
// ============================================================

export const MentorDashboardActivityPanelSkeleton = memo(
    function MentorDashboardActivityPanelSkeleton({
        days = DEFAULT_ACTIVITY_DAYS,
        className = "",
    }) {

        const safeDays = normalizeSkeletonCount(
            days,
            DEFAULT_ACTIVITY_DAYS,
            14
        );

        return (
            <section
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    p-4
                    ${className}
                `}
            >

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-2
                    "
                >

                    <div className="space-y-2">

                        <SkeletonBlock
                            className="h-4 w-32"
                        />

                        <SkeletonBlock
                            className="h-2.5 w-24"
                        />

                    </div>

                    <SkeletonBlock
                        className="h-8 w-20"
                    />

                </div>


                {/* CHART */}

                <div
                    className="
                        mt-5
                        flex
                        h-36
                        items-end
                        justify-between
                        gap-2
                        border-b
                        border-slate-200
                        pb-1
                        dark:border-slate-800
                    "
                >

                    {Array.from(
                        { length: safeDays },
                        (_, index) => {

                            const heights = [
                                42,
                                65,
                                35,
                                78,
                                52,
                                90,
                                62,
                            ];

                            const height =
                                heights[
                                    index % heights.length
                                ];

                            return (
                                <div
                                    key={index}
                                    className="
                                        flex
                                        h-full
                                        min-w-0
                                        flex-1
                                        items-end
                                        justify-center
                                        gap-1
                                    "
                                >

                                    <SkeletonBlock
                                        className="
                                            w-2/5
                                            max-w-[18px]
                                            !rounded-t-md
                                        "
                                        style={{
                                            height: `${height}%`,
                                        }}
                                    />

                                    <SkeletonBlock
                                        className="
                                            w-2/5
                                            max-w-[18px]
                                            !rounded-t-md
                                            opacity-60
                                        "
                                        style={{
                                            height: `${height / 1.8}%`,
                                        }}
                                    />

                                </div>
                            );
                        }
                    )}

                </div>


                {/* CHART AXIS */}

                <div
                    className="
                        mt-3
                        flex
                        justify-between
                        gap-2
                    "
                >

                    {Array.from(
                        { length: safeDays },
                        (_, index) => (
                            <SkeletonBlock
                                key={index}
                                className="
                                    h-2
                                    w-4
                                    opacity-70
                                "
                            />
                        )
                    )}

                </div>

            </section>
        );
    }
);


// ============================================================
// REVIEW QUEUE SKELETON
// ============================================================

export const MentorDashboardReviewPanelSkeleton = memo(
    function MentorDashboardReviewPanelSkeleton({
        count = 3,
        className = "",
    }) {

        const safeCount = normalizeSkeletonCount(
            count,
            3,
            8
        );

        return (
            <section
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    p-4
                    ${className}
                `}
            >

                <div
                    className="
                        mb-4
                        flex
                        items-center
                        justify-between
                        gap-3
                    "
                >

                    <SkeletonBlock
                        className="h-4 w-36"
                    />

                    <SkeletonBlock
                        className="h-6 w-9"
                    />

                </div>

                <div className="space-y-3">

                    {Array.from(
                        { length: safeCount },
                        (_, index) => (
                            <div
                                key={index}
                                className="
                                    flex
                                    items-center
                                    gap-3
                                    rounded-xl
                                    border
                                    border-slate-200
                                    p-2.5
                                    dark:border-slate-800
                                "
                            >

                                <SkeletonBlock
                                    className="
                                        h-9
                                        w-9
                                        !rounded-full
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
                                        className="h-3 w-24"
                                    />

                                    <SkeletonBlock
                                        className="h-2.5 w-3/4"
                                    />

                                </div>

                                <SkeletonBlock
                                    className="
                                        h-7
                                        w-7
                                        !rounded-lg
                                    "
                                />

                            </div>
                        )
                    )}

                </div>

            </section>
        );
    }
);


// ============================================================
// OVERVIEW SECTION SKELETON
// ============================================================

export const MentorDashboardOverviewSkeleton = memo(
    function MentorDashboardOverviewSkeleton({
        days = DEFAULT_ACTIVITY_DAYS,
        className = "",
    }) {

        return (
            <div
                aria-hidden="true"
                className={`
                    min-w-0
                    space-y-3
                    ${className}
                `}
            >

                {/* QUICK ACTIONS */}

                <MentorDashboardQuickActionsSkeleton />


                {/* ACTIVITY AND REVIEW QUEUE */}

                <div
                    className="
                        grid
                        min-w-0
                        grid-cols-1
                        gap-3
                        xl:grid-cols-2
                    "
                >

                    <MentorDashboardActivityPanelSkeleton
                        days={days}
                    />

                    <MentorDashboardReviewPanelSkeleton
                        count={3}
                    />

                </div>

            </div>
        );
    }
);


// ============================================================
// SINGLE ASSIGNMENT CARD SKELETON
// ============================================================

export const MentorAssignmentCardSkeleton = memo(
    function MentorAssignmentCardSkeleton({
        className = "",
    }) {

        return (
            <article
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    space-y-3
                    p-3
                    sm:p-4
                    ${className}
                `}
            >

                {/* LANGUAGE / STATUS */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            min-w-0
                            items-center
                            gap-2
                        "
                    >

                        <SkeletonBlock
                            className="
                                h-9
                                w-9
                                !rounded-lg
                            "
                        />

                        <div className="space-y-2">

                            <SkeletonBlock
                                className="h-3 w-16"
                            />

                            <SkeletonBlock
                                className="h-2 w-20"
                            />

                        </div>

                    </div>

                    <SkeletonBlock
                        className="
                            h-6
                            w-20
                            !rounded-full
                        "
                    />

                </div>


                {/* TITLE AND DESCRIPTION */}

                <div className="space-y-2">

                    <SkeletonBlock
                        className="h-4 w-4/5"
                    />

                    <SkeletonBlock
                        className="h-3 w-full"
                    />

                    <SkeletonBlock
                        className="h-3 w-3/4"
                    />

                </div>


                {/* STATISTICS */}

                <div className="grid grid-cols-3 gap-2">

                    {Array.from(
                        { length: 3 },
                        (_, index) => (
                            <div
                                key={index}
                                className="
                                    space-y-2
                                    rounded-lg
                                    bg-slate-50
                                    p-2.5
                                    dark:bg-slate-800/50
                                "
                            >

                                <SkeletonBlock
                                    className="h-2.5 w-4/5"
                                />

                                <SkeletonBlock
                                    className="h-5 w-10"
                                />

                            </div>
                        )
                    )}

                </div>


                {/* DEADLINE */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-3
                    "
                >

                    <SkeletonBlock
                        className="h-3 w-20"
                    />

                    <SkeletonBlock
                        className="h-3 w-24"
                    />

                </div>


                {/* ACTIONS */}

                <div
                    className="
                        flex
                        items-center
                        gap-2
                        border-t
                        border-slate-200
                        pt-3
                        dark:border-slate-800
                    "
                >

                    <SkeletonBlock
                        className="
                            h-9
                            min-w-0
                            flex-1
                            !rounded-lg
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-9
                            min-w-0
                            flex-1
                            !rounded-lg
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-9
                            w-9
                            !rounded-lg
                        "
                    />

                </div>

            </article>
        );
    }
);


// ============================================================
// ASSIGNMENT CATALOG SKELETON
// ============================================================

export const MentorDashboardAssignmentsSkeleton = memo(
    function MentorDashboardAssignmentsSkeleton({
        count = DEFAULT_ASSIGNMENT_CARD_COUNT,
        className = "",
    }) {

        const safeCount = normalizeSkeletonCount(
            count,
            DEFAULT_ASSIGNMENT_CARD_COUNT,
            12
        );

        return (
            <div
                aria-hidden="true"
                className={`
                    min-w-0
                    space-y-3
                    ${className}
                `}
            >

                {/* CATALOG TOOLBAR */}

                <div
                    className={`
                        ${PANEL_CLASS_NAME}
                        flex
                        flex-wrap
                        items-center
                        gap-2
                        p-3
                    `}
                >

                    <SkeletonBlock
                        className="
                            h-10
                            min-w-[160px]
                            flex-1
                            !rounded-lg
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-10
                            w-24
                            !rounded-lg
                        "
                    />

                    <SkeletonBlock
                        className="
                            h-10
                            w-10
                            !rounded-lg
                        "
                    />

                </div>


                {/* ASSIGNMENT CARDS */}

                <div
                    className="
                        grid
                        min-w-0
                        grid-cols-1
                        gap-3
                        md:grid-cols-2
                        2xl:grid-cols-3
                    "
                >

                    {Array.from(
                        { length: safeCount },
                        (_, index) => (
                            <MentorAssignmentCardSkeleton
                                key={index}
                            />
                        )
                    )}

                </div>


                {/* PAGINATION */}

                <div
                    className="
                        flex
                        items-center
                        justify-center
                        gap-2
                        py-2
                    "
                >

                    {Array.from(
                        { length: 5 },
                        (_, index) => (
                            <SkeletonBlock
                                key={index}
                                className="
                                    h-9
                                    w-9
                                    !rounded-lg
                                "
                            />
                        )
                    )}

                </div>

            </div>
        );
    }
);


// ============================================================
// OPTIONAL STUDENT INSPECTOR SKELETON
// ============================================================
//
// Must only be mounted when an actual student
// has already been selected.
//
// Never show this panel by default.
//
// ============================================================

export const MentorStudentInspectorSkeleton = memo(
    function MentorStudentInspectorSkeleton({
        className = "",
    }) {

        return (
            <section
                aria-hidden="true"
                className={`
                    ${PANEL_CLASS_NAME}
                    space-y-4
                    overflow-hidden
                    p-4
                    ${className}
                `}
            >

                {/* HEADER */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-3
                    "
                >

                    <SkeletonBlock
                        className="h-4 w-36"
                    />

                    <SkeletonBlock
                        className="h-7 w-7"
                    />

                </div>


                {/* PROFILE */}

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <SkeletonBlock
                        className="
                            h-12
                            w-12
                            !rounded-2xl
                        "
                    />

                    <div className="flex-1 space-y-2">

                        <SkeletonBlock
                            className="h-3 w-4/5"
                        />

                        <SkeletonBlock
                            className="h-2 w-20"
                        />

                        <SkeletonBlock
                            className="h-2 w-16"
                        />

                    </div>

                </div>

                <SkeletonBlock
                    className="
                        h-8
                        w-full
                        !rounded-lg
                    "
                />


                {/* PROGRESS RING */}

                <div
                    className="
                        flex
                        items-center
                        gap-3
                        rounded-xl
                        border
                        border-slate-200
                        p-3
                        dark:border-slate-800
                    "
                >

                    <div
                        className="
                            h-[86px]
                            w-[86px]
                            shrink-0
                            rounded-full
                            border-[7px]
                            border-slate-200
                            motion-safe:animate-pulse
                            dark:border-slate-700
                        "
                    />

                    <div className="flex-1 space-y-2">

                        <SkeletonBlock
                            className="h-3 w-4/5"
                        />

                        <SkeletonBlock
                            className="h-5 w-16"
                        />

                        <SkeletonBlock
                            className="h-2 w-full"
                        />

                    </div>

                </div>


                {/* STATISTICS */}

                <div className="grid grid-cols-2 gap-2">

                    {Array.from(
                        { length: 4 },
                        (_, index) => (
                            <div
                                key={index}
                                className="
                                    space-y-3
                                    rounded-xl
                                    border
                                    border-slate-200
                                    p-3
                                    dark:border-slate-800
                                "
                            >

                                <div
                                    className="
                                        flex
                                        items-center
                                        justify-between
                                    "
                                >

                                    <SkeletonBlock
                                        className="h-4 w-4"
                                    />

                                    <SkeletonBlock
                                        className="h-5 w-6"
                                    />

                                </div>

                                <SkeletonBlock
                                    className="h-2.5 w-full"
                                />

                            </div>
                        )
                    )}

                </div>


                {/* AVERAGE SCORE */}

                <SkeletonBlock
                    className="
                        h-14
                        w-full
                        !rounded-xl
                    "
                />


                {/* ASSIGNMENT RESULTS */}

                <SkeletonBlock
                    className="h-3 w-32"
                />

                {Array.from(
                    { length: 4 },
                    (_, index) => (
                        <div
                            key={index}
                            className="
                                flex
                                items-center
                                gap-3
                                rounded-xl
                                border
                                border-slate-200
                                p-3
                                dark:border-slate-800
                            "
                        >

                            <SkeletonBlock
                                className="
                                    h-8
                                    w-8
                                    !rounded-lg
                                "
                            />

                            <div
                                className="
                                    flex-1
                                    space-y-2
                                "
                            >

                                <SkeletonBlock
                                    className="h-3 w-full"
                                />

                                <SkeletonBlock
                                    className="h-2.5 w-20"
                                />

                            </div>

                        </div>
                    )
                )}

            </section>
        );
    }
);


// ============================================================
// MAIN SECTION SKELETON
// ============================================================

const MentorDashboardSectionSkeleton = memo(
    function MentorDashboardSectionSkeleton({
        section,

        assignmentColumns,

        studentRows,

        assignmentCardCount,

        days,
    }) {

        // ====================================================
        // OVERVIEW
        // ====================================================

        if (section === "overview") {

            return (
                <MentorDashboardOverviewSkeleton
                    days={days}
                />
            );
        }


        // ====================================================
        // ASSIGNMENT CATALOG
        // ====================================================

        if (section === "assignments") {

            return (
                <MentorDashboardAssignmentsSkeleton
                    count={assignmentCardCount}
                />
            );
        }


        // ====================================================
        // STUDENT PROGRESS
        // ====================================================

        return (
            <div className="min-w-0 space-y-3">

                <MentorProgressFiltersSkeleton />

                <MentorDashboardMatrixSkeleton
                    assignmentColumns={
                        assignmentColumns
                    }
                    studentRows={
                        studentRows
                    }
                />

            </div>
        );
    }
);


// ============================================================
// MAIN MENTOR DASHBOARD SKELETON
// ============================================================

function MentorDashboardSkeleton({
    section = "students",

    includeHeader = true,

    includeTabs = false,

    includeSidebar = false,

    includeStats,

    sidebarCollapsed = false,

    assignmentColumns =
        DEFAULT_ASSIGNMENT_COLUMNS,

    studentRows =
        DEFAULT_STUDENT_ROWS,

    assignmentCardCount =
        DEFAULT_ASSIGNMENT_CARD_COUNT,

    days =
        DEFAULT_ACTIVITY_DAYS,

    className = "",
}) {

    const showStats =
        typeof includeStats === "boolean"
            ? includeStats
            : section !== "assignments";


    return (
        <div
            role="status"
            aria-busy="true"
            className={`
                min-w-0
                motion-reduce:[&_.animate-pulse]:animate-none
                ${className}
            `}
        >

            <span className="sr-only">

                Mentor dashboard ma’lumotlari yuklanmoqda.

            </span>

            <div
                aria-hidden="true"
                className={`
                    min-w-0

                    ${
                        includeSidebar
                            ? "flex items-start gap-3"
                            : ""
                    }
                `}
            >

                {/* OPTIONAL SIDEBAR */}

                {includeSidebar && (

                    <MentorDashboardSidebarSkeleton
                        collapsed={
                            sidebarCollapsed
                        }
                    />

                )}


                {/* MAIN DASHBOARD CONTENT */}

                <div
                    className="
                        min-w-0
                        flex-1
                        space-y-3
                    "
                >

                    {includeHeader && (

                        <MentorDashboardHeaderSkeleton />

                    )}


                    {/* LEGACY TAB SUPPORT */}

                    {includeTabs && (

                        <MentorDashboardTabsSkeleton />

                    )}


                    {/* STATISTICS */}

                    {showStats && (

                        <MentorDashboardStatsSkeleton
                            compact={
                                section !== "overview"
                            }
                        />

                    )}


                    {/* CURRENT DASHBOARD SECTION */}

                    <MentorDashboardSectionSkeleton
                        section={section}

                        assignmentColumns={
                            assignmentColumns
                        }

                        studentRows={
                            studentRows
                        }

                        assignmentCardCount={
                            assignmentCardCount
                        }

                        days={days}
                    />

                </div>

            </div>

        </div>
    );
}


export default memo(
    MentorDashboardSkeleton
);