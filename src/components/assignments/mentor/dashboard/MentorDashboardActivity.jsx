// src/components/assignments/mentor/dashboard/MentorDashboardActivity.jsx

import React, { memo, useMemo } from "react";

import {
    Activity,
    BarChart3,
    CalendarDays,
    CheckCircle2,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import {
    DASHBOARD_ACTIVITY_PERIODS,
} from "../../../../services/assignments/mentorDashboardApi";

// ============================================================
// FSOCIETY — MENTOR DASHBOARD ACTIVITY
// ============================================================
//
// Responsibilities:
//
// - Daily submission activity
// - Accepted submission statistics
// - Activity period selection
// - Responsive activity chart
// - Dark / Light mode
// - Loading and refreshing states
// - Error and empty states
//
// All statistics are received from the backend.
//
// No additional chart library is required.
//
// ============================================================


// ============================================================
// STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden
    rounded-2xl border border-slate-200/80
    bg-white/95 shadow-sm
    dark:border-white/[0.08]
    dark:bg-slate-950/90
    dark:shadow-none
`;

const SELECT_CLASS = `
    rounded-xl border border-slate-200
    bg-slate-50 px-3 py-2.5
    text-xs font-medium text-slate-700
    outline-none transition
    focus:border-cyan-500
    focus:ring-2 focus:ring-cyan-500/20
    disabled:cursor-not-allowed
    disabled:opacity-50
    dark:border-white/10
    dark:bg-white/[0.04]
    dark:text-slate-300
`;

const RETRY_CLASS = `
    inline-flex items-center justify-center
    gap-2 rounded-xl px-4 py-2
    text-xs font-semibold
    bg-slate-100 text-slate-700
    transition hover:bg-slate-200
    disabled:cursor-not-allowed
    disabled:opacity-50
    dark:bg-white/[0.06]
    dark:text-slate-200
    dark:hover:bg-white/10
`;


// ============================================================
// CHART CONSTANTS
// ============================================================

const DEFAULT_DAYS = 7;

const CHART_HEIGHT = 210;

const AXIS_DIVISIONS = 4;

const EMPTY_ARRAY = Object.freeze([]);

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    }
);

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }
);


// ============================================================
// CLASS NAME HELPER
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");


// ============================================================
// NUMBER HELPERS
// ============================================================

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const formatNumber = (value) => {
    if (!isValidCount(value)) {
        return "—";
    }

    return NUMBER_FORMATTER.format(value);
};


// ============================================================
// DATE HELPERS
// ============================================================
//
// Backend activity dates are calendar dates.
//
// UTC formatting prevents timezone conversion from
// shifting a calendar date backwards or forwards.
//
// ============================================================

const parseActivityDate = (value) => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const date = new Date(`${value}T00:00:00Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return null;
    }

    return date;
};

const formatShortDate = (value) => {
    const date = parseActivityDate(value);

    return date
        ? SHORT_DATE_FORMATTER.format(date)
        : "—";
};

const formatFullDate = (value) => {
    const date = parseActivityDate(value);

    return date
        ? FULL_DATE_FORMATTER.format(date)
        : "—";
};


// ============================================================
// ACTIVITY PERIOD
// ============================================================

const normalizePeriod = (value) => {
    const days = Number(value);

    return DASHBOARD_ACTIVITY_PERIODS.some(
        (period) => period.value === days
    )
        ? days
        : DEFAULT_DAYS;
};


// ============================================================
// ACTIVITY RESULTS
// ============================================================
//
// Expected backend result:
//
// {
//     date: "2026-12-28",
//     submitted_attempts: 12,
//     accepted_submissions: 8,
// }
//
// Invalid records are not converted into fake statistics.
//
// ============================================================

const getActivityResults = (activity) => {
    if (!Array.isArray(activity?.results)) {
        return EMPTY_ARRAY;
    }

    return activity.results.filter(
        (item) =>
            Boolean(item) &&
            parseActivityDate(item.date) !== null &&
            isValidCount(item.submitted_attempts) &&
            isValidCount(item.accepted_submissions)
    );
};


// ============================================================
// ACTIVITY TOTALS
// ============================================================

const getActivityTotals = (results) => {
    if (!results.length) {
        return {
            submittedAttempts: null,
            acceptedSubmissions: null,
        };
    }

    return results.reduce(
        (totals, item) => ({
            submittedAttempts:
                totals.submittedAttempts +
                item.submitted_attempts,

            acceptedSubmissions:
                totals.acceptedSubmissions +
                item.accepted_submissions,
        }),
        {
            submittedAttempts: 0,
            acceptedSubmissions: 0,
        }
    );
};


// ============================================================
// CHART SCALE
// ============================================================

const getChartScale = (results) => {
    const maximum = results.reduce(
        (currentMaximum, item) =>
            Math.max(
                currentMaximum,
                item.submitted_attempts,
                item.accepted_submissions
            ),
        0
    );

    const step = Math.max(
        1,
        Math.ceil(maximum / AXIS_DIVISIONS)
    );

    const upperBound = step * AXIS_DIVISIONS;

    const ticks = Array.from(
        {
            length: AXIS_DIVISIONS + 1,
        },
        (_, index) =>
            upperBound - index * step
    );

    return {
        maximum: upperBound,
        ticks,
    };
};


// ============================================================
// ERROR MESSAGE
// ============================================================

const getErrorMessage = (error) => {
    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error;
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return "Faollik ma’lumotlarini yuklab bo‘lmadi.";
};


// ============================================================
// ACTIVITY HEADER
// ============================================================

const ActivityHeader = memo(
    function ActivityHeader({
        days,
        refreshing,
        disabled,
        onDaysChange,
    }) {
        const canChangePeriod =
            typeof onDaysChange === "function";

        return (
            <div className="
                flex flex-wrap items-center
                justify-between gap-4
            ">
                <div className="flex min-w-0 items-center gap-3">

                    <div className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl bg-cyan-50
                        text-cyan-600
                        dark:bg-cyan-500/10
                        dark:text-cyan-400
                    ">
                        <Activity size={21} />
                    </div>

                    <div className="min-w-0">

                        <h2 className="
                            text-base font-bold
                            text-slate-900
                            dark:text-white
                        ">
                            O‘quvchilar faolligi
                        </h2>

                        <p className="
                            mt-1 text-xs
                            text-slate-500
                            dark:text-slate-400
                        ">
                            Yechimlarning kunlik dinamikasi
                        </p>

                    </div>
                </div>

                <div className="
                    flex items-center gap-2
                    max-sm:w-full
                ">
                    {refreshing && (
                        <RefreshCw
                            size={14}
                            className="
                                shrink-0 animate-spin
                                text-cyan-500
                            "
                            aria-label="Yangilanmoqda"
                        />
                    )}

                    <CalendarDays
                        size={15}
                        className="
                            shrink-0 text-slate-400
                        "
                        aria-hidden="true"
                    />

                    {canChangePeriod ? (
                        <select
                            value={days}
                            disabled={disabled}
                            onChange={(event) =>
                                onDaysChange(
                                    normalizePeriod(
                                        event.target.value
                                    )
                                )
                            }
                            aria-label="Faollik davri"
                            className={cn(
                                SELECT_CLASS,
                                "max-sm:flex-1"
                            )}
                        >
                            {DASHBOARD_ACTIVITY_PERIODS.map(
                                (period) => (
                                    <option
                                        key={period.value}
                                        value={period.value}
                                    >
                                        {period.label}
                                    </option>
                                )
                            )}
                        </select>
                    ) : (
                        <span className="
                            text-xs font-medium
                            text-slate-500
                            dark:text-slate-400
                        ">
                            Oxirgi {days} kun
                        </span>
                    )}
                </div>
            </div>
        );
    }
);


// ============================================================
// ACTIVITY SUMMARY ITEM
// ============================================================

const ActivitySummaryItem = memo(
    function ActivitySummaryItem({
        icon: Icon,
        label,
        value,
        variant,
    }) {
        const isAccepted =
            variant === "accepted";

        return (
            <div
                className={cn(
                    `
                        min-w-0 rounded-xl
                        border p-3 sm:p-4
                    `,
                    isAccepted
                        ? `
                            border-emerald-200/60
                            bg-emerald-50/70
                            dark:border-emerald-500/15
                            dark:bg-emerald-500/[0.06]
                        `
                        : `
                            border-cyan-200/60
                            bg-cyan-50/70
                            dark:border-cyan-500/15
                            dark:bg-cyan-500/[0.06]
                        `
                )}
            >
                <div className="
                    flex items-start gap-2
                    text-xs font-medium
                    text-slate-600
                    dark:text-slate-400
                ">
                    <Icon
                        size={15}
                        className={cn(
                            "mt-0.5 shrink-0",
                            isAccepted
                                ? "text-emerald-500"
                                : "text-cyan-500"
                        )}
                        aria-hidden="true"
                    />

                    <span>{label}</span>
                </div>

                <div
                    className={cn(
                        `
                            mt-2 text-2xl font-black
                            tabular-nums sm:text-3xl
                        `,
                        isAccepted
                            ? `
                                text-emerald-600
                                dark:text-emerald-400
                            `
                            : `
                                text-cyan-600
                                dark:text-cyan-400
                            `
                    )}
                >
                    {formatNumber(value)}
                </div>
            </div>
        );
    }
);


// ============================================================
// ACTIVITY SUMMARY
// ============================================================

const ActivitySummary = memo(
    function ActivitySummary({
        totals,
    }) {
        return (
            <div className="grid grid-cols-2 gap-3">

                <ActivitySummaryItem
                    icon={BarChart3}
                    label="Yuborilgan urinishlar"
                    value={totals.submittedAttempts}
                    variant="submitted"
                />

                <ActivitySummaryItem
                    icon={CheckCircle2}
                    label="Qabul qilingan yechimlar"
                    value={totals.acceptedSubmissions}
                    variant="accepted"
                />

            </div>
        );
    }
);


// ============================================================
// CHART LEGEND
// ============================================================

const ActivityLegend = memo(
    function ActivityLegend() {
        return (
            <div className="
                flex flex-wrap items-center
                justify-center gap-x-5 gap-y-2
            ">
                <div className="flex items-center gap-2">

                    <span className="
                        h-2.5 w-2.5 rounded-sm
                        bg-cyan-500
                    " />

                    <span className="
                        text-xs text-slate-500
                        dark:text-slate-400
                    ">
                        Urinishlar
                    </span>

                </div>

                <div className="flex items-center gap-2">

                    <span className="
                        h-2.5 w-2.5 rounded-sm
                        bg-emerald-400
                    " />

                    <span className="
                        text-xs text-slate-500
                        dark:text-slate-400
                    ">
                        Qabul qilingan
                    </span>

                </div>
            </div>
        );
    }
);


// ============================================================
// CHART GRID LINES
// ============================================================

const ChartGridLines = memo(
    function ChartGridLines({
        ticks,
    }) {
        return (
            <div
                className="
                    pointer-events-none
                    absolute inset-0
                "
                aria-hidden="true"
            >
                {ticks.map((tick, index) => (
                    <div
                        key={tick}
                        style={{
                            top: `${
                                (index / AXIS_DIVISIONS) *
                                100
                            }%`,
                        }}
                        className="
                            absolute left-0 right-0
                            border-t border-dashed
                            border-slate-200
                            dark:border-white/[0.08]
                        "
                    />
                ))}
            </div>
        );
    }
);


// ============================================================
// Y AXIS
// ============================================================

const ChartYAxis = memo(
    function ChartYAxis({
        ticks,
    }) {
        return (
            <div
                style={{
                    height: CHART_HEIGHT,
                }}
                className="relative w-12 shrink-0"
                aria-hidden="true"
            >
                {ticks.map((tick, index) => (
                    <span
                        key={tick}
                        style={{
                            top: `${
                                (index / AXIS_DIVISIONS) *
                                100
                            }%`,
                        }}
                        className="
                            absolute right-3
                            -translate-y-1/2
                            text-[10px] font-medium
                            tabular-nums
                            text-slate-400
                        "
                    >
                        {formatNumber(tick)}
                    </span>
                ))}
            </div>
        );
    }
);


// ============================================================
// CHART COLUMN
// ============================================================

const ActivityChartColumn = memo(
    function ActivityChartColumn({
        item,
        maximum,
    }) {
        const submittedHeight =
            (item.submitted_attempts / maximum) *
            100;

        const acceptedHeight =
            (item.accepted_submissions / maximum) *
            100;

        const description = [
            formatFullDate(item.date),

            `${formatNumber(
                item.submitted_attempts
            )} ta urinish`,

            `${formatNumber(
                item.accepted_submissions
            )} ta qabul qilingan yechim`,
        ].join(" • ");

        return (
            <div
                role="img"
                aria-label={description}
                title={description}
                tabIndex={0}
                className="
                    group relative flex h-full
                    min-w-0 items-end justify-center
                    rounded-lg outline-none
                    transition-colors
                    hover:bg-slate-100/70
                    focus-visible:bg-slate-100/70
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500/50
                    dark:hover:bg-white/[0.04]
                    dark:focus-visible:bg-white/[0.04]
                "
            >
                <div className="
                    flex h-full w-full max-w-[44px]
                    items-end justify-center
                    gap-1 px-1
                ">
                    <div
                        style={{
                            height: `${submittedHeight}%`,
                        }}
                        className="
                            w-1/2 rounded-t-md
                            bg-gradient-to-t
                            from-cyan-700 to-cyan-400
                            transition-all duration-300
                            group-hover:brightness-110
                            dark:from-cyan-600
                            dark:to-cyan-400
                        "
                        aria-hidden="true"
                    />

                    <div
                        style={{
                            height: `${acceptedHeight}%`,
                        }}
                        className="
                            w-1/2 rounded-t-md
                            bg-gradient-to-t
                            from-emerald-600
                            to-emerald-400
                            transition-all duration-300
                            group-hover:brightness-110
                        "
                        aria-hidden="true"
                    />
                </div>

                <div className="
                    pointer-events-none
                    absolute left-1/2 top-2 z-20
                    hidden -translate-x-1/2
                    whitespace-nowrap rounded-lg
                    border border-slate-200
                    bg-white px-2 py-1.5
                    text-[10px] font-semibold
                    shadow-lg
                    group-hover:block
                    group-focus:block
                    dark:border-white/10
                    dark:bg-slate-900
                ">
                    <span className="text-cyan-600 dark:text-cyan-400">
                        {formatNumber(
                            item.submitted_attempts
                        )}
                    </span>

                    <span className="mx-1.5 text-slate-400">
                        /
                    </span>

                    <span className="text-emerald-600 dark:text-emerald-400">
                        {formatNumber(
                            item.accepted_submissions
                        )}
                    </span>
                </div>
            </div>
        );
    }
);


// ============================================================
// ACTIVITY CHART
// ============================================================

const ActivityChart = memo(
    function ActivityChart({
        results,
        scale,
    }) {
        const gridTemplateColumns =
            `repeat(${results.length}, minmax(0, 1fr))`;

        const minimumWidth = Math.max(
            280,
            results.length *
                (results.length > 14 ? 36 : 48)
        );

        return (
            <div className="min-w-0">

                <div
                    className="
                        overflow-x-auto
                        overscroll-x-contain
                        px-1 pb-3 pt-3
                    "
                    aria-label="Kunlik faollik grafigi"
                    tabIndex={0}
                >
                    <div
                        style={{
                            minWidth: minimumWidth + 48,
                        }}
                        className="flex min-w-0"
                    >
                        <ChartYAxis
                            ticks={scale.ticks}
                        />

                        <div className="min-w-0 flex-1">

                            <div
                                style={{
                                    height: CHART_HEIGHT,
                                }}
                                className="relative"
                            >
                                <ChartGridLines
                                    ticks={scale.ticks}
                                />

                                <div
                                    style={{
                                        gridTemplateColumns,
                                    }}
                                    className="
                                        relative grid h-full
                                    "
                                >
                                    {results.map((item) => (
                                        <ActivityChartColumn
                                            key={item.date}
                                            item={item}
                                            maximum={scale.maximum}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div
                                style={{
                                    gridTemplateColumns,
                                }}
                                className="mt-3 grid"
                                aria-hidden="true"
                            >
                                {results.map((item) => (
                                    <span
                                        key={item.date}
                                        className="
                                            whitespace-nowrap
                                            text-center
                                            text-[10px]
                                            font-medium
                                            text-slate-400
                                        "
                                    >
                                        {results.length > 14
                                            ? item.date.slice(8)
                                            : formatShortDate(
                                                item.date
                                            )}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <ActivityLegend />

            </div>
        );
    }
);


// ============================================================
// DATE RANGE
// ============================================================

const ActivityDateRange = memo(
    function ActivityDateRange({
        activity,
    }) {
        if (
            !parseActivityDate(activity?.from_date) ||
            !parseActivityDate(activity?.to_date)
        ) {
            return null;
        }

        return (
            <div className="
                flex flex-wrap items-center
                justify-between gap-2
                border-t border-slate-100 pt-4
                text-[11px] text-slate-500
                dark:border-white/[0.06]
                dark:text-slate-400
            ">
                <span>
                    {formatFullDate(activity.from_date)}
                    {" — "}
                    {formatFullDate(activity.to_date)}
                </span>

                {activity.timezone && (
                    <span>
                        {activity.timezone}
                    </span>
                )}
            </div>
        );
    }
);


// ============================================================
// LOADING SKELETON
// ============================================================

export const MentorDashboardActivitySkeleton = memo(
    function MentorDashboardActivitySkeleton({
        days = DEFAULT_DAYS,
    }) {
        const heights = [
            35,
            66,
            44,
            82,
            55,
            74,
            95,
        ];

        const normalizedDays = normalizePeriod(days);

        return (
            <div
                className="animate-pulse space-y-5"
                role="status"
                aria-label="Faollik yuklanmoqda"
            >
                <div className="grid grid-cols-2 gap-3">

                    {[0, 1].map((index) => (
                        <div
                            key={index}
                            className="
                                space-y-3 rounded-xl
                                border border-slate-100
                                bg-slate-50 p-4
                                dark:border-white/[0.04]
                                dark:bg-white/[0.03]
                            "
                        >
                            <div className="
                                h-3 w-3/4 rounded
                                bg-slate-200
                                dark:bg-white/[0.07]
                            " />

                            <div className="
                                h-8 w-16 rounded
                                bg-slate-200
                                dark:bg-white/[0.07]
                            " />
                        </div>
                    ))}
                </div>

                <div className="overflow-hidden">

                    <div
                        style={{
                            height: CHART_HEIGHT,
                            minWidth: normalizedDays * 30,
                            gridTemplateColumns:
                                `repeat(${normalizedDays}, minmax(0, 1fr))`,
                        }}
                        className="
                            grid items-end gap-3
                            px-3
                        "
                    >
                        {Array.from(
                            {
                                length: normalizedDays,
                            },
                            (_, index) => (
                                <div
                                    key={index}
                                    className="
                                        flex h-full
                                        items-end gap-1
                                    "
                                >
                                    <div
                                        style={{
                                            height: `${
                                                heights[
                                                    index %
                                                    heights.length
                                                ]
                                            }%`,
                                        }}
                                        className="
                                            w-1/2 rounded-t
                                            bg-slate-200
                                            dark:bg-white/[0.07]
                                        "
                                    />

                                    <div
                                        style={{
                                            height: `${
                                                heights[
                                                    index %
                                                    heights.length
                                                ] * 0.65
                                            }%`,
                                        }}
                                        className="
                                            w-1/2 rounded-t
                                            bg-slate-100
                                            dark:bg-white/[0.04]
                                        "
                                    />
                                </div>
                            )
                        )}
                    </div>
                </div>

                <div className="flex justify-center gap-4">

                    <div className="
                        h-3 w-20 rounded
                        bg-slate-200
                        dark:bg-white/[0.07]
                    " />

                    <div className="
                        h-3 w-24 rounded
                        bg-slate-200
                        dark:bg-white/[0.07]
                    " />

                </div>
            </div>
        );
    }
);


// ============================================================
// ERROR STATE
// ============================================================

const ActivityError = memo(
    function ActivityError({
        error,
        disabled,
        onRetry,
        compact = false,
    }) {
        return (
            <div
                role="alert"
                className={cn(
                    `
                        rounded-xl
                        border border-rose-200
                        bg-rose-50
                        dark:border-rose-500/20
                        dark:bg-rose-500/[0.06]
                    `,
                    compact
                        ? "p-3"
                        : "px-5 py-8 text-center"
                )}
            >
                <AlertCircle
                    size={compact ? 18 : 26}
                    className={cn(
                        "text-rose-500",
                        compact
                            ? "mb-2"
                            : "mx-auto mb-3"
                    )}
                />

                <p className="
                    text-sm font-semibold
                    text-rose-700
                    dark:text-rose-400
                ">
                    {getErrorMessage(error)}
                </p>

                {typeof onRetry === "function" && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onRetry}
                        className={cn(
                            RETRY_CLASS,
                            "mt-3"
                        )}
                    >
                        <RefreshCw size={14} />

                        Qayta urinish
                    </button>
                )}
            </div>
        );
    }
);


// ============================================================
// EMPTY STATE
// ============================================================

const ActivityEmpty = memo(
    function ActivityEmpty() {
        return (
            <div className="
                flex min-h-[240px] flex-col
                items-center justify-center
                rounded-xl border border-dashed
                border-slate-200 px-6 py-8
                text-center
                dark:border-white/10
            ">
                <div className="
                    mb-4 flex h-14 w-14
                    items-center justify-center
                    rounded-2xl bg-slate-100
                    text-slate-400
                    dark:bg-white/[0.05]
                    dark:text-slate-500
                ">
                    <BarChart3 size={26} />
                </div>

                <h3 className="
                    text-sm font-bold text-slate-700
                    dark:text-slate-200
                ">
                    Faollik ma’lumotlari mavjud emas
                </h3>

                <p className="
                    mt-2 max-w-xs text-xs leading-6
                    text-slate-500
                    dark:text-slate-400
                ">
                    Tanlangan davr uchun ma’lumotlar
                    mavjud bo‘lganda shu yerda ko‘rinadi.
                </p>
            </div>
        );
    }
);


// ============================================================
// MAIN COMPONENT
// ============================================================

const MentorDashboardActivity = ({
    activity = null,

    days,

    loading = false,

    refreshing = false,

    error = null,

    disabled = false,

    onDaysChange,

    onRetry,

    className = "",
}) => {
    // ========================================================
    // DERIVED DATA
    // ========================================================

    const selectedDays = normalizePeriod(
        days ?? activity?.days
    );

    const results = useMemo(
        () => getActivityResults(activity),
        [activity]
    );

    const totals = useMemo(
        () => getActivityTotals(results),
        [results]
    );

    const scale = useMemo(
        () => getChartScale(results),
        [results]
    );

    const hasData = results.length > 0;

    const initialLoading =
        loading && !hasData;

    const isRefreshing =
        refreshing || (loading && hasData);

    const noActivity =
        hasData &&
        totals.submittedAttempts === 0 &&
        totals.acceptedSubmissions === 0;


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            className={cn(
                PANEL_CLASS,
                "p-4 sm:p-5",
                className
            )}
            aria-label="O‘quvchilar faolligi"
            aria-busy={loading || refreshing}
        >
            <ActivityHeader
                days={selectedDays}
                refreshing={isRefreshing}
                disabled={disabled}
                onDaysChange={onDaysChange}
            />

            <div className="mt-5 space-y-5">

                {initialLoading ? (
                    <MentorDashboardActivitySkeleton
                        days={selectedDays}
                    />
                ) : error && !hasData ? (
                    <ActivityError
                        error={error}
                        disabled={disabled || loading}
                        onRetry={onRetry}
                    />
                ) : hasData ? (
                    <>
                        {error && (
                            <ActivityError
                                error={error}
                                disabled={
                                    disabled ||
                                    isRefreshing
                                }
                                onRetry={onRetry}
                                compact
                            />
                        )}

                        <ActivitySummary
                            totals={totals}
                        />

                        <ActivityChart
                            results={results}
                            scale={scale}
                        />

                        {noActivity && (
                            <p className="
                                text-center text-xs
                                text-slate-500
                                dark:text-slate-400
                            ">
                                Tanlangan davrda hech qanday
                                yechim faolligi qayd etilmagan.
                            </p>
                        )}

                        <ActivityDateRange
                            activity={activity}
                        />
                    </>
                ) : (
                    <ActivityEmpty />
                )}

            </div>
        </section>
    );
};


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardActivity);