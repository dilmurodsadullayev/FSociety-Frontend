// src/components/profile/statistics/ProfileStatistics.jsx

import React, { memo } from "react";

import {
    BarChart3,
} from "lucide-react";


// =========================================================
// PROFILE STATISTICS COMPONENTS
// =========================================================

import ProfileStatisticsOverview
    from "./ProfileStatisticsOverview";

import ProfileDifficultyChart
    from "./ProfileDifficultyChart";


// =========================================================
// FSOCIETY — PROFILE STATISTICS
// =========================================================
//
// Responsibilities:
//
// - Profile statistics layout
// - Accepted assignment overview
// - Difficulty distribution chart
//
// Architecture:
//
// ProfileStatistics
//     ProfileStatisticsOverview
//     ProfileDifficultyChart
//
// All statistics are received from the existing
// profile API through buildProfileViewModel.
//
// No additional API requests are performed.
//
// Features:
//
// - Dark and light modes
// - Responsive design
// - Independent reusable components
// - Safe missing data handling
//
// Future extensions:
//
// - Activity calendar
// - Programming language statistics
// - Average assignment score
// - Assignment history
// - Daily activity streak
//
// =========================================================


// =========================================================
// PROFILE STATISTICS HEADER
// =========================================================

const ProfileStatisticsHeader = memo(
    function ProfileStatisticsHeader() {

        return (

            <header

                className="
                    relative
                    isolate

                    w-full
                    min-w-0
                    overflow-hidden

                    rounded-3xl
                    border

                    border-slate-200/90
                    bg-white/95

                    p-4
                    sm:p-5
                    lg:p-6

                    shadow-[0_12px_30px_rgba(15,23,42,0.045)]

                    dark:border-white/[0.08]
                    dark:bg-[#111923]

                    dark:shadow-[0_15px_35px_rgba(0,0,0,0.15)]
                "
            >

                {/* =========================================
                    TOP ACCENT
                ========================================== */}

                <div

                    aria-hidden="true"

                    className="
                        pointer-events-none
                        absolute

                        inset-x-8
                        top-0
                        h-px

                        bg-gradient-to-r
                        from-transparent
                        via-cyan-400/60
                        to-transparent
                    "

                />


                {/* =========================================
                    BACKGROUND ACCENT
                ========================================== */}

                <div

                    aria-hidden="true"

                    className="
                        pointer-events-none
                        absolute

                        -right-16
                        -top-24

                        h-60
                        w-60

                        rounded-full

                        bg-cyan-400/[0.07]
                        blur-3xl

                        dark:bg-cyan-400/[0.05]
                    "

                />


                {/* =========================================
                    HEADER CONTENT
                ========================================== */}

                <div
                    className="
                        relative

                        flex
                        min-w-0

                        items-start
                        gap-3

                        sm:items-center
                        sm:gap-4
                    "
                >

                    {/* =====================================
                        HEADER ICON
                    ====================================== */}

                    <div
                        className="
                            flex

                            h-11
                            w-11

                            shrink-0
                            items-center
                            justify-center

                            rounded-2xl
                            border

                            border-cyan-200
                            bg-cyan-50
                            text-cyan-700

                            sm:h-12
                            sm:w-12

                            dark:border-cyan-400/20
                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >

                        <BarChart3

                            size={23}

                            strokeWidth={1.8}

                            aria-hidden="true"

                        />

                    </div>


                    {/* =====================================
                        HEADER TITLE
                    ====================================== */}

                    <div className="min-w-0 flex-1">

                        <h2
                            className="
                                text-lg
                                font-bold
                                tracking-tight

                                text-slate-900

                                dark:text-slate-100

                                sm:text-xl
                                lg:text-2xl
                            "
                        >

                            Topshiriqlar{" "}

                            <span
                                className="
                                    text-cyan-700
                                    dark:text-cyan-300
                                "
                            >
                                statistikasi
                            </span>

                        </h2>


                        {/* =================================
                            DESCRIPTION
                        ================================== */}

                        <p
                            className="
                                mt-1.5

                                text-xs
                                leading-relaxed

                                text-slate-500

                                dark:text-slate-400

                                sm:text-sm
                            "
                        >
                            Mentor tasdiqlagan yechimlar
                            va ularning qiyinlik darajasi
                            bo‘yicha natijalar.
                        </p>

                    </div>

                </div>

            </header>

        );

    }
);


// =========================================================
// MAIN PROFILE STATISTICS
// =========================================================

function ProfileStatistics({
    statistics,
}) {


    // =====================================================
    // SAFE STATISTICS DATA
    // =====================================================

    const data =

        statistics &&

        typeof statistics === "object" &&

        !Array.isArray(statistics)

            ? statistics

            : null;


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section

            aria-label="Profil topshiriqlar statistikasi"

            className="
                w-full
                min-w-0

                space-y-4

                sm:space-y-5
            "
        >

            {/* =============================================
                01. STATISTICS HEADER
            ============================================== */}

            <ProfileStatisticsHeader />


            {/* =============================================
                02. STATISTICS OVERVIEW

                - Total
                - Easy
                - Medium
                - Hard
            ============================================== */}

            <ProfileStatisticsOverview

                statistics={
                    data
                }

            />


            {/* =============================================
                03. DIFFICULTY DISTRIBUTION

                - Donut chart
                - Difficulty counts
                - Difficulty percentages
            ============================================== */}

            <ProfileDifficultyChart

                statistics={
                    data
                }

            />

        </section>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(
    ProfileStatistics
);