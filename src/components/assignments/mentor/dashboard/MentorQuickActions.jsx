import React, {
    memo,
} from "react";

import {
    ArrowUpRight,
    ClipboardCheck,
    FilePlus,
    FolderOpen,
    History,
    Lock,
    Zap,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR QUICK ACTIONS
// =========================================================
//
// Features:
//
// - Create assignment
// - Manage assignments
// - Open review queue
// - Open review history
// - Pending review counter
// - Disabled action protection
// - Responsive layout
// - Dark and light mode
// - Reduced motion support
//
// Presentation-only component.
//
// Navigation is controlled by the parent page.
// No API requests or Redux mutations.
//
// =========================================================


// =========================================================
// ACTION IDENTIFIERS
// =========================================================

export const MENTOR_QUICK_ACTION = Object.freeze({
    CREATE: "create",

    ASSIGNMENTS: "assignments",

    REVIEW_QUEUE: "reviewQueue",

    HISTORY: "history",
});


// =========================================================
// ACTION CONFIGURATION
// =========================================================

const ACTION_CONFIG = Object.freeze([
    {
        key: MENTOR_QUICK_ACTION.CREATE,

        title: "Topshiriq yaratish",

        description: "Yangi coding mission yarating.",

        technicalLabel: "CREATE MISSION",

        Icon: FilePlus,

        variant: "cyan",
    },

    {
        key: MENTOR_QUICK_ACTION.ASSIGNMENTS,

        title: "Topshiriqlarim",

        description: "Topshiriqlarni boshqaring.",

        technicalLabel: "MANAGE MISSIONS",

        Icon: FolderOpen,

        variant: "violet",
    },

    {
        key: MENTOR_QUICK_ACTION.REVIEW_QUEUE,

        title: "Kodlarni tekshirish",

        description: "O‘quvchilar yechimlarini baholang.",

        technicalLabel: "CODE REVIEW",

        Icon: ClipboardCheck,

        variant: "amber",
    },

    {
        key: MENTOR_QUICK_ACTION.HISTORY,

        title: "Baholash tarixi",

        description: "Yakunlangan baholashlarni ko‘ring.",

        technicalLabel: "REVIEW HISTORY",

        Icon: History,

        variant: "emerald",
    },
]);


// =========================================================
// COLOR VARIANTS
// =========================================================

const ACTION_VARIANTS = Object.freeze({
    cyan: {
        icon: `
            border-cyan-200
            bg-cyan-50
            text-cyan-700

            dark:border-cyan-500/15
            dark:bg-cyan-500/10
            dark:text-cyan-400
        `,

        hover: `
            enabled:hover:border-cyan-300
            dark:enabled:hover:border-cyan-500/30
        `,

        text: "text-cyan-700 dark:text-cyan-400",

        glow: "bg-cyan-500/[0.07]",
    },

    violet: {
        icon: `
            border-violet-200
            bg-violet-50
            text-violet-700

            dark:border-violet-500/15
            dark:bg-violet-500/10
            dark:text-violet-400
        `,

        hover: `
            enabled:hover:border-violet-300
            dark:enabled:hover:border-violet-500/30
        `,

        text: "text-violet-700 dark:text-violet-400",

        glow: "bg-violet-500/[0.07]",
    },

    amber: {
        icon: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-500/15
            dark:bg-amber-500/10
            dark:text-amber-400
        `,

        hover: `
            enabled:hover:border-amber-300
            dark:enabled:hover:border-amber-500/30
        `,

        text: "text-amber-700 dark:text-amber-400",

        glow: "bg-amber-500/[0.07]",
    },

    emerald: {
        icon: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-500/15
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,

        hover: `
            enabled:hover:border-emerald-300
            dark:enabled:hover:border-emerald-500/30
        `,

        text: "text-emerald-700 dark:text-emerald-400",

        glow: "bg-emerald-500/[0.07]",
    },
});


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border
    border-slate-200

    bg-white
    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const ACTION_CARD_CLASS = `
    group relative isolate

    flex min-w-0 flex-col

    items-start overflow-hidden

    rounded-lg border
    border-slate-200

    bg-slate-50/70

    p-3

    text-left

    transition-colors duration-150

    dark:border-[#263244]
    dark:bg-[#151e2c]

    disabled:cursor-not-allowed
    disabled:opacity-50

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500

    motion-reduce:transition-none
`;


// =========================================================
// PENDING COUNT VALIDATION
// =========================================================

function normalizePendingCount(value) {
    return (
        Number.isSafeInteger(value) &&
        value >= 0
    )
        ? value
        : null;
}


// =========================================================
// PENDING REVIEW COUNTER
// =========================================================

const PendingReviewCounter = memo(
    function PendingReviewCounter({
        count,
    }) {

        const normalized =
            normalizePendingCount(count);

        if (
            normalized === null ||
            normalized === 0
        ) {
            return null;
        }

        return (
            <span
                title={`${normalized} ta yechim tekshirish navbatida`}

                aria-label={`${normalized} ta yechim tekshirish navbatida`}

                className="
                    inline-flex min-w-[23px]

                    items-center justify-center

                    rounded-md border
                    border-amber-200

                    bg-amber-50

                    px-1.5 py-0.5

                    font-mono text-[10px]
                    font-bold tabular-nums

                    text-amber-700

                    dark:border-amber-500/20
                    dark:bg-amber-500/10
                    dark:text-amber-400
                "
            >
                {normalized > 99
                    ? "99+"
                    : normalized}
            </span>
        );
    }
);


// =========================================================
// ACTION CARD DECORATION
// =========================================================

const ActionDecoration = memo(
    function ActionDecoration({
        variant,
    }) {
        return (
            <div
                aria-hidden="true"

                className="
                    pointer-events-none absolute
                    inset-0 -z-10

                    overflow-hidden
                "
            >
                <div
                    className={`
                        absolute -right-8 -top-10

                        h-28 w-28 rounded-full
                        blur-2xl

                        ${variant.glow}
                    `}
                />

                <div
                    className="
                        absolute bottom-0 right-0

                        h-10 w-10

                        rounded-tl-full
                        border-l border-t

                        border-slate-200/60
                        dark:border-white/[0.035]
                    "
                />
            </div>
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
            ACTION_VARIANTS[config.variant] ||
            ACTION_VARIANTS.cyan;

        const Icon = config.Icon;

        const unavailable =
            disabled ||
            typeof onClick !== "function";

        const isReviewQueue =
            config.key ===
            MENTOR_QUICK_ACTION.REVIEW_QUEUE;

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

                title={
                    unavailable
                        ? "Ushbu bo‘lim hozircha mavjud emas"
                        : config.title
                }

                className={`
                    ${ACTION_CARD_CLASS}

                    ${variant.hover}
                `}
            >

                {/* Decoration */}

                <ActionDecoration
                    variant={variant}
                />


                {/* Icon and action indicator */}

                <div
                    className="
                        flex w-full min-w-0

                        items-center justify-between
                        gap-2
                    "
                >
                    <div
                        className={`
                            flex h-10 w-10

                            shrink-0 items-center
                            justify-center

                            rounded-lg border

                            ${variant.icon}
                        `}
                    >
                        <Icon
                            size={21}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="flex items-center gap-2">

                        {isReviewQueue && (
                            <PendingReviewCounter
                                count={pendingCount}
                            />
                        )}

                        {unavailable ? (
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
                                size={16}
                                strokeWidth={1.8}
                                aria-hidden="true"

                                className={`
                                    text-slate-400

                                    transition-colors

                                    ${variant.text}

                                    motion-reduce:transition-none
                                `}
                            />
                        )}

                    </div>

                </div>


                {/* Action title */}

                <span
                    className="
                        mt-3 block w-full

                        break-words

                        text-sm font-bold

                        text-slate-800
                        dark:text-slate-100
                    "
                >
                    {config.title}
                </span>


                {/* Description */}

                <span
                    className="
                        mt-1 block w-full

                        break-words

                        text-[11px] leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {config.description}
                </span>


                {/* Technical identifier */}

                <span
                    className={`
                        mt-auto pt-3

                        font-mono text-[9px]

                        font-medium

                        tracking-wider

                        ${variant.text}
                    `}
                >
                    {config.technicalLabel}
                </span>

            </button>
        );
    }
);


// =========================================================
// QUICK ACTIONS HEADER
// =========================================================

const QuickActionsHeader = memo(
    function QuickActionsHeader() {
        return (
            <header
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between
                    gap-2

                    border-b border-slate-200

                    bg-slate-50/60

                    px-3 py-3

                    dark:border-[#263244]
                    dark:bg-white/[0.015]

                    sm:px-4
                "
            >
                <div className="flex items-center gap-2">

                    <Zap
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"

                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Quick Actions
                    </h2>

                </div>

                <span
                    className="
                        hidden font-mono text-[9px]

                        tracking-wider

                        text-slate-500
                        dark:text-slate-400

                        sm:inline
                    "
                >
                    MENTOR TOOLS
                </span>

            </header>
        );
    }
);


// =========================================================
// MAIN MENTOR QUICK ACTIONS
// =========================================================
//
// Props:
//
// pendingCount:
//     Confirmed pending submission count.
//
// disabled:
//     Disable all actions.
//
// onCreateAssignment:
//     Open assignment creation page.
//
// onOpenAssignments:
//     Open mentor assignment management.
//
// onOpenQueue:
//     Open mentor review queue.
//
// onOpenHistory:
//     Open mentor review history.
//
// className:
//     Additional panel styles.
//
// =========================================================

function MentorQuickActions({
    pendingCount = null,

    disabled = false,

    onCreateAssignment,

    onOpenAssignments,

    onOpenQueue,

    onOpenHistory,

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

        [MENTOR_QUICK_ACTION.HISTORY]:
            onOpenHistory,
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor tezkor amallari"

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            <QuickActionsHeader />


            {/* Responsive action grid */}

            <div
                className="
                    grid min-w-0

                    grid-cols-1 gap-2.5

                    p-3

                    min-[380px]:grid-cols-2

                    sm:p-3.5
                "
            >
                {ACTION_CONFIG.map((config) => (
                    <QuickActionCard
                        key={config.key}

                        config={config}

                        pendingCount={
                            pendingCount
                        }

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