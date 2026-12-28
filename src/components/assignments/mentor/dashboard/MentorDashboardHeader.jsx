// src/components/assignments/mentor/dashboard/MentorDashboardHeader.jsx

import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    Users,
    RefreshCw,
    Plus,
} from "lucide-react";

import {
    MENTOR_DASHBOARD_SECTION,
} from "./MentorDashboardTabs";

// ============================================================
// FSOCIETY — MENTOR WORKSPACE HEADER
// ============================================================
//
// Responsibilities:
//
// - Compact dashboard header
// - Dynamic section heading
// - Refresh operation
// - Assignment creation
// - Disabled interaction state
// - Dark / Light mode
// - Responsive layout
//
// Navigation and mentor profile are handled by
// MentorDashboardSidebar.
//
// ============================================================


// ============================================================
// ROUTES
// ============================================================

const CREATE_ASSIGNMENT_ROUTE =
    "/assignments/mentor/create";


// ============================================================
// DASHBOARD SECTIONS
// ============================================================

const {
    OVERVIEW,
    ASSIGNMENTS,
    STUDENTS,
} = MENTOR_DASHBOARD_SECTION;


// ============================================================
// SECTION CONFIGURATION
// ============================================================

const SECTION_CONFIG = Object.freeze({
    [OVERVIEW]: {
        title: "Student Progress Studio",

        subtitle: "",

        icon: LayoutDashboard,
    },

    [ASSIGNMENTS]: {
        title: "Topshiriqlar boshqaruvi",

        subtitle: "Student Progress Studio",

        icon: ClipboardList,
    },

    [STUDENTS]: {
        title: "O‘quvchilar natijalari",

        subtitle: "Student Progress Studio",

        icon: Users,
    },
});


// ============================================================
// SHARED STYLES
// ============================================================

const HEADER_CLASS = `
    flex min-w-0 flex-wrap
    items-center justify-between
    gap-x-4 gap-y-2.5
    rounded-xl border
    border-slate-200/90
    bg-white/95
    px-3 py-2.5
    shadow-sm
    sm:px-4
    dark:border-white/[0.08]
    dark:bg-[#101827]/95
    dark:shadow-none
`;

const BASE_BUTTON_CLASS = `
    inline-flex min-h-[36px]
    shrink-0 items-center justify-center
    gap-1.5 rounded-lg
    px-2.5 py-2
    text-xs font-semibold
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500/50
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const REFRESH_BUTTON_CLASS = `
    ${BASE_BUTTON_CLASS}

    border border-slate-200
    bg-slate-50
    text-slate-600
    hover:border-violet-200
    hover:text-violet-600
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:border-violet-500/30
    dark:hover:text-violet-300
`;

const CREATE_BUTTON_CLASS = `
    ${BASE_BUTTON_CLASS}

    border border-violet-600
    bg-violet-600
    text-white
    hover:border-violet-700
    hover:bg-violet-700
    dark:border-violet-500/40
    dark:bg-violet-600
    dark:hover:bg-violet-500
`;


// ============================================================
// HELPERS
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";


// ============================================================
// SECTION CONFIGURATION HELPER
// ============================================================

const getSectionConfig = (section) => {
    if (
        Object.prototype.hasOwnProperty.call(
            SECTION_CONFIG,

            section
        )
    ) {
        return SECTION_CONFIG[section];
    }

    return SECTION_CONFIG[OVERVIEW];
};


// ============================================================
// HEADER LEADING ICON
// ============================================================

const HeaderSectionIcon = memo(
    function HeaderSectionIcon({
        icon: Icon,
    }) {
        return (
            <div className="
                hidden h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg border
                border-violet-200/70
                bg-violet-50
                text-violet-600
                sm:flex
                dark:border-violet-500/20
                dark:bg-violet-500/10
                dark:text-violet-400
            ">
                <Icon
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>
        );
    }
);


// ============================================================
// SECTION TITLE
// ============================================================

const HeaderSectionTitle = memo(
    function HeaderSectionTitle({
        section,

        mentorName,

        showMentorName,
    }) {
        const config = getSectionConfig(
            section
        );

        const name = normalizeText(
            mentorName
        );

        return (
            <div className="
                flex min-w-0 flex-1
                items-center gap-2.5
            ">
                <HeaderSectionIcon
                    icon={config.icon}
                />

                <div className="min-w-0">

                    <h1 className="
                        break-words
                        text-base font-bold
                        leading-tight
                        tracking-tight
                        text-slate-900
                        sm:text-lg
                        xl:text-xl
                        dark:text-slate-100
                    ">
                        {config.title}
                    </h1>

                    {(config.subtitle ||
                        (showMentorName && name)) && (
                        <div className="
                            mt-1 flex flex-wrap
                            items-center gap-x-2
                            text-[10px]
                            leading-tight
                            text-slate-500
                            dark:text-slate-400
                        ">
                            {config.subtitle && (
                                <span>
                                    {config.subtitle}
                                </span>
                            )}

                            {showMentorName && name && (
                                <span>
                                    {name}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }
);


// ============================================================
// REFRESH BUTTON
// ============================================================

const HeaderRefreshButton = memo(
    function HeaderRefreshButton({
        refreshing,

        disabled,

        onRefresh,
    }) {
        if (
            typeof onRefresh !== "function"
        ) {
            return null;
        }

        const label =
            refreshing

                ? "Yangilanmoqda"

                : "Yangilash";

        return (
            <button
                type="button"
                disabled={
                    disabled ||
                    refreshing
                }
                onClick={onRefresh}
                title={label}
                aria-label={label}
                aria-busy={refreshing}
                className={REFRESH_BUTTON_CLASS}
            >
                <RefreshCw
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={cn(
                        "shrink-0",

                        refreshing &&
                            "motion-safe:animate-spin"
                    )}
                />

                <span className="
                    hidden xl:inline
                ">
                    {label}
                </span>
            </button>
        );
    }
);


// ============================================================
// CREATE ASSIGNMENT BUTTON CONTENT
// ============================================================

const CreateButtonContent = memo(
    function CreateButtonContent() {
        return (
            <>
                <Plus
                    size={17}
                    strokeWidth={2}
                    className="shrink-0"
                    aria-hidden="true"
                />

                <span className="
                    hidden sm:inline
                ">
                    Yangi topshiriq
                </span>

                <span className="
                    sm:hidden
                ">
                    Yangi
                </span>
            </>
        );
    }
);


// ============================================================
// CREATE ASSIGNMENT ACTION
// ============================================================
//
// If a navigation callback is provided, use it.
// Otherwise preserve direct route navigation.
//
// ============================================================

const HeaderCreateButton = memo(
    function HeaderCreateButton({
        disabled,

        onCreateAssignment,
    }) {
        const hasCallback =
            typeof onCreateAssignment ===
                "function";

        if (
            hasCallback ||
            disabled
        ) {
            return (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onCreateAssignment}
                    aria-label="Yangi topshiriq yaratish"
                    title="Yangi topshiriq"
                    className={CREATE_BUTTON_CLASS}
                >
                    <CreateButtonContent />
                </button>
            );
        }

        return (
            <Link
                to={CREATE_ASSIGNMENT_ROUTE}
                aria-label="Yangi topshiriq yaratish"
                title="Yangi topshiriq"
                className={CREATE_BUTTON_CLASS}
            >
                <CreateButtonContent />
            </Link>
        );
    }
);


// ============================================================
// HEADER ACTIONS
// ============================================================

const HeaderActions = memo(
    function HeaderActions({
        refreshing,

        disabled,

        onRefresh,

        onCreateAssignment,
    }) {
        return (
            <div className="
                flex shrink-0 flex-wrap
                items-center gap-1.5
                sm:gap-2
            ">
                <HeaderRefreshButton
                    refreshing={refreshing}
                    disabled={disabled}
                    onRefresh={onRefresh}
                />

                <HeaderCreateButton
                    disabled={disabled}
                    onCreateAssignment={
                        onCreateAssignment
                    }
                />
            </div>
        );
    }
);


// ============================================================
// MAIN HEADER COMPONENT
// ============================================================

function MentorDashboardHeader({
    activeSection = OVERVIEW,

    mentorName = "",

    showMentorName = false,

    refreshing = false,

    disabled = false,

    onRefresh,

    onCreateAssignment,

    className = "",
}) {
    return (
        <header
            className={cn(
                HEADER_CLASS,

                className
            )}
            aria-label="Mentor dashboard boshqaruvi"
        >
            {/* CURRENT SECTION TITLE */}

            <HeaderSectionTitle
                section={activeSection}
                mentorName={mentorName}
                showMentorName={showMentorName}
            />


            {/* DASHBOARD ACTIONS */}

            <HeaderActions
                refreshing={refreshing}
                disabled={disabled}
                onRefresh={onRefresh}
                onCreateAssignment={
                    onCreateAssignment
                }
            />

        </header>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardHeader);