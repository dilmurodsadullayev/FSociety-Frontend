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
    getUserCoins,
    getUserRating,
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
// - Compact numeric formatting
// - Full values in tooltips
// - Accessible numeric values
// - Dark / Light Mode
// - Missing data fallback
//
// =========================================================


// =========================================================
// STATISTIC COLORS
// =========================================================

const STAT_STYLES = {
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
    },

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
    },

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
    },
};


// =========================================================
// NORMALIZE COUNT
// =========================================================
//
// Missing statistics must not be displayed as
// real zero values.
//
// null -> unavailable
// 0    -> real zero
//
// =========================================================

const normalizeCount = (value) => {
    if (
        value === null ||

        value === undefined ||

        (
            typeof value !== "number" &&
            typeof value !== "string"
        ) ||

        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 0
    ) {
        return null;
    }

    return number;
};


// =========================================================
// FORMAT COUNT
// =========================================================

const formatCount = (value) => {
    return value === null
        ? "—"
        : formatCompactNumber(value);
};


const formatFullCount = (value) => {
    return value === null
        ? "Ma’lumot mavjud emas"
        : value.toLocaleString("uz-UZ");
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
}) => {
    const styles = STAT_STYLES[variant];

    return (
        <div
            title={`${label}: ${fullValue}`}

            className={`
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

                ${styles.background}
            `}
        >
            {/* STAT ICON */}

            <Icon
                size={16}
                strokeWidth={1.9}

                fill={
                    filled
                        ? "currentColor"
                        : "none"
                }

                aria-hidden="true"

                className={`
                    mb-1 shrink-0

                    ${styles.icon}
                `}
            />

            {/* STAT LABEL */}

            <dt
                className="
                    order-3 mt-1
                    w-full truncate

                    text-[9px]
                    sm:text-[10px]

                    font-medium
                    leading-tight

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {label}
            </dt>

            {/* STAT VALUE */}

            <dd
                className="
                    order-2 w-full truncate

                    text-sm font-black
                    leading-none
                    tracking-tight
                    tabular-nums

                    text-slate-900
                    sm:text-base
                    dark:text-white
                "
            >
                <span aria-hidden="true">
                    {value}
                </span>

                <span className="sr-only">
                    {fullValue}
                </span>
            </dd>
        </div>
    );
});

StatItem.displayName = "StatItem";


// =========================================================
// USER CARD STATISTICS
// =========================================================

const UserCardStats = ({ user }) => {
    // =====================================================
    // RATING
    // =====================================================

    const rating = getUserRating(user);

    // =====================================================
    // FCOIN
    // =====================================================

    const rawCoins = Number(
        user?.coins ?? 0
    );

    const safeCoins = Number.isFinite(rawCoins)
        ? Math.max(0, rawCoins)
        : 0;

    const compactCoins = formatCompactNumber(
        safeCoins
    );

    const fullCoins = getUserCoins(user);

    // =====================================================
    // PROBLEMS COUNT
    // =====================================================

    const problemsCount = normalizeCount(
        user?.problems_count
    );

    // =====================================================
    // PROJECTS COUNT
    // =====================================================

    const projectsCount = normalizeCount(
        user?.projects_count
    );

    // =====================================================
    // COMPLETED ASSIGNMENTS COUNT
    // =====================================================

    const completedAssignmentsCount = normalizeCount(
        user?.completed_assignments_count
    );

    // =====================================================
    // STATISTIC CONFIGURATION
    // =====================================================

    const statistics = [
        {
            key: "rating",

            Icon: Star,

            label: "Reyting",

            value: rating,

            fullValue: String(rating),

            variant: "rating",

            filled: true,
        },

        {
            key: "coins",

            Icon: Coins,

            label: "FCoin",

            value: compactCoins,

            fullValue: fullCoins,

            variant: "coins",
        },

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
                />
            ))}
        </dl>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(UserCardStats);