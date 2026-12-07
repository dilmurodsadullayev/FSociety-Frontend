import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight,
    ChevronRight,
    GraduationCap,
    Plus,
    RefreshCw,
    ShieldCheck,
    Terminal,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR DASHBOARD HEADER
// =========================================================
//
// Features:
//
// - Compact dashboard header
// - Mentor identity
// - Assignment catalog navigation
// - Create assignment action
// - Refresh action
// - Loading protection
// - Responsive design
// - Dark and light mode
// - Reduced motion support
//
// Presentation-only component.
//
// No API requests.
// No Redux mutations.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const HEADER_CLASS = `
    relative isolate

    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white

    shadow-sm

    dark:border-[#263244]

    dark:bg-[#111925]
`;

const BUTTON_CLASS = `
    inline-flex min-h-[38px]

    items-center justify-center gap-2

    rounded-lg border

    px-3 py-2

    text-xs font-semibold

    transition-all duration-150

    disabled:cursor-not-allowed

    disabled:opacity-40

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-slate-200

    bg-slate-50

    text-slate-600

    enabled:hover:border-cyan-300

    enabled:hover:text-cyan-700

    dark:border-[#344256]

    dark:bg-[#182333]

    dark:text-slate-300

    dark:enabled:hover:border-cyan-500/30

    dark:enabled:hover:text-cyan-400
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-cyan-600

    bg-gradient-to-r

    from-cyan-600

    to-indigo-600

    text-white

    shadow-sm shadow-cyan-500/15

    enabled:hover:brightness-110

    enabled:active:scale-[0.98]
`;


// =========================================================
// NORMALIZE MENTOR NAME
// =========================================================

function normalizeMentorName(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim();
}


// =========================================================
// HEADER BACKGROUND
// =========================================================

const HeaderDecoration = memo(
    function HeaderDecoration() {
        return (
            <div
                aria-hidden="true"

                className="
                    pointer-events-none absolute

                    inset-0 -z-10

                    overflow-hidden
                "
            >

                {/* Top accent line */}

                <div
                    className="
                        absolute inset-x-0 top-0

                        h-[2px]

                        bg-gradient-to-r

                        from-cyan-500

                        via-indigo-500/70

                        to-transparent
                    "
                />


                {/* Right decorative glow */}

                <div
                    className="
                        absolute -right-16 -top-24

                        h-64 w-64

                        rounded-full

                        bg-cyan-500/[0.06]

                        blur-3xl
                    "
                />


                {/* Background grid */}

                <div
                    className="
                        absolute inset-y-0 right-0

                        w-1/2

                        opacity-50

                        dark:opacity-30

                        [background-image:linear-gradient(to_right,rgba(100,116,139,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.06)_1px,transparent_1px)]

                        [background-size:24px_24px]

                        [mask-image:linear-gradient(to_left,black,transparent)]
                    "
                />

            </div>
        );
    }
);


// =========================================================
// HEADER BREADCRUMB
// =========================================================

const HeaderBreadcrumb = memo(
    function HeaderBreadcrumb() {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between gap-2

                    border-b border-slate-200

                    bg-slate-50/60

                    px-3 py-2

                    dark:border-[#263244]

                    dark:bg-white/[0.015]

                    sm:px-4
                "
            >

                {/* Breadcrumb */}

                <nav
                    aria-label="Sahifa joylashuvi"

                    className="
                        flex min-w-0

                        items-center gap-2

                        text-[11px]
                    "
                >

                    <Link
                        to="/assignments"

                        className="
                            inline-flex items-center gap-1.5

                            rounded

                            font-medium

                            text-slate-500

                            hover:text-cyan-700

                            dark:text-slate-400

                            dark:hover:text-cyan-400

                            focus-visible:outline-none

                            focus-visible:ring-2

                            focus-visible:ring-cyan-500
                        "
                    >

                        <ArrowLeft
                            size={13}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />

                        Assignments

                    </Link>

                    <ChevronRight
                        size={12}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-slate-400

                            dark:text-slate-600
                        "
                    />

                    <span
                        aria-current="page"

                        className="
                            font-medium

                            text-slate-700

                            dark:text-slate-200
                        "
                    >
                        Mentor Dashboard
                    </span>

                </nav>


                {/* System identifier */}

                <div
                    className="
                        hidden items-center gap-1.5

                        font-mono text-[9px]

                        tracking-[0.12em]

                        text-cyan-700

                        dark:text-cyan-400

                        md:flex
                    "
                >

                    <Terminal
                        size={13}

                        aria-hidden="true"
                    />

                    FSOCIETY // MENTOR CONTROL

                </div>

            </div>
        );
    }
);


// =========================================================
// MENTOR ICON
// =========================================================

const MentorIcon = memo(
    function MentorIcon() {
        return (
            <div
                aria-hidden="true"

                className="
                    relative flex

                    h-[54px] w-[54px]

                    shrink-0

                    items-center justify-center

                    rounded-xl border

                    border-cyan-200

                    bg-gradient-to-br

                    from-cyan-50

                    to-indigo-50

                    text-cyan-700

                    dark:border-cyan-500/20

                    dark:from-cyan-500/10

                    dark:to-indigo-500/10

                    dark:text-cyan-400
                "
            >

                <GraduationCap
                    size={29}

                    strokeWidth={1.6}
                />


                {/* Small accent */}

                <div
                    className="
                        absolute -bottom-1 -right-1

                        flex h-5 w-5

                        items-center justify-center

                        rounded-md border

                        border-emerald-200

                        bg-white

                        text-emerald-600

                        dark:border-emerald-500/20

                        dark:bg-[#142e27]

                        dark:text-emerald-400
                    "
                >
                    <ShieldCheck
                        size={12}

                        strokeWidth={2}
                    />
                </div>

            </div>
        );
    }
);


// =========================================================
// MENTOR ROLE INDICATOR
// =========================================================
//
// Role indicator is presentation only.
//
// The page and backend must independently enforce
// mentor permissions.
//
// =========================================================

const MentorRoleIndicator = memo(
    function MentorRoleIndicator() {
        return (
            <span
                className="
                    inline-flex shrink-0

                    items-center gap-1.5

                    rounded-md border

                    border-emerald-200

                    bg-emerald-50

                    px-2 py-1

                    text-[10px] font-semibold

                    text-emerald-700

                    dark:border-emerald-500/15

                    dark:bg-emerald-500/[0.07]

                    dark:text-emerald-400
                "
            >

                <ShieldCheck
                    size={13}

                    aria-hidden="true"
                />

                Mentor

            </span>
        );
    }
);


// =========================================================
// DASHBOARD ACTIONS
// =========================================================

const DashboardActions = memo(
    function DashboardActions({
        refreshing,

        disabled,

        onRefresh,

        onCreateAssignment,
    }) {

        const canRefresh =
            typeof onRefresh === "function";

        const canCreate =
            typeof onCreateAssignment === "function";

        if (!canRefresh && !canCreate) {
            return null;
        }

        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center gap-2

                    lg:shrink-0
                "
            >

                {/* =========================================
                    REFRESH DASHBOARD
                ========================================= */}

                {canRefresh && (
                    <button
                        type="button"

                        title="Dashboard ma’lumotlarini yangilash"

                        aria-label="Dashboard ma’lumotlarini yangilash"

                        aria-busy={refreshing}

                        disabled={
                            disabled ||
                            refreshing
                        }

                        onClick={onRefresh}

                        className={SECONDARY_BUTTON_CLASS}
                    >

                        <RefreshCw
                            size={16}

                            strokeWidth={1.8}

                            aria-hidden="true"

                            className={
                                refreshing
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        <span className="hidden sm:inline">

                            {refreshing
                                ? "Yangilanmoqda..."
                                : "Yangilash"}

                        </span>

                    </button>
                )}


                {/* =========================================
                    CREATE ASSIGNMENT
                ========================================= */}

                {canCreate && (
                    <button
                        type="button"

                        disabled={disabled}

                        onClick={onCreateAssignment}

                        className={`
                            ${PRIMARY_BUTTON_CLASS}

                            flex-1 sm:flex-none
                        `}
                    >

                        <Plus
                            size={18}

                            strokeWidth={2}

                            aria-hidden="true"
                        />

                        <span>
                            Topshiriq yaratish
                        </span>

                        <ArrowUpRight
                            size={13}

                            aria-hidden="true"

                            className="
                                hidden shrink-0

                                xl:block
                            "
                        />

                    </button>
                )}

            </div>
        );
    }
);


// =========================================================
// MAIN MENTOR DASHBOARD HEADER
// =========================================================
//
// Props:
//
// mentorName:
//     Mentor's actual username or display name.
//
// refreshing:
//     Dashboard data is being refreshed.
//
// disabled:
//     Disable dashboard action buttons.
//
// onRefresh:
//     Refresh dashboard information.
//
// onCreateAssignment:
//     Navigate to assignment creation page.
//
// className:
//     Additional styles.
//
// =========================================================

function MentorDashboardHeader({
    mentorName = "",

    refreshing = false,

    disabled = false,

    onRefresh,

    onCreateAssignment,

    className = "",
}) {

    const normalizedName =
        normalizeMentorName(
            mentorName
        );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <header
            className={`
                ${HEADER_CLASS}

                ${className}
            `}
        >

            {/* Decorative elements */}

            <HeaderDecoration />


            {/* Breadcrumb */}

            <HeaderBreadcrumb />


            {/* =============================================
                MAIN HEADER CONTENT
            ============================================= */}

            <div
                className="
                    flex min-w-0 flex-col

                    gap-3

                    p-3.5

                    sm:p-4

                    lg:flex-row

                    lg:items-center

                    lg:justify-between
                "
            >

                {/* Mentor information */}

                <div
                    className="
                        flex min-w-0

                        items-start gap-3

                        sm:items-center
                    "
                >

                    <MentorIcon />


                    <div className="min-w-0 flex-1">

                        {/* Small system label */}

                        <div
                            className="
                                flex min-w-0 flex-wrap

                                items-center gap-2
                            "
                        >

                            <span
                                className="
                                    font-mono text-[9px]

                                    font-medium

                                    tracking-[0.12em]

                                    text-cyan-700

                                    dark:text-cyan-400
                                "
                            >
                                CONTROL CENTER
                            </span>

                            <MentorRoleIndicator />

                        </div>


                        {/* Main title */}

                        <h1
                            className="
                                mt-1 break-words

                                text-xl font-extrabold

                                tracking-tight

                                text-slate-950

                                dark:text-white

                                sm:text-2xl
                            "
                        >
                            Mentor Dashboard
                        </h1>


                        {/* Description */}

                        <p
                            className="
                                mt-1 break-words

                                text-xs leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >

                            {normalizedName && (
                                <span
                                    className="
                                        font-semibold

                                        text-slate-700

                                        dark:text-slate-200
                                    "
                                >
                                    Salom, {normalizedName}!{" "}
                                </span>
                            )}

                            Topshiriqlarni boshqaring
                            va o‘quvchilar bilimini
                            baholang.

                        </p>

                    </div>

                </div>


                {/* Dashboard actions */}

                <DashboardActions
                    refreshing={refreshing}

                    disabled={disabled}

                    onRefresh={onRefresh}

                    onCreateAssignment={
                        onCreateAssignment
                    }
                />

            </div>

        </header>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorDashboardHeader);