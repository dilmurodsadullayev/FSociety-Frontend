// src/components/assignments/mentor/dashboard/MentorDashboardTabs.jsx

import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    CalendarDays,
    ClipboardList,
    Inbox,
    Layers,
    LayoutDashboard,
    Users,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR DASHBOARD NAVIGATION
// =========================================================
//
// Features:
//
// - Dashboard overview navigation
// - Assignment catalog navigation
// - Student progress matrix navigation
// - Mentor submission center navigation
// - Daily tasks navigation
// - Optional assignment template navigation
// - Pending review count
// - Responsive layout
// - Dark and light mode
// - Disabled state protection
//
// =========================================================


// =========================================================
// DASHBOARD SECTIONS
// =========================================================

export const MENTOR_DASHBOARD_SECTION =
    Object.freeze({

        OVERVIEW: "overview",

        ASSIGNMENTS: "assignments",

        STUDENTS: "students",

        TEMPLATES: "templates",

    });


// =========================================================
// DEFAULT DASHBOARD SECTION
// =========================================================

export const DEFAULT_MENTOR_DASHBOARD_SECTION =

    MENTOR_DASHBOARD_SECTION.STUDENTS;


// =========================================================
// NAVIGATION ROUTES
// =========================================================

const MENTOR_SUBMISSIONS_ROUTE =

    "/assignments/mentor/submissions";


const MENTOR_DAILY_TASKS_ROUTE =

    "/assignments/mentor/daily-tasks";


// =========================================================
// NAVIGATION CONFIGURATION
// =========================================================

const NAVIGATION_ITEMS = Object.freeze([

    {
        id: MENTOR_DASHBOARD_SECTION.OVERVIEW,

        label: "Umumiy holat",

        icon: LayoutDashboard,
    },

    {
        id: MENTOR_DASHBOARD_SECTION.ASSIGNMENTS,

        label: "Topshiriqlar",

        icon: ClipboardList,
    },

    {
        id: "submissions",

        label: "Yechimlar",

        icon: Inbox,

        to: MENTOR_SUBMISSIONS_ROUTE,

        showsPendingCount: true,
    },

    {
        id: MENTOR_DASHBOARD_SECTION.STUDENTS,

        label: "O‘quvchilar",

        icon: Users,
    },

    {
        id: "daily_tasks",

        label: "Kunlik rejalar",

        icon: CalendarDays,

        to: MENTOR_DAILY_TASKS_ROUTE,
    },

    {
        id: MENTOR_DASHBOARD_SECTION.TEMPLATES,

        label: "Shablonlar",

        icon: Layers,

        requiresTemplates: true,
    },

]);


// =========================================================
// SECTION VALIDATION
// =========================================================

export const isValidMentorDashboardSection = (
    value
) => (

    Object.values(

        MENTOR_DASHBOARD_SECTION

    ).includes(value)

);


// =========================================================
// NAVIGATION STYLES
// =========================================================

const NAVIGATION_CLASS = `
    min-w-0

    rounded-2xl border

    border-slate-200

    bg-white/95

    p-2

    shadow-sm

    dark:border-[#29384c]

    dark:bg-[#111b2a]/95
`;


// =========================================================
// NAVIGATION ITEM STYLES
// =========================================================

const ITEM_BASE_CLASS = `
    relative

    inline-flex

    min-h-[44px]
    min-w-0

    w-full

    items-center

    gap-2

    rounded-xl border

    px-3 py-2

    text-left text-xs

    font-semibold

    transition-colors duration-200

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-cyan-500

    motion-reduce:transition-none

    md:w-auto

    md:justify-center

    md:text-sm
`;


// =========================================================
// ACTIVE ITEM STYLES
// =========================================================

const ACTIVE_ITEM_CLASS = `
    border-cyan-200

    bg-gradient-to-r

    from-cyan-50

    to-blue-50

    text-cyan-800

    dark:border-cyan-500/25

    dark:from-cyan-500/15

    dark:to-blue-500/[0.07]

    dark:text-cyan-300
`;


// =========================================================
// INACTIVE ITEM STYLES
// =========================================================

const INACTIVE_ITEM_CLASS = `
    border-transparent

    bg-transparent

    text-slate-500

    hover:border-slate-200

    hover:bg-slate-50

    hover:text-slate-800

    dark:text-slate-400

    dark:hover:border-white/[0.07]

    dark:hover:bg-white/[0.035]

    dark:hover:text-slate-100
`;


// =========================================================
// DISABLED ITEM STYLES
// =========================================================

const DISABLED_ITEM_CLASS = `
    cursor-not-allowed

    opacity-45

    disabled:cursor-not-allowed
`;


// =========================================================
// NORMALIZE PENDING COUNT
// =========================================================

const normalizePendingCount = (
    count
) => {

    if (

        !Number.isSafeInteger(count) ||

        count <= 0

    ) {

        return null;

    }

    return count;

};


// =========================================================
// PENDING REVIEW COUNT
// =========================================================

const PendingReviewCount = memo(
    function PendingReviewCount({
        count,
    }) {

        const normalizedCount =
            normalizePendingCount(

                count

            );

        if (normalizedCount === null) {

            return null;

        }

        const displayCount =

            normalizedCount > 99

                ? "99+"

                : String(normalizedCount);

        return (
            <span
                className="
                    inline-flex shrink-0

                    min-h-[20px]
                    min-w-[20px]

                    items-center justify-center

                    rounded-md border

                    border-amber-200

                    bg-amber-50

                    px-1.5 py-0.5

                    text-[10px] font-bold

                    tabular-nums

                    text-amber-700

                    dark:border-amber-500/20

                    dark:bg-amber-500/10

                    dark:text-amber-300
                "

                aria-label={
                    `${normalizedCount} ta tekshirilmagan yechim`
                }
            >

                {displayCount}

            </span>
        );

    }
);


// =========================================================
// NAVIGATION ITEM CONTENT
// =========================================================

const NavigationItemContent = memo(
    function NavigationItemContent({
        item,

        active,

        pendingReviewCount,
    }) {

        const Icon = item.icon;

        return (
            <>

                <Icon
                    size={17}

                    strokeWidth={
                        active

                            ? 2

                            : 1.8
                    }

                    aria-hidden="true"

                    className="shrink-0"
                />


                <span
                    className="
                        min-w-0

                        break-words
                    "
                >

                    {item.label}

                </span>


                {item.showsPendingCount && (
                    <PendingReviewCount

                        count={pendingReviewCount}

                    />
                )}

            </>
        );

    }
);


// =========================================================
// DASHBOARD NAVIGATION ITEM
// =========================================================

const DashboardNavigationItem = memo(
    function DashboardNavigationItem({
        item,

        active = false,

        disabled = false,

        pendingReviewCount,

        onSectionChange,
    }) {

        const hasSectionHandler =

            typeof onSectionChange ===
            "function";

        const isDisabled =

            disabled ||

            (
                !item.to &&
                !hasSectionHandler
            );

        const className = `
            ${ITEM_BASE_CLASS}

            ${
                active

                    ? ACTIVE_ITEM_CLASS

                    : INACTIVE_ITEM_CLASS
            }

            ${
                isDisabled

                    ? DISABLED_ITEM_CLASS

                    : ""
            }
        `;

        const content = (

            <NavigationItemContent

                item={item}

                active={active}

                pendingReviewCount={
                    pendingReviewCount
                }

            />

        );

        // =================================================
        // Existing page navigation
        // =================================================

        if (item.to) {

            if (isDisabled) {

                return (
                    <span
                        role="link"

                        aria-disabled="true"

                        className={className}
                    >

                        {content}

                    </span>
                );

            }

            return (
                <Link
                    to={item.to}

                    className={className}
                >

                    {content}

                </Link>
            );

        }

        // =================================================
        // Dashboard local section navigation
        // =================================================

        const handleClick = () => {

            if (
                isDisabled ||
                active
            ) {

                return;

            }

            onSectionChange(

                item.id

            );

        };

        return (
            <button
                type="button"

                aria-pressed={active}

                disabled={isDisabled}

                onClick={handleClick}

                className={className}
            >

                {content}

            </button>
        );

    }
);


// =========================================================
// MENTOR DASHBOARD TABS
// =========================================================
//
// Props:
//
// activeSection:
//     Current dashboard section.
//
// onSectionChange:
//     Callback for internal dashboard sections.
//
// pendingReviewCount:
//     Number of submitted and under-review solutions.
//
// disabled:
//     Prevent navigation during sensitive mutations.
//
// showTemplates:
//     Enable the template section once implemented.
//
// className:
//     Additional layout styles.
//
// =========================================================

function MentorDashboardTabs({
    activeSection =
        DEFAULT_MENTOR_DASHBOARD_SECTION,

    onSectionChange,

    pendingReviewCount = null,

    disabled = false,

    showTemplates = false,

    className = "",
}) {

    // =====================================================
    // Normalize the active section
    // =====================================================

    const normalizedSection =

        isValidMentorDashboardSection(

            activeSection

        )

            ? activeSection

            : DEFAULT_MENTOR_DASHBOARD_SECTION;

    // =====================================================
    // Hide unfinished template functionality
    // =====================================================

    const items = NAVIGATION_ITEMS.filter(

        (item) => (

            !item.requiresTemplates ||

            showTemplates

        )

    );

    const visibleSection =

        normalizedSection ===
            MENTOR_DASHBOARD_SECTION.TEMPLATES

        && !showTemplates

            ? DEFAULT_MENTOR_DASHBOARD_SECTION

            : normalizedSection;

    // =====================================================
    // Navigation render
    // =====================================================

    return (
        <nav
            aria-label="Mentor dashboard bo‘limlari"

            className={`
                ${NAVIGATION_CLASS}

                ${className}
            `}
        >

            <div
                className="
                    grid min-w-0

                    grid-cols-2

                    gap-1.5

                    sm:grid-cols-3

                    md:flex

                    md:flex-wrap

                    md:items-center
                "
            >

                {items.map((item) => (

                    <DashboardNavigationItem

                        key={item.id}

                        item={item}

                        active={

                            !item.to &&

                            visibleSection === item.id

                        }

                        disabled={disabled}

                        pendingReviewCount={
                            pendingReviewCount
                        }

                        onSectionChange={
                            onSectionChange
                        }

                    />

                ))}

            </div>

        </nav>
    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorDashboardTabs);