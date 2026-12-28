// src/components/assignments/mentor/dashboard/MentorDashboardStats.jsx

import React, {
    memo,
} from "react";

import {
    ClipboardList,
    Users,
    CheckCircle2,
    Clock3,
    Activity,
    Coins,
    FilePenLine,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

// ============================================================
// FSOCIETY — MENTOR DASHBOARD STATISTICS
// ============================================================
//
// Responsibilities:
//
// - Compact statistics presentation
// - Full dashboard statistics
// - Backend overview normalization
// - Legacy statistics compatibility
// - Actual values only
// - Loading skeletons
// - Refreshing states
// - Error and retry states
// - Dark / Light mode
// - Responsive layout
//
// No API requests are performed inside this component.
//
// ============================================================


// ============================================================
// STATISTICS DISPLAY MODES
// ============================================================

export const MENTOR_STATS_MODE = Object.freeze({
    FULL: "full",

    COMPACT: "compact",
});


// ============================================================
// STATISTICS KEYS
// ============================================================

export const MENTOR_STAT_KEY = Object.freeze({
    ASSIGNMENTS: "assignments",

    STUDENTS: "students",

    ACCEPTED: "accepted",

    PENDING: "pending",

    PENDING_REVIEW: "pending",

    CHANGES_REQUESTED: "changesRequested",

    ACTIVITY: "activity",

    ACTIVITY_RATE: "activity",

    REWARDS: "rewards",

    FCOIN: "rewards",
});


// ============================================================
// STATISTICS CONFIGURATION
// ============================================================

const STAT_CONFIG = Object.freeze({
    [MENTOR_STAT_KEY.ASSIGNMENTS]: {
        label: "Topshiriqlar",

        icon: ClipboardList,

        format: "count",

        iconClass: `
            bg-cyan-50 text-cyan-600
            dark:bg-cyan-500/10
            dark:text-cyan-400
        `,
    },

    [MENTOR_STAT_KEY.STUDENTS]: {
        label: "O‘quvchilar",

        icon: Users,

        format: "count",

        iconClass: `
            bg-sky-50 text-sky-600
            dark:bg-sky-500/10
            dark:text-sky-400
        `,
    },

    [MENTOR_STAT_KEY.ACCEPTED]: {
        label: "Tasdiqlangan",

        icon: CheckCircle2,

        format: "count",

        iconClass: `
            bg-emerald-50 text-emerald-600
            dark:bg-emerald-500/10
            dark:text-emerald-400
        `,
    },

    [MENTOR_STAT_KEY.PENDING]: {
        label: "Tekshiruvda",

        icon: Clock3,

        format: "count",

        iconClass: `
            bg-amber-50 text-amber-600
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },

    [MENTOR_STAT_KEY.CHANGES_REQUESTED]: {
        label: "Qayta ishlash",

        icon: FilePenLine,

        format: "count",

        iconClass: `
            bg-orange-50 text-orange-600
            dark:bg-orange-500/10
            dark:text-orange-400
        `,
    },

    [MENTOR_STAT_KEY.ACTIVITY]: {
        label: "Faollik",

        icon: Activity,

        format: "percentage",

        iconClass: `
            bg-violet-50 text-violet-600
            dark:bg-violet-500/10
            dark:text-violet-400
        `,
    },

    [MENTOR_STAT_KEY.REWARDS]: {
        label: "Berilgan FCoin",

        icon: Coins,

        format: "count",

        iconClass: `
            bg-amber-50 text-amber-600
            dark:bg-amber-500/10
            dark:text-amber-400
        `,
    },
});


// ============================================================
// FULL STATISTICS ORDER
// ============================================================

const FULL_STAT_KEYS = Object.freeze([
    MENTOR_STAT_KEY.ASSIGNMENTS,

    MENTOR_STAT_KEY.STUDENTS,

    MENTOR_STAT_KEY.ACCEPTED,

    MENTOR_STAT_KEY.PENDING,

    MENTOR_STAT_KEY.ACTIVITY,

    MENTOR_STAT_KEY.REWARDS,
]);


// ============================================================
// COMPACT STATISTICS ORDER
// ============================================================

const COMPACT_STAT_KEYS = Object.freeze([
    MENTOR_STAT_KEY.STUDENTS,

    MENTOR_STAT_KEY.ACCEPTED,

    MENTOR_STAT_KEY.PENDING,

    MENTOR_STAT_KEY.ACTIVITY,
]);


// ============================================================
// LEGACY STATISTICS ORDER
// ============================================================
//
// Retain compatibility with the previous flat
// statistics object.
//
// ============================================================

const LEGACY_STAT_KEYS = Object.freeze([
    MENTOR_STAT_KEY.ASSIGNMENTS,

    MENTOR_STAT_KEY.PENDING,

    MENTOR_STAT_KEY.ACCEPTED,

    MENTOR_STAT_KEY.CHANGES_REQUESTED,
]);


// ============================================================
// SHARED STYLES
// ============================================================

const STATS_CONTAINER_CLASS = `
    grid min-w-0
    overflow-hidden
    gap-px rounded-xl border
    border-slate-200/90
    bg-slate-200/90
    shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#263244]
    dark:shadow-none
`;

const STAT_ITEM_CLASS = `
    relative flex min-w-0
    items-center gap-2.5
    bg-white
    px-3 py-3
    sm:px-3.5
    dark:bg-[#101827]
`;

const SKELETON_BLOCK_CLASS = `
    rounded bg-slate-200
    dark:bg-white/[0.07]
`;

const ERROR_CLASS = `
    flex flex-wrap
    items-center justify-between
    gap-2 rounded-xl border
    border-rose-200
    bg-rose-50/95
    px-3 py-2.5
    dark:border-rose-500/20
    dark:bg-[#101827]
`;


// ============================================================
// NUMBER FORMATTERS
// ============================================================

const COUNT_FORMATTER =
    new Intl.NumberFormat(
        "uz-UZ",
        {
            maximumFractionDigits: 0,
        }
    );

const DECIMAL_FORMATTER =
    new Intl.NumberFormat(
        "uz-UZ",
        {
            minimumFractionDigits: 0,

            maximumFractionDigits: 1,
        }
    );


// ============================================================
// HELPERS
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const isRecord = (value) =>
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value);


// ============================================================
// NORMALIZE NUMERIC VALUE
// ============================================================
//
// Supports actual numeric JSON values and numeric
// strings returned by serializers.
//
// null, undefined, booleans and invalid numbers
// are not converted into zero.
//
// ============================================================

const normalizeNumericValue = (value) => {
    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&
        !/^\d+(?:\.\d+)?$/.test(
            value.trim()
        )
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
        return null;
    }

    return number;
};


// ============================================================
// NORMALIZE STATISTICS COUNT
// ============================================================

export const normalizeMentorStatCount = (
    value
) => {
    const count =
        normalizeNumericValue(value);

    if (
        count === null ||
        !Number.isSafeInteger(count)
    ) {
        return null;
    }

    return count;
};


// ============================================================
// FORMAT STATISTICS COUNT
// ============================================================

export const formatMentorStatCount = (
    value
) => {
    const count =
        normalizeMentorStatCount(value);

    if (count === null) {
        return "—";
    }

    return COUNT_FORMATTER.format(
        count
    );
};


// ============================================================
// NORMALIZE PERCENTAGE
// ============================================================

const normalizePercentage = (value) => {
    const percentage =
        normalizeNumericValue(value);

    if (
        percentage === null ||
        percentage > 100
    ) {
        return null;
    }

    return percentage;
};


// ============================================================
// FORMAT PERCENTAGE
// ============================================================

const formatPercentage = (value) => {
    const percentage =
        normalizePercentage(value);

    if (percentage === null) {
        return "—";
    }

    return `${DECIMAL_FORMATTER.format(
        percentage
    )}%`;
};


// ============================================================
// FORMAT AVERAGE SCORE
// ============================================================

const formatAverageScore = (value) => {
    const score =
        normalizeNumericValue(value);

    if (
        score === null ||
        score > 100
    ) {
        return null;
    }

    return DECIMAL_FORMATTER.format(
        score
    );
};


// ============================================================
// STAT VALUE FORMATTING
// ============================================================

const formatStatValue = (
    value,

    format
) => {
    if (format === "percentage") {
        return formatPercentage(value);
    }

    return formatMentorStatCount(value);
};


// ============================================================
// CREATE STAT VALUE
// ============================================================

const createStatValue = ({
    value = null,

    detail = "",
} = {}) => ({
    value,

    detail,
});


// ============================================================
// BUILD DASHBOARD STATISTICS
// ============================================================
//
// Expected backend overview:
//
// {
//     assignments: {...},
//     students: {...},
//     submissions: {...},
//     rewards: {...},
//     activity: {...}
// }
//
// Statistics are derived only from confirmed
// backend response fields.
//
// ============================================================

export const buildMentorDashboardStats = (
    overview
) => {
    const assignmentStats =
        overview?.assignments;

    const studentStats =
        overview?.students;

    const submissionStats =
        overview?.submissions;

    const rewardStats =
        overview?.rewards;

    const activityStats =
        overview?.activity;


    // ========================================================
    // ASSIGNMENT STATISTICS
    // ========================================================

    const totalAssignments =
        normalizeMentorStatCount(
            assignmentStats?.total
        );

    const activeAssignments =
        normalizeMentorStatCount(
            assignmentStats?.active
        );


    // ========================================================
    // STUDENT STATISTICS
    // ========================================================

    const eligibleStudents =
        normalizeMentorStatCount(
            studentStats?.eligible_students
        );

    const activeStudents =
        normalizeMentorStatCount(
            studentStats?.eligible_active_students
        );


    // ========================================================
    // SUBMISSION STATISTICS
    // ========================================================

    const acceptedSubmissions =
        normalizeMentorStatCount(
            submissionStats?.accepted
        );

    const pendingSubmissions =
        normalizeMentorStatCount(
            submissionStats?.pending_review
        );

    const changesRequested =
        normalizeMentorStatCount(
            submissionStats?.changes_requested
        );

    const averageScore =
        formatAverageScore(
            submissionStats?.average_score
        );


    // ========================================================
    // ACTIVITY STATISTICS
    // ========================================================

    const activityRate =
        normalizePercentage(
            studentStats?.activity_rate
        );

    const activityDays =
        normalizeMentorStatCount(
            activityStats?.days
        );


    // ========================================================
    // COIN STATISTICS
    // ========================================================

    const awardedCoins =
        normalizeMentorStatCount(
            rewardStats?.awarded_coins
        );

    const rewardedSubmissions =
        normalizeMentorStatCount(
            rewardStats?.rewarded_submissions
        );


    // ========================================================
    // BUILD RESULT
    // ========================================================

    return {
        [MENTOR_STAT_KEY.ASSIGNMENTS]:
            createStatValue({
                value: totalAssignments,

                detail:
                    activeAssignments !== null

                        ? `${formatMentorStatCount(
                            activeAssignments
                        )} ta faol`

                        : "",
            }),

        [MENTOR_STAT_KEY.STUDENTS]:
            createStatValue({
                value: eligibleStudents,

                detail:
                    activeStudents !== null

                        ? `${formatMentorStatCount(
                            activeStudents
                        )} tasi davrda faol`

                        : "",
            }),

        [MENTOR_STAT_KEY.ACCEPTED]:
            createStatValue({
                value: acceptedSubmissions,

                detail:
                    averageScore !== null

                        ? `O‘rtacha baho: ${averageScore}`

                        : "",
            }),

        [MENTOR_STAT_KEY.PENDING]:
            createStatValue({
                value: pendingSubmissions,

                detail:
                    changesRequested !== null

                        ? `${formatMentorStatCount(
                            changesRequested
                        )} ta qayta ishlash`

                        : "",
            }),

        [MENTOR_STAT_KEY.CHANGES_REQUESTED]:
            createStatValue({
                value: changesRequested,
            }),

        [MENTOR_STAT_KEY.ACTIVITY]:
            createStatValue({
                value: activityRate,

                detail:
                    activityDays !== null &&
                    activityDays > 0

                        ? `Oxirgi ${activityDays} kun`

                        : "",
            }),

        [MENTOR_STAT_KEY.REWARDS]:
            createStatValue({
                value: awardedCoins,

                detail:
                    rewardedSubmissions !== null

                        ? `${formatMentorStatCount(
                            rewardedSubmissions
                        )} ta yechim uchun`

                        : "",
            }),
    };
};


// ============================================================
// ERROR NORMALIZATION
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

    return "Statistikani yuklab bo‘lmadi.";
};


// ============================================================
// NORMALIZE INDIVIDUAL STAT STATE
// ============================================================
//
// Supports:
//
// {
//     assignments: 24
// }
//
// and:
//
// {
//     assignments: {
//         value: 24,
//         loading: false,
//         detail: "...",
//         error: null
//     }
// }
//
// ============================================================

const getStatState = ({
    raw,

    loading,

    config,
}) => {
    const objectState =
        isRecord(raw);

    const rawValue =
        objectState

            ? raw.value ??
                raw.count ??
                null

            : raw;

    const value =
        config.format === "percentage"

            ? normalizePercentage(rawValue)

            : normalizeMentorStatCount(rawValue);

    const detail =
        objectState

            ? (
                normalizeText(raw.detail) ||

                normalizeText(raw.description) ||

                normalizeText(raw.subtitle)
            )

            : "";

    const itemLoading =
        loading ||
        (
            objectState &&
            (
                raw.loading === true ||
                raw.status === "loading"
            )
        );

    return {
        value,

        detail,

        loading:
            itemLoading &&
            value === null,

        refreshing:
            itemLoading &&
            value !== null,

        error:
            objectState

                ? raw.error ?? null

                : null,
    };
};


// ============================================================
// LEGACY STATISTICS DETECTION
// ============================================================

const isLegacyStatistics = (
    overview,

    stats
) => {
    if (
        isRecord(overview) ||
        !isRecord(stats)
    ) {
        return false;
    }

    return (
        !Object.prototype.hasOwnProperty.call(
            stats,

            MENTOR_STAT_KEY.STUDENTS
        ) &&

        !Object.prototype.hasOwnProperty.call(
            stats,

            MENTOR_STAT_KEY.ACTIVITY
        ) &&

        !Object.prototype.hasOwnProperty.call(
            stats,

            MENTOR_STAT_KEY.REWARDS
        )
    );
};


// ============================================================
// RESOLVE STATISTICS KEYS
// ============================================================

const getVisibleStatKeys = ({
    overview,

    stats,

    mode,
}) => {
    if (
        isLegacyStatistics(
            overview,

            stats
        )
    ) {
        return LEGACY_STAT_KEYS;
    }

    if (
        mode === MENTOR_STATS_MODE.COMPACT
    ) {
        return COMPACT_STAT_KEYS;
    }

    return FULL_STAT_KEYS;
};


// ============================================================
// STATISTICS ICON
// ============================================================

const MentorStatIcon = memo(
    function MentorStatIcon({
        config,
    }) {
        const Icon = config.icon;

        return (
            <div
                className={cn(
                    `
                        flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-xl
                        sm:h-10 sm:w-10
                    `,

                    config.iconClass
                )}
            >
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
// SINGLE STAT SKELETON
// ============================================================

const MentorStatSkeleton = memo(
    function MentorStatSkeleton() {
        return (
            <div
                className={cn(
                    STAT_ITEM_CLASS,

                    "motion-safe:animate-pulse"
                )}
                aria-hidden="true"
            >
                <div
                    className={cn(
                        SKELETON_BLOCK_CLASS,

                        `
                            h-9 w-9 shrink-0
                            rounded-xl
                            sm:h-10 sm:w-10
                        `
                    )}
                />

                <div className="
                    min-w-0 flex-1 space-y-2
                ">
                    <div
                        className={cn(
                            SKELETON_BLOCK_CLASS,

                            "h-5 w-14 max-w-full"
                        )}
                    />

                    <div
                        className={cn(
                            SKELETON_BLOCK_CLASS,

                            "h-2.5 w-20 max-w-full"
                        )}
                    />

                    <div
                        className={cn(
                            SKELETON_BLOCK_CLASS,

                            "h-2 w-24 max-w-full"
                        )}
                    />
                </div>
            </div>
        );
    }
);


// ============================================================
// COMPACT STATISTICS ITEM
// ============================================================

const MentorStatCard = memo(
    function MentorStatCard({
        config,

        value,

        detail,

        loading,

        refreshing,

        error,
    }) {
        if (loading) {
            return (
                <MentorStatSkeleton />
            );
        }

        const formattedValue =
            formatStatValue(
                value,

                config.format
            );

        return (
            <div className={STAT_ITEM_CLASS}>

                <MentorStatIcon
                    config={config}
                />

                <div className="
                    min-w-0 flex-1
                ">
                    {/* STAT VALUE */}

                    <div className="
                        flex flex-wrap
                        items-center gap-1.5
                    ">
                        <span className="
                            break-all
                            text-xl font-extrabold
                            leading-tight
                            tracking-tight
                            tabular-nums
                            text-slate-900
                            sm:text-2xl
                            dark:text-slate-100
                        ">
                            {formattedValue}
                        </span>

                        {refreshing && (
                            <RefreshCw
                                size={11}
                                className="
                                    shrink-0
                                    text-slate-400
                                    motion-safe:animate-spin
                                "
                                aria-label="Yangilanmoqda"
                            />
                        )}

                        {error && (
                            <AlertCircle
                                size={13}
                                className="
                                    shrink-0
                                    text-rose-500
                                "
                                aria-label={
                                    getErrorMessage(error)
                                }
                            />
                        )}
                    </div>


                    {/* STAT LABEL */}

                    <p className="
                        mt-0.5 break-words
                        text-[11px]
                        font-medium
                        leading-tight
                        text-slate-600
                        dark:text-slate-300
                    ">
                        {config.label}
                    </p>


                    {/* SUPPORTING STATISTICS */}

                    {detail && (
                        <p className="
                            mt-1 break-words
                            text-[10px]
                            leading-tight
                            text-slate-500
                            dark:text-slate-400
                        ">
                            {detail}
                        </p>
                    )}

                    {!detail && error && (
                        <p className="
                            mt-1 text-[10px]
                            leading-tight
                            text-rose-600
                            dark:text-rose-400
                        ">
                            Yuklashda xatolik
                        </p>
                    )}
                </div>
            </div>
        );
    }
);


// ============================================================
// STATISTICS ERROR NOTICE
// ============================================================

const StatsErrorNotice = memo(
    function StatsErrorNotice({
        error,

        loading,

        onRetry,
    }) {
        if (!error) {
            return null;
        }

        return (
            <div
                role="alert"
                className={ERROR_CLASS}
            >
                <div className="
                    flex min-w-0 flex-1
                    items-center gap-2
                ">
                    <AlertCircle
                        size={16}
                        className="
                            shrink-0 text-rose-500
                        "
                    />

                    <p className="
                        break-words
                        text-xs font-medium
                        text-rose-700
                        dark:text-rose-400
                    ">
                        {getErrorMessage(error)}
                    </p>
                </div>

                {typeof onRetry === "function" && (
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onRetry}
                        className="
                            inline-flex shrink-0
                            items-center justify-center
                            gap-1.5 rounded-lg
                            border border-rose-200
                            bg-white px-2.5 py-1.5
                            text-[11px] font-semibold
                            text-rose-600
                            outline-none
                            transition-colors
                            hover:bg-rose-100
                            focus-visible:ring-2
                            focus-visible:ring-rose-500/40
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            motion-reduce:transition-none
                            dark:border-rose-500/20
                            dark:bg-rose-500/10
                            dark:text-rose-400
                            dark:hover:bg-rose-500/20
                        "
                    >
                        <RefreshCw
                            size={12}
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


// ============================================================
// STATISTICS GRID
// ============================================================

const StatisticsGrid = memo(
    function StatisticsGrid({
        items,
    }) {
        const isCompact =
            items.length <= 4;

        return (
            <div
                className={cn(
                    STATS_CONTAINER_CLASS,

                    isCompact

                        ? `
                            grid-cols-2
                            lg:grid-cols-4
                        `

                        : `
                            grid-cols-2
                            md:grid-cols-3
                            2xl:grid-cols-6
                        `
                )}
            >
                {items.map((item) => (
                    <MentorStatCard
                        key={item.key}
                        config={item.config}
                        value={item.value}
                        detail={item.detail}
                        loading={item.loading}
                        refreshing={item.refreshing}
                        error={item.error}
                    />
                ))}
            </div>
        );
    }
);


// ============================================================
// EXPORTED STATISTICS SKELETON
// ============================================================
//
// Can be used independently by the full workspace
// skeleton without rendering fake statistics.
//
// ============================================================

export const MentorDashboardStatStripSkeleton = memo(
    function MentorDashboardStatStripSkeleton({
        compact = true,

        className = "",
    }) {
        const count =
            compact ? 4 : 6;

        return (
            <div
                role="status"
                aria-label="Statistika yuklanmoqda"
                className={cn(
                    STATS_CONTAINER_CLASS,

                    compact

                        ? `
                            grid-cols-2
                            lg:grid-cols-4
                        `

                        : `
                            grid-cols-2
                            md:grid-cols-3
                            2xl:grid-cols-6
                        `,

                    className
                )}
            >
                {Array.from(
                    {
                        length: count,
                    },

                    (_, index) => (
                        <MentorStatSkeleton
                            key={index}
                        />
                    )
                )}
            </div>
        );
    }
);


// ============================================================
// MAIN STATISTICS COMPONENT
// ============================================================

function MentorDashboardStats({
    overview = null,

    stats = null,

    mode = MENTOR_STATS_MODE.FULL,

    loading = false,

    refreshing = false,

    error = null,

    onRetry,

    className = "",
}) {
    // ========================================================
    // STATISTICS SOURCE
    // ========================================================

    const statistics =
        isRecord(overview)

            ? buildMentorDashboardStats(
                overview
            )

            : (
                isRecord(stats)

                    ? stats

                    : buildMentorDashboardStats(null)
            );


    // ========================================================
    // VISIBLE STATISTICS
    // ========================================================

    const visibleKeys =
        getVisibleStatKeys({
            overview,

            stats,

            mode,
        });


    // ========================================================
    // NORMALIZE STAT STATES
    // ========================================================

    const items = visibleKeys.map(
        (key) => {
            const config = STAT_CONFIG[key];

            const state = getStatState({
                raw: statistics[key],

                loading,

                config,
            });

            return {
                key,

                config,

                ...state,
            };
        }
    );


    // ========================================================
    // ERROR STATE
    // ========================================================

    const firstStatError = items.find(
        (item) => Boolean(item.error)
    )?.error;

    const currentError =
        error ??
        firstStatError ??
        null;


    // ========================================================
    // REQUEST STATE
    // ========================================================

    const isLoading =
        loading ||
        refreshing ||
        items.some(
            (item) =>
                item.loading ||
                item.refreshing
        );


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            className={cn(
                "min-w-0 space-y-2",

                className
            )}
            aria-label="Mentor umumiy statistikasi"
            aria-busy={isLoading}
        >
            {/* STATISTICS ERROR */}

            {currentError && (
                <StatsErrorNotice
                    error={currentError}
                    loading={isLoading}
                    onRetry={onRetry}
                />
            )}


            {/* CURRENT REFRESH STATE */}

            {refreshing && (
                <span
                    role="status"
                    className="sr-only"
                >
                    Mentor statistikasi yangilanmoqda.
                </span>
            )}


            {/* STATISTICS STRIP */}

            <StatisticsGrid
                items={items}
            />

        </section>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorDashboardStats);