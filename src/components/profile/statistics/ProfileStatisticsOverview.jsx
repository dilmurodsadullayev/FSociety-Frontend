// src/components/profile/statistics/ProfileStatisticsOverview.jsx

import React, { memo } from "react";

import {
    ClipboardCheck,
    CheckCircle2,
    Zap,
    Flame,
} from "lucide-react";

import {
    normalizeUserCount,
} from "../../users/users-card/userCardHelpers";


// =========================================================
// FSOCIETY — PROFILE STATISTICS OVERVIEW
// =========================================================
//
// Responsibilities:
//
// - Total accepted assignments
// - Easy assignments
// - Medium assignments
// - Hard assignments
//
// Features:
//
// - Responsive grid
// - Light and dark modes
// - Independent statistic cards
// - Safe number formatting
// - Missing data protection
//
// Statistics are provided by the profile view model.
//
// No API requests or Redux state are managed here.
//
// =========================================================


// =========================================================
// STATISTICS CONFIGURATION
// =========================================================

const STATISTICS_CONFIG = Object.freeze([

    // =====================================================
    // TOTAL ACCEPTED ASSIGNMENTS
    // =====================================================

    {
        key: "total",

        label: "Jami bajarilgan",

        Icon: ClipboardCheck,

        iconClass: `
            border-cyan-200
            bg-cyan-50
            text-cyan-700

            dark:border-cyan-400/20
            dark:bg-cyan-400/10
            dark:text-cyan-300
        `,

        valueClass: `
            text-cyan-700
            dark:text-cyan-300
        `,

        accentClass: `
            via-cyan-400/60
        `,

        glowClass: `
            bg-cyan-400/10
        `,
    },


    // =====================================================
    // EASY ASSIGNMENTS
    // =====================================================

    {
        key: "easy",

        label: "Oson",

        Icon: CheckCircle2,

        iconClass: `
            border-emerald-200
            bg-emerald-50
            text-emerald-700

            dark:border-emerald-400/20
            dark:bg-emerald-400/10
            dark:text-emerald-400
        `,

        valueClass: `
            text-emerald-700
            dark:text-emerald-400
        `,

        accentClass: `
            via-emerald-400/60
        `,

        glowClass: `
            bg-emerald-400/10
        `,
    },


    // =====================================================
    // MEDIUM ASSIGNMENTS
    // =====================================================

    {
        key: "medium",

        label: "O‘rtacha",

        Icon: Zap,

        iconClass: `
            border-amber-200
            bg-amber-50
            text-amber-700

            dark:border-amber-400/20
            dark:bg-amber-400/10
            dark:text-amber-400
        `,

        valueClass: `
            text-amber-700
            dark:text-amber-400
        `,

        accentClass: `
            via-amber-400/60
        `,

        glowClass: `
            bg-amber-400/10
        `,
    },


    // =====================================================
    // HARD ASSIGNMENTS
    // =====================================================

    {
        key: "hard",

        label: "Qiyin",

        Icon: Flame,

        iconClass: `
            border-rose-200
            bg-rose-50
            text-rose-700

            dark:border-rose-400/20
            dark:bg-rose-400/10
            dark:text-rose-400
        `,

        valueClass: `
            text-rose-700
            dark:text-rose-400
        `,

        accentClass: `
            via-rose-400/60
        `,

        glowClass: `
            bg-rose-400/10
        `,
    },

]);


// =========================================================
// FORMAT STATISTIC VALUE
// =========================================================

const formatStatistic = (
    value
) => {

    const count = normalizeUserCount(
        value
    );

    return count === null

        ? "—"

        : count.toLocaleString("uz-UZ");

};


// =========================================================
// INDIVIDUAL STATISTIC CARD
// =========================================================

const ProfileStatisticCard = memo(
    function ProfileStatisticCard({
        config,
        value,
    }) {

        const {
            label,
            Icon,
            iconClass,
            valueClass,
            accentClass,
            glowClass,
        } = config;


        // =================================================
        // NORMALIZED VALUE
        // =================================================

        const count = normalizeUserCount(
            value
        );


        // =================================================
        // RENDER
        // =================================================

        return (

            <article

                className="
                    group
                    relative
                    isolate

                    min-w-0
                    overflow-hidden

                    rounded-2xl
                    border

                    border-slate-200/90
                    bg-white/95

                    p-3
                    sm:p-4

                    shadow-[0_8px_25px_rgba(15,23,42,0.035)]

                    transition-colors
                    duration-300

                    dark:border-white/[0.08]
                    dark:bg-[#111923]

                    dark:shadow-[0_10px_25px_rgba(0,0,0,0.12)]
                "
            >

                {/* =========================================
                    TOP ACCENT
                ========================================== */}

                <div

                    aria-hidden="true"

                    className={`
                        pointer-events-none
                        absolute

                        inset-x-5
                        top-0
                        h-px

                        bg-gradient-to-r
                        from-transparent
                        ${accentClass}
                        to-transparent
                    `}
                />


                {/* =========================================
                    BACKGROUND GLOW
                ========================================== */}

                <div

                    aria-hidden="true"

                    className={`
                        pointer-events-none
                        absolute

                        -right-10
                        -top-10

                        h-28 w-28

                        rounded-full
                        blur-3xl

                        ${glowClass}
                    `}
                />


                {/* =========================================
                    CARD HEADER
                ========================================== */}

                <div
                    className="
                        relative

                        flex
                        min-w-0
                        items-center

                        gap-2.5
                        sm:gap-3
                    "
                >

                    {/* =====================================
                        STATISTIC ICON
                    ====================================== */}

                    <div

                        className={`
                            flex
                            h-9 w-9

                            shrink-0
                            items-center
                            justify-center

                            rounded-xl
                            border

                            sm:h-10
                            sm:w-10

                            ${iconClass}
                        `}
                    >

                        <Icon

                            size={18}

                            strokeWidth={1.8}

                            aria-hidden="true"

                        />

                    </div>


                    {/* =====================================
                        LABEL
                    ====================================== */}

                    <h3
                        className="
                            min-w-0

                            text-[11px]
                            font-semibold
                            leading-relaxed

                            text-slate-500
                            dark:text-slate-400

                            sm:text-xs
                        "
                    >
                        {label}
                    </h3>

                </div>


                {/* =========================================
                    STATISTIC VALUE
                ========================================== */}

                <div
                    className="
                        relative
                        mt-3
                        min-w-0
                    "
                >

                    <div

                        aria-label={
                            count === null

                                ? `${label}: ma’lumot mavjud emas`

                                : `${label}: ${count} ta`
                        }

                        className={`
                            break-words

                            text-2xl
                            font-black
                            tracking-tight
                            tabular-nums

                            sm:text-3xl

                            ${valueClass}
                        `}
                    >
                        {formatStatistic(count)}
                    </div>

                </div>


                {/* =========================================
                    MISSING VALUE
                ========================================== */}

                {count === null && (

                    <p
                        className="
                            relative

                            mt-1

                            text-[10px]
                            leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Ma’lumot mavjud emas
                    </p>

                )}

            </article>

        );
    }
);


// =========================================================
// PROFILE STATISTICS OVERVIEW
// =========================================================

function ProfileStatisticsOverview({
    statistics,
}) {

    return (

        <section

            aria-label="Topshiriqlarning umumiy statistikasi"

            className="
                grid

                w-full
                min-w-0

                grid-cols-2

                gap-3

                sm:gap-4

                xl:grid-cols-4
            "
        >

            {STATISTICS_CONFIG.map(
                (config) => (

                    <ProfileStatisticCard

                        key={
                            config.key
                        }

                        config={
                            config
                        }

                        value={
                            statistics?.[
                                config.key
                            ]
                        }

                    />

                )
            )}

        </section>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(
    ProfileStatisticsOverview
);