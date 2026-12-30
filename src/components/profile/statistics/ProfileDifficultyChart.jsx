// src/components/profile/statistics/ProfileDifficultyChart.jsx

import React, { memo, useMemo } from "react";

import {
    ChartPie,
    Info,
} from "lucide-react";

import {
    normalizeUserCount,
} from "../../users/users-card/userCardHelpers";


// =========================================================
// FSOCIETY — PROFILE DIFFICULTY CHART
// =========================================================
//
// Responsibilities:
//
// - Accepted assignment distribution
// - Easy / Medium / Hard statistics
// - CSS donut chart
// - Difficulty percentages
// - Individual progress bars
//
// Features:
//
// - No additional chart dependencies
// - Dark and light modes
// - Responsive layout
// - Empty state protection
// - Missing and inconsistent data handling
//
// Chart percentages represent the distribution
// of accepted assignments.
//
// They do not represent the user's acceptance rate.
//
// =========================================================


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTIES = Object.freeze([

    {
        key: "easy",

        label: "Oson",

        color: "#34d399",

        textClass: `
            text-emerald-700
            dark:text-emerald-400
        `,

        barClass: `
            bg-emerald-500
            dark:bg-emerald-400
        `,
    },

    {
        key: "medium",

        label: "O‘rtacha",

        color: "#fbbf24",

        textClass: `
            text-amber-700
            dark:text-amber-400
        `,

        barClass: `
            bg-amber-500
            dark:bg-amber-400
        `,
    },

    {
        key: "hard",

        label: "Qiyin",

        color: "#fb7185",

        textClass: `
            text-rose-700
            dark:text-rose-400
        `,

        barClass: `
            bg-rose-500
            dark:bg-rose-400
        `,
    },

]);


// =========================================================
// FORMAT NUMBER
// =========================================================

const formatCount = (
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
// BUILD CHART DATA
// =========================================================

const buildChartData = (
    statistics
) => {

    // =====================================================
    // TOTAL ACCEPTED ASSIGNMENTS
    // =====================================================

    const total = normalizeUserCount(
        statistics?.total
    );


    // =====================================================
    // DIFFICULTY COUNTS
    // =====================================================

    const rows = DIFFICULTIES.map(
        (difficulty) => ({

            ...difficulty,

            count: normalizeUserCount(

                statistics?.[
                    difficulty.key
                ]

            ),

        })
    );


    // =====================================================
    // VALIDATE AVAILABLE VALUES
    // =====================================================

    const hasCompleteStatistics =

        rows.every(

            (row) => row.count !== null

        );


    const difficultyTotal = rows.reduce(

        (sum, row) =>

            sum + (row.count ?? 0),

        0

    );


    // =====================================================
    // VALID DISTRIBUTION
    // =====================================================

    const hasValidDistribution =

        total !== null &&

        total > 0 &&

        hasCompleteStatistics &&

        difficultyTotal === total;


    // =====================================================
    // EMPTY STATISTICS
    // =====================================================

    const isEmpty =

        total === 0 &&

        hasCompleteStatistics &&

        difficultyTotal === 0;


    // =====================================================
    // DATA MISMATCH
    // =====================================================

    const isInconsistent =

        total !== null &&

        hasCompleteStatistics &&

        difficultyTotal !== total;


    // =====================================================
    // CALCULATE DIFFICULTY PERCENTAGES
    // =====================================================

    const items = rows.map(
        (row) => ({

            ...row,

            percentage:

                hasValidDistribution

                    ? (
                        row.count / total
                    ) * 100

                    : null,

        })
    );


    // =====================================================
    // BUILD CSS DONUT GRADIENT
    // =====================================================

    let gradient = null;

    if (hasValidDistribution) {

        let offset = 0;

        const segments = [];

        const visibleItems = items.filter(
            (item) => item.count > 0
        );

        visibleItems.forEach(
            (item, index) => {

                const start = offset;

                const end =

                    index === visibleItems.length - 1

                        ? 100

                        : offset +
                          item.percentage;

                segments.push(

                    `${item.color} ${start}% ${end}%`

                );

                offset = end;

            }
        );

        gradient =

            `conic-gradient(${segments.join(", ")})`;

    }


    // =====================================================
    // RETURN CHART VIEW MODEL
    // =====================================================

    return {

        total,

        items,

        gradient,

        isEmpty,

        isInconsistent,

        hasValidDistribution,

        hasCompleteStatistics,

    };

};


// =========================================================
// CHART HEADER
// =========================================================

const DifficultyChartHeader = memo(
    function DifficultyChartHeader() {

        return (

            <div
                className="
                    flex
                    min-w-0
                    items-center

                    gap-3
                "
            >

                <div
                    className="
                        flex
                        h-10 w-10

                        shrink-0
                        items-center
                        justify-center

                        rounded-xl
                        border

                        border-cyan-200
                        bg-cyan-50
                        text-cyan-700

                        dark:border-cyan-400/20
                        dark:bg-cyan-400/10
                        dark:text-cyan-300
                    "
                >

                    <ChartPie

                        size={20}

                        strokeWidth={1.8}

                        aria-hidden="true"

                    />

                </div>

                <div className="min-w-0">

                    <h3
                        className="
                            text-sm
                            font-bold

                            text-slate-900
                            dark:text-slate-100

                            sm:text-base
                        "
                    >
                        Qiyinlik bo‘yicha taqsimot
                    </h3>

                    <p
                        className="
                            mt-1

                            text-xs
                            leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Bajarilgan topshiriqlar darajasi
                    </p>

                </div>

            </div>

        );
    }
);


// =========================================================
// CSS DONUT CHART
// =========================================================

const DifficultyDonut = memo(
    function DifficultyDonut({
        total,
        gradient,
        items,
        hasValidDistribution,
    }) {

        const accessibleLabel =

            hasValidDistribution

                ? items.map(
                    (item) =>

                        `${item.label}: ${item.count} ta`

                ).join(", ")

                : "Topshiriqlar taqsimoti mavjud emas";


        return (

            <div
                className="
                    flex
                    w-full
                    min-w-0

                    items-center
                    justify-center
                "
            >

                {/* =========================================
                    DONUT RING
                ========================================== */}

                <div

                    role="img"

                    aria-label={
                        accessibleLabel
                    }

                    className="
                        relative

                        flex
                        aspect-square

                        w-full
                        max-w-[210px]

                        items-center
                        justify-center

                        rounded-full

                        bg-slate-200/80
                        dark:bg-white/[0.07]
                    "

                    style={

                        gradient

                            ? {
                                backgroundImage:
                                    gradient,
                            }

                            : undefined

                    }
                >

                    {/* =====================================
                        DONUT CENTER
                    ====================================== */}

                    <div
                        className="
                            absolute
                            inset-[12%]

                            flex
                            items-center
                            justify-center

                            rounded-full

                            bg-white

                            shadow-[inset_0_0_20px_rgba(15,23,42,0.035)]

                            dark:bg-[#111923]
                            dark:shadow-none
                        "
                    >

                        <div
                            className="
                                min-w-0
                                p-3

                                text-center
                            "
                        >

                            <div
                                className="
                                    break-all

                                    text-3xl
                                    font-black
                                    tracking-tight
                                    tabular-nums

                                    text-slate-900
                                    dark:text-white

                                    sm:text-4xl
                                "
                            >
                                {formatCount(total)}
                            </div>

                            <p
                                className="
                                    mt-1

                                    text-xs
                                    font-medium

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                Bajarilgan
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        );

    }
);


// =========================================================
// DIFFICULTY LEGEND ROW
// =========================================================

const DifficultyLegendRow = memo(
    function DifficultyLegendRow({
        item,
    }) {

        const hasPercentage =

            item.percentage !== null;


        return (

            <div
                className="
                    min-w-0
                    space-y-2
                "
            >

                {/* =========================================
                    LABEL / COUNT / PERCENTAGE
                ========================================== */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        gap-2
                    "
                >

                    <div
                        className="
                            flex
                            min-w-0

                            items-center
                            gap-2
                        "
                    >

                        <span

                            aria-hidden="true"

                            className={`
                                h-2.5 w-2.5

                                shrink-0
                                rounded-full

                                ${item.barClass}
                            `}

                        />

                        <span
                            className={`
                                text-xs
                                font-semibold

                                ${item.textClass}
                            `}
                        >
                            {item.label}
                        </span>

                    </div>


                    <div
                        className="
                            flex

                            shrink-0
                            items-center
                            gap-3
                        "
                    >

                        {hasPercentage && (

                            <span
                                className="
                                    text-[11px]
                                    tabular-nums

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >
                                {
                                    Math.round(
                                        item.percentage
                                    )
                                }%
                            </span>

                        )}

                        <span
                            className="
                                text-sm
                                font-bold
                                tabular-nums

                                text-slate-900
                                dark:text-slate-100
                            "
                        >
                            {formatCount(item.count)}
                        </span>

                    </div>

                </div>


                {/* =========================================
                    DISTRIBUTION BAR
                ========================================== */}

                <div

                    aria-hidden="true"

                    className="
                        h-1.5
                        w-full

                        overflow-hidden
                        rounded-full

                        bg-slate-200/80
                        dark:bg-white/[0.07]
                    "
                >

                    {hasPercentage && (

                        <div

                            className={`
                                h-full
                                rounded-full

                                transition-[width]
                                duration-500

                                motion-reduce:transition-none

                                ${item.barClass}
                            `}

                            style={{
                                width:
                                    `${item.percentage}%`,
                            }}
                        />

                    )}

                </div>

            </div>

        );

    }
);


// =========================================================
// CHART FOOTER
// =========================================================

const DifficultyChartFooter = memo(
    function DifficultyChartFooter({
        isEmpty,
        isInconsistent,
        hasValidDistribution,
    }) {

        let message =

            "Mentor tomonidan tasdiqlangan topshiriqlar taqsimoti.";


        if (isEmpty) {

            message =

                "Hali tasdiqlangan topshiriqlar mavjud emas.";

        } else if (isInconsistent) {

            message =

                "Umumiy son va qiyinlik statistikasi mos kelmadi.";

        } else if (!hasValidDistribution) {

            message =

                "Qiyinlik bo‘yicha to‘liq ma’lumot mavjud emas.";

        }


        return (

            <div
                className="
                    mt-5

                    flex
                    items-start
                    gap-2

                    border-t
                    pt-4

                    border-slate-200
                    dark:border-white/[0.07]
                "
            >

                <Info

                    size={15}

                    strokeWidth={1.8}

                    aria-hidden="true"

                    className="
                        mt-0.5
                        shrink-0

                        text-slate-400
                        dark:text-slate-500
                    "

                />

                <p
                    className="
                        text-[11px]
                        leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {message}
                </p>

            </div>

        );

    }
);


// =========================================================
// MAIN PROFILE DIFFICULTY CHART
// =========================================================

function ProfileDifficultyChart({
    statistics,
}) {

    // =====================================================
    // CHART VIEW MODEL
    // =====================================================

    const chart = useMemo(

        () => buildChartData(
            statistics
        ),

        [statistics]

    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section

            aria-label="Topshiriqlar qiyinlik darajasi diagrammasi"

            className="
                relative

                w-full
                min-w-0

                rounded-3xl
                border

                border-slate-200
                bg-white/95

                p-4

                shadow-[0_12px_30px_rgba(15,23,42,0.045)]

                dark:border-white/[0.08]
                dark:bg-[#111923]

                dark:shadow-[0_15px_35px_rgba(0,0,0,0.15)]

                sm:p-5
                lg:p-6
            "
        >

            {/* =============================================
                CHART HEADER
            ============================================== */}

            <DifficultyChartHeader />


            {/* =============================================
                CHART CONTENT
            ============================================== */}

            <div
                className="
                    mt-6

                    grid
                    min-w-0

                    grid-cols-1

                    items-center
                    gap-6

                    sm:grid-cols-[minmax(0,230px)_minmax(0,1fr)]

                    lg:gap-8
                "
            >

                {/* =========================================
                    DONUT CHART
                ========================================== */}

                <DifficultyDonut

                    total={
                        chart.total
                    }

                    gradient={
                        chart.gradient
                    }

                    items={
                        chart.items
                    }

                    hasValidDistribution={
                        chart.hasValidDistribution
                    }

                />


                {/* =========================================
                    DIFFICULTY LEGEND
                ========================================== */}

                <div
                    className="
                        min-w-0
                        space-y-5
                    "
                >

                    {chart.items.map(
                        (item) => (

                            <DifficultyLegendRow

                                key={
                                    item.key
                                }

                                item={
                                    item
                                }

                            />

                        )
                    )}

                </div>

            </div>


            {/* =============================================
                INFORMATION FOOTER
            ============================================== */}

            <DifficultyChartFooter

                isEmpty={
                    chart.isEmpty
                }

                isInconsistent={
                    chart.isInconsistent
                }

                hasValidDistribution={
                    chart.hasValidDistribution
                }

            />

        </section>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(
    ProfileDifficultyChart
);