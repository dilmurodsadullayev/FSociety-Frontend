// src/components/users/users-card/UserCardStats.jsx

import React, { memo } from "react";

import {
    Coins,
    Star,
    Code2,
    Layers,
    ClipboardCheck,
} from "lucide-react";

import {
    USER_ORDERING,
} from "../../../services/user";

import {
    getUserCoins,
    getUserRating,
    getUserRatingValue,
    getUserCoinBalance,
    getUserAssignmentStatistics,
    normalizeUserCount,
} from "./userCardHelpers";

import formatCompactNumber
    from "../../../utils/formatCompactNumber";


// =========================================================
// FSOCIETY — COMPACT USER CARD STATISTICS
// =========================================================
//
// Statistics:
//
// - Rating
// - FCoin balance
// - Problems count
// - Projects count
// - Completed assignments count
//
// Features:
//
// - Five-column compact layout
// - Active leaderboard highlighting
// - Assignment difficulty information
// - Compact numeric formatting
// - Full values in tooltips
// - Accessible numeric values
// - Dark / Light Mode
// - Missing data protection
// - Backward-compatible assignment statistics
//
// =========================================================


// =========================================================
// STATISTIC COLORS
// =========================================================
//
// Every statistic has a standard style.
//
// Competitive leaderboard statistics additionally
// have an active visual style.
//
// =========================================================

const STAT_STYLES = {

    // =====================================================
    // RATING
    // =====================================================

    rating: {

        icon: `
            text-amber-500
            dark:text-amber-400
        `,

        background: `
            border-amber-200/70
            bg-amber-50/60

            dark:border-amber-400/10
            dark:bg-amber-400/[0.045]
        `,

        activeIcon: `
            text-indigo-600
            dark:text-indigo-300
        `,

        activeBackground: `
            border-indigo-400
            bg-indigo-100/80

            ring-1 ring-inset
            ring-indigo-500/20

            dark:border-indigo-400/60
            dark:bg-indigo-400/[0.15]
            dark:ring-indigo-400/20
        `,

        activeValue: `
            text-indigo-800
            dark:text-indigo-200
        `,

        activeLabel: `
            text-indigo-700
            dark:text-indigo-300
        `,

    },


    // =====================================================
    // FCOIN
    // =====================================================

    coins: {

        icon: `
            text-orange-500
            dark:text-orange-400
        `,

        background: `
            border-orange-200/70
            bg-orange-50/60

            dark:border-orange-400/10
            dark:bg-orange-400/[0.045]
        `,

        activeIcon: `
            text-amber-600
            dark:text-amber-300
        `,

        activeBackground: `
            border-amber-400
            bg-amber-100/80

            ring-1 ring-inset
            ring-amber-500/20

            dark:border-amber-400/60
            dark:bg-amber-400/[0.13]
            dark:ring-amber-400/20
        `,

        activeValue: `
            text-amber-800
            dark:text-amber-200
        `,

        activeLabel: `
            text-amber-700
            dark:text-amber-300
        `,

    },


    // =====================================================
    // PROBLEMS
    // =====================================================

    problems: {

        icon: `
            text-indigo-600
            dark:text-indigo-400
        `,

        background: `
            border-indigo-200/70
            bg-indigo-50/60

            dark:border-indigo-400/10
            dark:bg-indigo-400/[0.045]
        `,

    },


    // =====================================================
    // PROJECTS
    // =====================================================

    projects: {

        icon: `
            text-cyan-600
            dark:text-cyan-400
        `,

        background: `
            border-cyan-200/70
            bg-cyan-50/60

            dark:border-cyan-400/10
            dark:bg-cyan-400/[0.045]
        `,

    },


    // =====================================================
    // ASSIGNMENTS
    // =====================================================

    assignments: {

        icon: `
            text-emerald-600
            dark:text-emerald-400
        `,

        background: `
            border-emerald-200/70
            bg-emerald-50/60

            dark:border-emerald-400/10
            dark:bg-emerald-400/[0.045]
        `,

        activeIcon: `
            text-emerald-600
            dark:text-emerald-300
        `,

        activeBackground: `
            border-emerald-400
            bg-emerald-100/80

            ring-1 ring-inset
            ring-emerald-500/20

            dark:border-emerald-400/60
            dark:bg-emerald-400/[0.13]
            dark:ring-emerald-400/20
        `,

        activeValue: `
            text-emerald-800
            dark:text-emerald-200
        `,

        activeLabel: `
            text-emerald-700
            dark:text-emerald-300
        `,

    },

};


// =========================================================
// DEFAULT STATISTIC STYLE
// =========================================================

const DEFAULT_STAT_STYLE = {

    icon: `
        text-slate-500
        dark:text-slate-400
    `,

    background: `
        border-slate-200
        bg-slate-50

        dark:border-white/10
        dark:bg-white/[0.04]
    `,

};


// =========================================================
// ACTIVE LEADERBOARD STATISTIC
// =========================================================
//
// Determines which statistic should be highlighted.
//
// Search results and newest users receive null
// from the parent UserCard.
//
// =========================================================

const getActiveStatistic = (

    rankingMode

) => {

    switch (rankingMode) {

        case USER_ORDERING.RATING_DESC:

            return "rating";

        case USER_ORDERING.COIN_DESC:

            return "coins";

        case USER_ORDERING.ASSIGNMENTS_DESC:

            return "assignments";

        default:

            return null;

    }

};


// =========================================================
// FORMAT COUNT
// =========================================================
//
// null -> unavailable
//
// 0 -> actual zero
//
// =========================================================

const formatCount = (

    value

) => {

    return value === null

        ? "—"

        : formatCompactNumber(value);

};


// =========================================================
// FORMAT FULL COUNT
// =========================================================

const formatFullCount = (

    value

) => {

    return value === null

        ? "Ma’lumot mavjud emas"

        : value.toLocaleString("uz-UZ");

};


// =========================================================
// ASSIGNMENT DIFFICULTY DESCRIPTION
// =========================================================
//
// Keep the card compact.
//
// Difficulty details are available in the
// native statistic tooltip and accessible value.
//
// Full visual difficulty statistics will be
// displayed on the user's profile.
//
// =========================================================

const getAssignmentDifficultyDescription = (

    statistics

) => {

    if (!statistics.hasDifficultyStatistics) {

        return "";

    }

    const difficultyRows = [

        {

            label: "Oson",

            value: statistics.easy,

        },

        {

            label: "O‘rtacha",

            value: statistics.medium,

        },

        {

            label: "Qiyin",

            value: statistics.hard,

        },

    ];

    return difficultyRows

        .map((item) => (

            `${item.label}: ${formatFullCount(item.value)}`

        ))

        .join(" · ");

};


// =========================================================
// REUSABLE STAT ITEM
// =========================================================

const StatItem = memo(({
    Icon,
    label,
    value,
    fullValue,
    variant,
    filled = false,
    active = false,
    description = "",
}) => {

    // =====================================================
    // STATISTIC STYLE
    // =====================================================

    const styles =

        STAT_STYLES[variant] ??

        DEFAULT_STAT_STYLE;


    // =====================================================
    // ACTIVE STATISTIC STYLE
    // =====================================================

    const isActive = (

        active &&

        Boolean(styles.activeBackground)

    );


    // =====================================================
    // BACKGROUND STYLE
    // =====================================================

    const background = isActive

        ? styles.activeBackground

        : styles.background;


    // =====================================================
    // ICON STYLE
    // =====================================================

    const iconStyle =

        isActive && styles.activeIcon

            ? styles.activeIcon

            : styles.icon;


    // =====================================================
    // VALUE STYLE
    // =====================================================

    const valueStyle =

        isActive && styles.activeValue

            ? styles.activeValue

            : `
                text-slate-900

                dark:text-white
            `;


    // =====================================================
    // LABEL STYLE
    // =====================================================

    const labelStyle =

        isActive && styles.activeLabel

            ? styles.activeLabel

            : `
                text-slate-500

                dark:text-slate-400
            `;


    // =====================================================
    // TOOLTIP CONTENT
    // =====================================================

    const tooltip = description

        ? `${label}: ${fullValue}\n${description}`

        : `${label}: ${fullValue}`;


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div

            title={tooltip}

            data-active={
                isActive
                    ? "true"
                    : undefined
            }

            className={`
                relative

                flex min-w-0

                flex-col items-center

                justify-center

                rounded-lg border

                px-0.5 py-2
                sm:px-1

                text-center

                transition-colors
                duration-200

                motion-reduce:transition-none

                ${background}
            `}

        >

            {/* ============================================ */}
            {/* STAT ICON                                    */}
            {/* ============================================ */}

            <Icon

                size={16}

                strokeWidth={
                    isActive
                        ? 2.2
                        : 1.9
                }

                fill={
                    filled
                        ? "currentColor"
                        : "none"
                }

                aria-hidden="true"

                className={`
                    mb-1 shrink-0

                    ${iconStyle}
                `}

            />


            {/* ============================================ */}
            {/* STAT LABEL                                   */}
            {/* ============================================ */}

            <dt

                className={`
                    order-3 mt-1

                    w-full truncate

                    text-[9px]
                    sm:text-[10px]

                    leading-tight

                    ${
                        isActive

                            ? "font-bold"

                            : "font-medium"
                    }

                    ${labelStyle}
                `}

            >

                {label}

                {isActive && (

                    <span className="sr-only">

                        {" — faol saralash mezoni"}

                    </span>

                )}

            </dt>


            {/* ============================================ */}
            {/* STAT VALUE                                   */}
            {/* ============================================ */}

            <dd

                className={`
                    order-2 w-full truncate

                    text-sm font-black

                    leading-none

                    tracking-tight

                    tabular-nums

                    sm:text-base

                    ${valueStyle}
                `}

            >

                <span aria-hidden="true">

                    {value}

                </span>

                <span className="sr-only">

                    {fullValue}

                    {description && (

                        <>. {description}</>

                    )}

                </span>

            </dd>

        </div>

    );

});

StatItem.displayName = "StatItem";


// =========================================================
// USER CARD STATISTICS
// =========================================================

const UserCardStats = ({
    user,
    rankingMode = null,
}) => {

    // =====================================================
    // ACTIVE LEADERBOARD
    // =====================================================

    const activeStatistic = getActiveStatistic(

        rankingMode

    );


    // =====================================================
    // RATING
    // =====================================================

    const rawRating = getUserRatingValue(

        user

    );

    const rating = rawRating === null

        ? "—"

        : getUserRating(user);

    const fullRating = rawRating === null

        ? "Ma’lumot mavjud emas"

        : String(rating);


    // =====================================================
    // FCOIN
    // =====================================================

    const rawCoins = getUserCoinBalance(

        user

    );

    const compactCoins = formatCount(

        rawCoins

    );

    const fullCoins = rawCoins === null

        ? "Ma’lumot mavjud emas"

        : getUserCoins(user);


    // =====================================================
    // PROBLEMS COUNT
    // =====================================================

    const problemsCount = normalizeUserCount(

        user?.problems_count

    );


    // =====================================================
    // PROJECTS COUNT
    // =====================================================

    const projectsCount = normalizeUserCount(

        user?.projects_count

    );


    // =====================================================
    // COMPLETED ASSIGNMENTS
    // =====================================================
    //
    // Prefer assignment_statistics.total.
    //
    // Fall back to completed_assignments_count
    // for older API responses.
    //
    // =====================================================

    const assignmentStatistics = (

        getUserAssignmentStatistics(user)

    );

    const completedAssignmentsCount =

        assignmentStatistics.total;


    // =====================================================
    // DIFFICULTY DESCRIPTION
    // =====================================================

    const assignmentDescription = (

        getAssignmentDifficultyDescription(

            assignmentStatistics

        )

    );


    // =====================================================
    // STATISTIC CONFIGURATION
    // =====================================================

    const statistics = [

        // =================================================
        // RATING
        // =================================================

        {

            key: "rating",

            Icon: Star,

            label: "Reyting",

            value: rating,

            fullValue: fullRating,

            variant: "rating",

            filled: true,

        },


        // =================================================
        // FCOIN
        // =================================================

        {

            key: "coins",

            Icon: Coins,

            label: "FCoin",

            value: compactCoins,

            fullValue: fullCoins,

            variant: "coins",

        },


        // =================================================
        // PROBLEMS
        // =================================================

        {

            key: "problems",

            Icon: Code2,

            label: "Muammo",

            value: formatCount(

                problemsCount

            ),

            fullValue: formatFullCount(

                problemsCount

            ),

            variant: "problems",

        },


        // =================================================
        // PROJECTS
        // =================================================

        {

            key: "projects",

            Icon: Layers,

            label: "Loyiha",

            value: formatCount(

                projectsCount

            ),

            fullValue: formatFullCount(

                projectsCount

            ),

            variant: "projects",

        },


        // =================================================
        // ASSIGNMENTS
        // =================================================

        {

            key: "assignments",

            Icon: ClipboardCheck,

            label: "Topshiriq",

            value: formatCount(

                completedAssignmentsCount

            ),

            fullValue: formatFullCount(

                completedAssignmentsCount

            ),

            variant: "assignments",

            description: assignmentDescription,

        },

    ];


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <dl

            aria-label="Foydalanuvchi statistikasi"

            className="
                grid min-w-0

                grid-cols-5

                gap-1
                sm:gap-1.5
            "

        >

            {statistics.map((stat) => (

                <StatItem

                    key={stat.key}

                    Icon={stat.Icon}

                    label={stat.label}

                    value={stat.value}

                    fullValue={stat.fullValue}

                    variant={stat.variant}

                    filled={stat.filled}

                    description={stat.description}

                    active={

                        stat.key === activeStatistic

                    }

                />

            ))}

        </dl>

    );

};


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCardStats);