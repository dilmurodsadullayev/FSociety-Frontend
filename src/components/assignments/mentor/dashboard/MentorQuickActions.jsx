// src/components/assignments/mentor/dashboard/MentorQuickActions.jsx

import React, {
    memo,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    ArrowUpRight,
    CalendarDays,
    ClipboardCheck,
    FilePlus,
    FolderOpen,
    History,
    Layers,
    Lock,
    Users,
    Zap,
} from "lucide-react";


// =========================================================
// FSOCIETY — STUDENT PROGRESS STUDIO
// MENTOR QUICK ACTIONS
// =========================================================
//
// Features:
//
// - Create assignment
// - Manage assignments
// - Open mentor review queue
// - Student progress navigation
// - Daily task navigation
// - Review history navigation
// - Optional assignment templates
// - Actual pending review counter
// - Disabled action protection
// - Responsive card grid
// - Dark and light mode
//
// Presentation-only component.
//
// No API requests.
// No Redux mutations.
//
// =========================================================


// =========================================================
// ROUTES
// =========================================================

const CREATE_ASSIGNMENT_ROUTE =

    "/assignments/mentor/create";

const MENTOR_SUBMISSIONS_ROUTE =

    "/assignments/mentor/submissions";

const MENTOR_DAILY_TASKS_ROUTE =

    "/assignments/mentor/daily-tasks";


// =========================================================
// ACTION IDENTIFIERS
// =========================================================

export const MENTOR_QUICK_ACTION = Object.freeze({

    CREATE: "create",

    ASSIGNMENTS: "assignments",

    REVIEW_QUEUE: "reviewQueue",

    STUDENTS: "students",

    DAILY_TASKS: "dailyTasks",

    HISTORY: "history",

    TEMPLATES: "templates",

});


// =========================================================
// ACTION CONFIGURATION
// =========================================================

const ACTION_CONFIG = Object.freeze([

    {
        key: MENTOR_QUICK_ACTION.CREATE,

        title: "Topshiriq yaratish",

        description: "Yangi topshiriq qo‘shing.",

        Icon: FilePlus,

        variant: "cyan",

        to: CREATE_ASSIGNMENT_ROUTE,
    },

    {
        key: MENTOR_QUICK_ACTION.ASSIGNMENTS,

        title: "Topshiriqlarim",

        description: "Topshiriqlarni boshqaring.",

        Icon: FolderOpen,

        variant: "violet",
    },

    {
        key: MENTOR_QUICK_ACTION.REVIEW_QUEUE,

        title: "Yechimlarni tekshirish",

        description: "Yuborilgan kodlarni baholang.",

        Icon: ClipboardCheck,

        variant: "amber",

        to: MENTOR_SUBMISSIONS_ROUTE,
    },

    {
        key: MENTOR_QUICK_ACTION.STUDENTS,

        title: "O‘quvchilar nazorati",

        description: "Bajarilish natijalarini kuzating.",

        Icon: Users,

        variant: "emerald",
    },

    {
        key: MENTOR_QUICK_ACTION.DAILY_TASKS,

        title: "Kunlik rejalar",

        description: "Mashg‘ulotlarni rejalashtiring.",

        Icon: CalendarDays,

        variant: "blue",

        to: MENTOR_DAILY_TASKS_ROUTE,
    },

    {
        key: MENTOR_QUICK_ACTION.HISTORY,

        title: "Baholash tarixi",

        description: "Yakunlangan baholashlarni ko‘ring.",

        Icon: History,

        variant: "violet",
    },

    {
        key: MENTOR_QUICK_ACTION.TEMPLATES,

        title: "Topshiriq shablonlari",

        description: "Tayyor shablondan topshiriq yarating.",

        Icon: Layers,

        variant: "cyan",

        requiresTemplates: true,
    },

]);


// =========================================================
// ACTION COLOR VARIANTS
// =========================================================

const ACTION_VARIANTS = Object.freeze({

    cyan: {

        icon: `
            border-cyan-200

            bg-cyan-50

            text-cyan-700

            dark:border-cyan-500/20

            dark:bg-cyan-500/10

            dark:text-cyan-300
        `,

        hover: `
            hover:border-cyan-300

            dark:hover:border-cyan-500/30
        `,

        text: `
            group-hover:text-cyan-700

            dark:group-hover:text-cyan-300
        `,

    },

    violet: {

        icon: `
            border-violet-200

            bg-violet-50

            text-violet-700

            dark:border-violet-500/20

            dark:bg-violet-500/10

            dark:text-violet-300
        `,

        hover: `
            hover:border-violet-300

            dark:hover:border-violet-500/30
        `,

        text: `
            group-hover:text-violet-700

            dark:group-hover:text-violet-300
        `,

    },

    amber: {

        icon: `
            border-amber-200

            bg-amber-50

            text-amber-700

            dark:border-amber-500/20

            dark:bg-amber-500/10

            dark:text-amber-300
        `,

        hover: `
            hover:border-amber-300

            dark:hover:border-amber-500/30
        `,

        text: `
            group-hover:text-amber-700

            dark:group-hover:text-amber-300
        `,

    },

    emerald: {

        icon: `
            border-emerald-200

            bg-emerald-50

            text-emerald-700

            dark:border-emerald-500/20

            dark:bg-emerald-500/10

            dark:text-emerald-300
        `,

        hover: `
            hover:border-emerald-300

            dark:hover:border-emerald-500/30
        `,

        text: `
            group-hover:text-emerald-700

            dark:group-hover:text-emerald-300
        `,

    },

    blue: {

        icon: `
            border-blue-200

            bg-blue-50

            text-blue-700

            dark:border-blue-500/20

            dark:bg-blue-500/10

            dark:text-blue-300
        `,

        hover: `
            hover:border-blue-300

            dark:hover:border-blue-500/30
        `,

        text: `
            group-hover:text-blue-700

            dark:group-hover:text-blue-300
        `,

    },

});


// =========================================================
// ACTION CARD STYLES
// =========================================================

const ACTION_CARD_CLASS = `
    group relative

    flex min-w-0

    w-full flex-col

    items-start

    rounded-2xl border

    border-slate-200

    bg-white/95

    p-3.5

    text-left

    shadow-sm

    transition-all duration-200

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-cyan-500

    dark:border-[#29384c]

    dark:bg-[#142031]/95

    motion-reduce:transition-none
`;


// =========================================================
// DISABLED CARD STYLE
// =========================================================

const DISABLED_CARD_CLASS = `
    cursor-not-allowed

    opacity-50

    disabled:cursor-not-allowed
`;


// =========================================================
// NORMALIZE PENDING COUNT
// =========================================================

function normalizePendingCount(
    value
) {

    if (

        !Number.isSafeInteger(value) ||

        value <= 0

    ) {

        return null;

    }

    return value;

}


// =========================================================
// PENDING REVIEW COUNTER
// =========================================================

const PendingReviewCounter = memo(
    function PendingReviewCounter({
        count,
    }) {

        const normalizedCount =

            normalizePendingCount(count);

        if (
            normalizedCount === null
        ) {

            return null;

        }

        return (
            <span
                aria-label={
                    `${normalizedCount} ta tekshirilmagan yechim`
                }

                className="
                    inline-flex min-w-[22px]

                    shrink-0 items-center

                    justify-center

                    rounded-lg border

                    border-amber-200

                    bg-amber-50

                    px-1.5 py-1

                    text-[10px] font-bold

                    tabular-nums

                    text-amber-700

                    dark:border-amber-500/20

                    dark:bg-amber-500/10

                    dark:text-amber-300
                "
            >

                {
                    normalizedCount > 99

                        ? "99+"

                        : normalizedCount
                }

            </span>
        );

    }
);


// =========================================================
// ACTION CARD CONTENT
// =========================================================

const QuickActionContent = memo(
    function QuickActionContent({
        config,

        variant,

        disabled,

        pendingCount,
    }) {

        const Icon = config.Icon;

        const isReviewQueue =

            config.key ===

            MENTOR_QUICK_ACTION.REVIEW_QUEUE;

        return (
            <>

                {/* ICON AND ACTION STATUS */}

                <div
                    className="
                        flex min-w-0

                        w-full items-center

                        justify-between gap-2
                    "
                >

                    <div
                        className={`
                            flex h-10 w-10 shrink-0

                            items-center justify-center

                            rounded-xl border

                            ${variant.icon}
                        `}
                    >

                        <Icon
                            size={21}

                            strokeWidth={1.8}

                            aria-hidden="true"
                        />

                    </div>


                    <div
                        className="
                            flex shrink-0

                            items-center gap-1.5
                        "
                    >

                        {isReviewQueue && (
                            <PendingReviewCounter

                                count={pendingCount}

                            />
                        )}


                        {disabled ? (

                            <Lock
                                size={14}

                                aria-hidden="true"

                                className="
                                    text-slate-400

                                    dark:text-slate-500
                                "
                            />

                        ) : (

                            <ArrowUpRight
                                size={17}

                                strokeWidth={1.8}

                                aria-hidden="true"

                                className={`
                                    text-slate-400

                                    transition-colors

                                    motion-reduce:transition-none

                                    ${variant.text}
                                `}
                            />

                        )}

                    </div>

                </div>


                {/* ACTION TITLE */}

                <span
                    className="
                        mt-3

                        w-full min-w-0

                        break-words

                        text-sm font-bold

                        leading-snug

                        text-slate-900

                        dark:text-slate-100
                    "
                >

                    {config.title}

                </span>


                {/* DESCRIPTION */}

                <span
                    className="
                        mt-1

                        w-full min-w-0

                        break-words

                        text-[11px] leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    {config.description}

                </span>

            </>
        );

    }
);


// =========================================================
// QUICK ACTION CARD
// =========================================================

const QuickActionCard = memo(
    function QuickActionCard({
        config,

        pendingCount,

        disabled = false,

        onClick,
    }) {

        const variant =

            ACTION_VARIANTS[config.variant]

            || ACTION_VARIANTS.cyan;

        const hasCallback =

            typeof onClick === "function";

        const unavailable =

            disabled ||

            (
                !hasCallback &&

                !config.to
            );

        const className = `
            ${ACTION_CARD_CLASS}

            ${
                unavailable

                    ? DISABLED_CARD_CLASS

                    : variant.hover
            }
        `;

        const content = (

            <QuickActionContent

                config={config}

                variant={variant}

                pendingCount={pendingCount}

                disabled={unavailable}

            />

        );


        // =================================================
        // CALLBACK ACTION
        // =================================================

        if (hasCallback) {

            const handleClick = () => {

                if (!unavailable) {

                    onClick();

                }

            };

            return (
                <button
                    type="button"

                    disabled={unavailable}

                    onClick={handleClick}

                    className={className}
                >

                    {content}

                </button>
            );

        }


        // =================================================
        // DISABLED ROUTE ACTION
        // =================================================

        if (unavailable) {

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


        // =================================================
        // EXISTING APPLICATION ROUTE
        // =================================================

        return (
            <Link
                to={config.to}

                className={className}
            >

                {content}

            </Link>
        );

    }
);


// =========================================================
// QUICK ACTIONS HEADER
// =========================================================

const QuickActionsHeader = memo(
    function QuickActionsHeader() {

        return (
            <div
                className="
                    flex min-w-0

                    items-center gap-2

                    px-0.5
                "
            >

                <Zap
                    size={17}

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

                        sm:text-base
                    "
                >

                    Tezkor amallar

                </h2>

            </div>
        );

    }
);


// =========================================================
// MAIN MENTOR QUICK ACTIONS
// =========================================================
//
// Existing props:
//
// pendingCount
// disabled
// onCreateAssignment
// onOpenAssignments
// onOpenQueue
// onOpenHistory
// className
//
// New optional props:
//
// onOpenStudents
// onOpenDailyTasks
// onOpenTemplates
// showTemplates
//
// =========================================================

function MentorQuickActions({
    pendingCount = null,

    disabled = false,

    onCreateAssignment,

    onOpenAssignments,

    onOpenQueue,

    onOpenStudents,

    onOpenDailyTasks,

    onOpenHistory,

    onOpenTemplates,

    showTemplates = false,

    className = "",
}) {

    // =====================================================
    // ACTION CALLBACKS
    // =====================================================

    const callbacks = {

        [MENTOR_QUICK_ACTION.CREATE]:

            onCreateAssignment,

        [MENTOR_QUICK_ACTION.ASSIGNMENTS]:

            onOpenAssignments,

        [MENTOR_QUICK_ACTION.REVIEW_QUEUE]:

            onOpenQueue,

        [MENTOR_QUICK_ACTION.STUDENTS]:

            onOpenStudents,

        [MENTOR_QUICK_ACTION.DAILY_TASKS]:

            onOpenDailyTasks,

        [MENTOR_QUICK_ACTION.HISTORY]:

            onOpenHistory,

        [MENTOR_QUICK_ACTION.TEMPLATES]:

            onOpenTemplates,

    };


    // =====================================================
    // AVAILABLE ACTIONS
    // =====================================================

    const availableActions =

        ACTION_CONFIG.filter(

            (config) => {

                const hasCallback =

                    typeof callbacks[config.key]

                    === "function";

                // =========================================
                // Templates must be implemented first.
                // =========================================

                if (config.requiresTemplates) {

                    return (

                        showTemplates &&

                        hasCallback

                    );

                }

                // =========================================
                // Do not display unfinished navigation
                // or actions without a valid handler.
                // =========================================

                return (

                    hasCallback ||

                    Boolean(config.to)

                );

            }

        );


    // =====================================================
    // EMPTY ACTION LIST
    // =====================================================

    if (availableActions.length === 0) {

        return null;

    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor tezkor amallari"

            className={`
                min-w-0 space-y-3

                ${className}
            `}
        >

            <QuickActionsHeader />


            <div
                className="
                    grid min-w-0

                    grid-cols-1

                    gap-3

                    min-[380px]:grid-cols-2

                    lg:grid-cols-3
                "
            >

                {availableActions.map((config) => (

                    <QuickActionCard

                        key={config.key}

                        config={config}

                        pendingCount={pendingCount}

                        disabled={disabled}

                        onClick={
                            callbacks[config.key]
                        }

                    />

                ))}

            </div>

        </section>
    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorQuickActions);