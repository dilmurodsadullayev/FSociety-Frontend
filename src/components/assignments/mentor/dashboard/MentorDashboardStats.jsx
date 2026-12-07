import React, {
    memo,
} from "react";

import {
    Activity,
    AlertCircle,
    CheckCircle2,
    ClipboardList,
    Clock3,
    Database,
    RefreshCw,
    RotateCcw,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR DASHBOARD STATISTICS
// =========================================================
//
// Features:
//
// - Assignment count
// - Pending review count
// - Accepted submission count
// - Changes requested count
// - Independent statistic loading states
// - Independent statistic error states
// - Unknown count handling
// - Skeleton animation
// - Number formatting
// - Responsive grid
// - Dark and light mode
// - Reduced motion support
//
// Presentation-only component.
//
// Statistics must come from backend responses.
//
// Never invent server statistics.
//
// =========================================================


// =========================================================
// STATISTIC IDENTIFIERS
// =========================================================

export const MENTOR_STAT_KEY = Object.freeze({
    ASSIGNMENTS: "assignments",

    PENDING: "pending",

    ACCEPTED: "accepted",

    CHANGES_REQUESTED: "changesRequested",
});


// =========================================================
// STATISTIC CONFIGURATION
// =========================================================

const STAT_CONFIG = Object.freeze([

    {
        key: MENTOR_STAT_KEY.ASSIGNMENTS,

        label: "Topshiriqlarim",

        description:
            "Siz yaratgan topshiriqlar",

        Icon: ClipboardList,

        variant: "cyan",
    },

    {
        key: MENTOR_STAT_KEY.PENDING,

        label: "Tekshirish navbati",

        description:
            "Baholanishi kerak bo‘lgan yechimlar",

        Icon: Clock3,

        variant: "amber",
    },

    {
        key: MENTOR_STAT_KEY.ACCEPTED,

        label: "Tasdiqlangan",

        description:
            "Qabul qilingan yechimlar",

        Icon: CheckCircle2,

        variant: "emerald",
    },

    {
        key: MENTOR_STAT_KEY.CHANGES_REQUESTED,

        label: "Qayta ishlash",

        description:
            "Tuzatish so‘ralgan yechimlar",

        Icon: RotateCcw,

        variant: "violet",
    },

]);


// =========================================================
// COLOR VARIANTS
// =========================================================

const STAT_VARIANTS = Object.freeze({

    cyan: {
        text: `
            text-cyan-700

            dark:text-cyan-400
        `,

        icon: `
            border-cyan-200

            bg-cyan-50

            text-cyan-700

            dark:border-cyan-500/15

            dark:bg-cyan-500/10

            dark:text-cyan-400
        `,

        glow: "bg-cyan-500/[0.07]",

        accent: "bg-cyan-500",
    },

    amber: {
        text: `
            text-amber-700

            dark:text-amber-400
        `,

        icon: `
            border-amber-200

            bg-amber-50

            text-amber-700

            dark:border-amber-500/15

            dark:bg-amber-500/10

            dark:text-amber-400
        `,

        glow: "bg-amber-500/[0.07]",

        accent: "bg-amber-500",
    },

    emerald: {
        text: `
            text-emerald-700

            dark:text-emerald-400
        `,

        icon: `
            border-emerald-200

            bg-emerald-50

            text-emerald-700

            dark:border-emerald-500/15

            dark:bg-emerald-500/10

            dark:text-emerald-400
        `,

        glow: "bg-emerald-500/[0.07]",

        accent: "bg-emerald-500",
    },

    violet: {
        text: `
            text-violet-700

            dark:text-violet-400
        `,

        icon: `
            border-violet-200

            bg-violet-50

            text-violet-700

            dark:border-violet-500/15

            dark:bg-violet-500/10

            dark:text-violet-400
        `,

        glow: "bg-violet-500/[0.07]",

        accent: "bg-violet-500",
    },

});


// =========================================================
// SHARED CARD STYLES
// =========================================================

const CARD_CLASS = `
    group relative isolate

    flex min-w-0 flex-col

    overflow-hidden

    rounded-xl border

    border-slate-200

    bg-white

    p-3

    shadow-sm

    transition-colors duration-150

    hover:border-slate-300

    dark:border-[#263244]

    dark:bg-[#111925]

    dark:hover:border-[#344256]

    sm:p-3.5

    motion-reduce:transition-none
`;


// =========================================================
// COUNT VALIDATION
// =========================================================
//
// Zero is a valid count.
//
// null, undefined, negative numbers and invalid
// values are treated as unknown.
//
// =========================================================

export function normalizeMentorStatCount(value) {

    if (
        !Number.isSafeInteger(value) ||

        value < 0
    ) {
        return null;
    }

    return value;
}


// =========================================================
// NUMBER FORMATTER
// =========================================================

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");


// =========================================================
// FORMAT STATISTIC VALUE
// =========================================================

export function formatMentorStatCount(value) {

    const normalized =
        normalizeMentorStatCount(value);

    if (normalized === null) {
        return "—";
    }

    return numberFormatter.format(
        normalized
    );
}


// =========================================================
// NORMALIZE STATISTIC RESPONSE
// =========================================================
//
// Every statistic is independently represented as:
//
// {
//     value: number | null,
//     loading: boolean,
//     error: object | string | null
// }
//
// This allows separate API requests for each count.
//
// =========================================================

function getStatState(
    stats,

    key,

    globalLoading
) {

    const item =
        stats?.[key];

    const isStateObject =
        Boolean(item) &&

        typeof item === "object" &&

        !Array.isArray(item);

    const rawValue =
        isStateObject
            ? item.value
            : item;

    return {
        value:
            normalizeMentorStatCount(
                rawValue
            ),

        loading:
            globalLoading === true ||

            (
                isStateObject &&

                item.loading === true
            ),

        error:
            isStateObject
                ? item.error ?? null
                : null,
    };
}


// =========================================================
// STATISTIC DECORATION
// =========================================================

const StatDecoration = memo(
    function StatDecoration({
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

                {/* Accent on the left edge */}

                <div
                    className={`
                        absolute left-0 top-3

                        h-7 w-[2px]

                        rounded-r-full

                        ${variant.accent}
                    `}
                />


                {/* Subtle background glow */}

                <div
                    className={`
                        absolute -right-8 -top-10

                        h-28 w-28

                        rounded-full

                        blur-2xl

                        ${variant.glow}
                    `}
                />


                {/* Decorative corner */}

                <div
                    className="
                        absolute bottom-0 right-0

                        h-12 w-12

                        rounded-tl-full border-l border-t

                        border-slate-200/50

                        dark:border-white/[0.025]
                    "
                />

            </div>
        );
    }
);


// =========================================================
// STATISTIC SKELETON
// =========================================================

const StatSkeleton = memo(
    function StatSkeleton() {
        return (
            <div
                role="status"

                aria-live="polite"

                className="
                    mt-1.5 space-y-2

                    motion-safe:animate-pulse
                "
            >

                <span className="sr-only">
                    Statistika yuklanmoqda...
                </span>

                <div
                    aria-hidden="true"

                    className="
                        h-8 w-[72px]

                        rounded-md

                        bg-slate-200

                        dark:bg-[#263244]
                    "
                />

                <div
                    aria-hidden="true"

                    className="
                        h-2 w-4/5

                        rounded-full

                        bg-slate-100

                        dark:bg-[#1e293b]
                    "
                />

            </div>
        );
    }
);


// =========================================================
// STATISTIC ERROR
// =========================================================

const StatError = memo(
    function StatError() {
        return (
            <div
                role="status"

                className="mt-1"
            >

                <p
                    className="
                        text-2xl font-bold

                        text-slate-400

                        dark:text-slate-500
                    "
                >
                    —
                </p>

                <span
                    className="
                        mt-1 inline-flex

                        items-center gap-1

                        text-[10px]

                        text-red-600

                        dark:text-red-400
                    "
                >

                    <AlertCircle
                        size={12}

                        aria-hidden="true"
                    />

                    Ma’lumot yuklanmadi

                </span>

            </div>
        );
    }
);


// =========================================================
// STATISTIC VALUE
// =========================================================

const StatValue = memo(
    function StatValue({
        value,

        colorClass,

        description,
    }) {

        const known =
            value !== null;

        return (
            <div className="mt-1">

                <p
                    className={`
                        break-words

                        text-2xl font-extrabold

                        leading-tight

                        tracking-tight

                        tabular-nums

                        sm:text-3xl

                        ${
                            known
                                ? colorClass
                                : `
                                    text-slate-400

                                    dark:text-slate-500
                                `
                        }
                    `}
                >

                    {formatMentorStatCount(value)}

                </p>

                <p
                    className="
                        mt-1 flex items-start gap-1

                        text-[10px]

                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    <Database
                        size={11}

                        strokeWidth={1.8}

                        aria-hidden="true"

                        className="mt-0.5 shrink-0"
                    />

                    <span className="min-w-0 break-words">

                        {known
                            ? description
                            : "Ma’lumot hali olinmagan"}

                    </span>

                </p>

            </div>
        );
    }
);


// =========================================================
// INDIVIDUAL STATISTIC CARD
// =========================================================

const MentorStatCard = memo(
    function MentorStatCard({
        config,

        value,

        loading,

        error,
    }) {

        const variant =
            STAT_VARIANTS[config.variant] ||

            STAT_VARIANTS.cyan;

        const Icon =
            config.Icon;


        // =================================================
        // RENDER
        // =================================================

        return (
            <article
                aria-label={config.label}

                aria-busy={loading}

                className={CARD_CLASS}
            >

                {/* Decorative elements */}

                <StatDecoration
                    variant={variant}
                />


                {/* =========================================
                    CARD ICON AND TOP STATUS
                ========================================= */}

                <div
                    className="
                        flex items-center

                        justify-between gap-2
                    "
                >

                    <div
                        className={`
                            flex h-9 w-9

                            shrink-0

                            items-center justify-center

                            rounded-lg border

                            ${variant.icon}
                        `}
                    >

                        <Icon
                            size={19}

                            strokeWidth={1.7}

                            aria-hidden="true"
                        />

                    </div>


                    <Activity
                        size={16}

                        strokeWidth={1.6}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-slate-300

                            dark:text-slate-600
                        "
                    />

                </div>


                {/* =========================================
                    STATISTIC LABEL
                ========================================= */}

                <h3
                    className="
                        mt-3 break-words

                        text-xs font-medium

                        text-slate-600

                        dark:text-slate-300
                    "
                >

                    {config.label}

                </h3>


                {/* =========================================
                    LOADING / ERROR / VALUE
                ========================================= */}

                {loading ? (

                    <StatSkeleton />

                ) : error ? (

                    <StatError />

                ) : (

                    <StatValue
                        value={value}

                        colorClass={variant.text}

                        description={
                            config.description
                        }
                    />

                )}

            </article>
        );
    }
);


// =========================================================
// STATISTICS HEADER
// =========================================================

const StatisticsHeader = memo(
    function StatisticsHeader({
        loading,

        hasError,

        onRetry,
    }) {
        return (
            <div
                className="
                    flex min-w-0 flex-wrap

                    items-center justify-between gap-2

                    px-0.5
                "
            >

                <div className="flex min-w-0 items-center gap-2">

                    <Activity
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
                        "
                    >
                        Umumiy statistika
                    </h2>

                </div>


                {/* =========================================
                    RETRY FAILED STATISTICS
                ========================================= */}

                {hasError &&
                    typeof onRetry === "function" && (

                        <button
                            type="button"

                            disabled={loading}

                            onClick={onRetry}

                            className="
                                inline-flex items-center gap-1.5

                                rounded-md border

                                border-slate-200

                                bg-white

                                px-2.5 py-1.5

                                text-[10px] font-semibold

                                text-slate-600

                                enabled:hover:text-cyan-700

                                disabled:cursor-not-allowed

                                disabled:opacity-40

                                dark:border-[#344256]

                                dark:bg-[#182333]

                                dark:text-slate-300

                                dark:enabled:hover:text-cyan-400

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500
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


// =========================================================
// MAIN MENTOR DASHBOARD STATISTICS
// =========================================================
//
// Props:
//
// stats:
//     {
//         assignments: number | state,
//         pending: number | state,
//         accepted: number | state,
//         changesRequested: number | state
//     }
//
// loading:
//     Global loading state.
//
// onRetry:
//     Retry failed statistics requests.
//
// className:
//     Additional styles.
//
// =========================================================

function MentorDashboardStats({
    stats = null,

    loading = false,

    onRetry,

    className = "",
}) {

    // =====================================================
    // NORMALIZE STATISTIC ITEMS
    // =====================================================

    const items =
        STAT_CONFIG.map((config) => ({
            config,

            ...getStatState(
                stats,

                config.key,

                loading
            ),
        }));


    // =====================================================
    // AGGREGATED PRESENTATION STATE
    // =====================================================

    const hasLoading =
        items.some(
            (item) => item.loading
        );

    const hasError =
        items.some(
            (item) => Boolean(item.error)
        );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor umumiy statistikasi"

            aria-busy={hasLoading}

            className={`
                min-w-0 space-y-2.5

                ${className}
            `}
        >

            {/* Statistics heading */}

            <StatisticsHeader
                loading={hasLoading}

                hasError={hasError}

                onRetry={onRetry}
            />


            {/* =============================================
                RESPONSIVE STATISTICS GRID
            ============================================= */}

            <div
                className="
                    grid min-w-0

                    grid-cols-1

                    gap-2.5

                    min-[380px]:grid-cols-2

                    lg:grid-cols-4
                "
            >

                {items.map((item) => (

                    <MentorStatCard
                        key={item.config.key}

                        config={item.config}

                        value={item.value}

                        loading={item.loading}

                        error={item.error}
                    />

                ))}

            </div>

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorDashboardStats);