// src/components/Main.jsx

import React, { memo } from "react";

import { useSelector } from "react-redux";

// =========================================================
// EXISTING HOME COMPONENTS
// =========================================================

import HomeSidebar from "./HomeSidebar";

import WelcomeCard from "./home/sidebar/WelcomeCard";

import SnowCap from "../features/newYear/components/SnowCap";

import SiteUpdates from "./SiteUpdates";

// =========================================================
// HOME MAIN COMPONENTS
// =========================================================

import HomeHero from "./home/main/HomeHero";

import HomeRewards from "./home/main/HomeRewards";

import HomeCallToAction from "./home/main/HomeCallToAction";

import HomeCommunity from "./home/main/HomeCommunity";

// =========================================================
// HOME DATA CONTROLLER
// =========================================================

import useHomePopularProblems from "./home/main/useHomePopularProblems";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./home/main/homeStyles";

// =========================================================
// FSOCIETY — HOME PAGE
// =========================================================
//
// Architecture:
//
// Main.jsx
// │
// ├── Mobile WelcomeCard (visible below lg)
// │
// ├── HomeSidebar
// │   ├── Desktop WelcomeCard
// │   ├── Promotions
// │   ├── Birthdays
// │   └── Community Tree
// │
// └── Main Content
//     ├── HomeHero
//     │   ├── HomeHeroStat
//     │   └── HomeProblemRadar
//     │
//     ├── SiteUpdates
//     ├── HomeRewards
//     ├── HomeCallToAction
//     └── HomeCommunity
//         └── CommentSection
//
// Popular problems:
//
// useHomePopularProblems
//
// HomeProblemRadar is the main trending problems
// section of the Home page.
//
// The duplicate HomeTrendingProblems section
// has been removed.
//
// Authentication:
//
// Existing Redux auth state.
//
// Theme:
//
// Existing ThemeContext / Tailwind.
//
// Background:
//
// Managed globally by App.jsx.
//
// WinterBackground is NOT rendered here.
// It is rendered only once in App.jsx.
//
// Main page background:
//
// Transparent, so the global background
// remains visible behind the Home page.
//
// =========================================================


// =========================================================
// FSOCIETY — HOME COMPONENT
// =========================================================

const Main = () => {

    // =====================================================
    // AUTHENTICATION
    //
    // Select values individually to avoid creating a
    // new selector result object on every render.
    // =====================================================

    const isLoggedIn = useSelector(
        (state) => Boolean(
            state.auth?.isLoggedIn
        )
    );

    const user = useSelector(
        (state) =>
            state.auth?.user ?? null
    );


    // =====================================================
    // POPULAR PROBLEMS CONTROLLER
    //
    // Handles:
    //
    // - Django API
    // - Redux actions
    // - Popular problems loading
    // - Error and retry
    // - AbortController
    // - Top 3 radar data
    //
    // HomeHero is the main consumer of popular
    // problems on the Home page.
    //
    // No duplicate API requests in Main.jsx.
    //
    // =====================================================

    const {
        popularProblems,

        radarProblems,

        popularCount,

        isLoading,

        error,

        retry,
    } = useHomePopularProblems();


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            id="fsociety-home"

            className={`
                ${homeStyles.page}

                relative
                isolate
                min-h-screen
                min-w-0
                overflow-x-clip

                !bg-transparent
                dark:!bg-transparent
            `}

            style={{
                background: "transparent",

                backgroundColor: "transparent",

                backgroundImage: "none",
            }}
        >

            {/* ============================================
                GLOBAL BACKGROUND

                WinterBackground is managed by App.jsx.

                Default:
                - Original PageGridBackground

                Winter mode:
                - Dark mode: winter-dark.webp
                - Light mode: winter-light.webp

                Winter background settings are managed
                through NewYearContext.

                No duplicate background is rendered here.

                The Main page itself stays transparent
                so the global background is visible.
            ============================================ */}


            {/* ============================================
                HOME LAYOUT

                Desktop:
                Sidebar + main content

                Mobile / Tablet:
                Welcome first, Main Content second,
                remaining Sidebar cards last

                All interactive elements are kept
                above the global background.
            ============================================ */}

            <div
                className="
                    relative
                    z-10

                    mx-auto

                    grid
                    w-full
                    min-w-0
                    max-w-[1540px]

                    items-start
                    gap-3

                    px-3
                    pt-2 pb-5

                    sm:gap-4
                    sm:px-6
                    sm:pt-4 sm:pb-7

                    lg:gap-5
                    lg:py-5

                    lg:grid-cols-[300px_minmax(0,1fr)]

                    xl:grid-cols-[310px_minmax(0,1fr)]
                    xl:px-8
                "
            >

                {/* ========================================
                    MOBILE WELCOME CARD

                    Visible below the lg breakpoint.

                    User greeting is displayed before
                    the main Hero on mobile devices.

                    Desktop greeting remains inside
                    HomeSidebar.
                ======================================== */}

                <div
                    className="
                        relative
                        order-1
                        min-w-0
                        lg:hidden
                    "
                >
                    <SnowCap />

                    <WelcomeCard
                        isLoggedIn={isLoggedIn}

                        user={user}
                    />
                </div>


                {/* ========================================
                    LEFT SIDEBAR

                    Existing component preserved.

                    Desktop:
                    - WelcomeCard
                    - Promotion Spotlight
                    - Birthday Users
                    - Community Tree

                    Mobile:
                    Sidebar cards after Main Content.

                    API logic remains mounted only once.
                ======================================== */}

                <HomeSidebar
                    isLoggedIn={isLoggedIn}

                    user={user}

                    welcomeDesktopOnly

                    className="
                        order-3
                        lg:order-1
                    "
                />


                {/* ========================================
                    MAIN CONTENT WINDOW

                    Shared card styles come from
                    homeStyles.js.

                    Duplicate trending problems section
                    has been removed.

                    The Hero Problem Radar remains the
                    primary trending problems section.
                ======================================== */}

                <div className="relative order-2 min-w-0 lg:order-2">
                    <SnowCap inset={30} />

                <div className={`${homeStyles.mainCard} min-w-0`}>

                    {/* ==================================
                        1. HOME HERO

                        - Hero title
                        - Main navigation buttons
                        - Current user's FCoin
                        - Popular problems count
                        - Problem Radar

                        Problem Radar is the single
                        trending problems section
                        on the Home page.

                        Existing API data, loading,
                        error and retry are preserved.
                    ================================== */}

                    <HomeHero
                        isLoggedIn={isLoggedIn}

                        user={user}

                        popularProblems={
                            popularProblems
                        }

                        radarProblems={
                            radarProblems
                        }

                        popularCount={
                            popularCount
                        }

                        isLoading={
                            isLoading
                        }

                        error={
                            error
                        }

                        onRetry={
                            retry
                        }
                    />


                    {/* ==================================
                        2. SITE UPDATES

                        Existing component preserved.

                        - Updates API
                        - Like / Unlike
                        - Dropdown
                        - Accordion
                        - Loading / Retry

                        Rendered immediately after
                        the Home Hero.
                    ================================== */}

                    <SiteUpdates />


                    {/* ==================================
                        3. REWARD SYSTEM

                        - Help other developers
                        - FCoin reward system
                        - Reputation / badges
                        - Trust indicators
                    ================================== */}

                    <HomeRewards />


                    {/* ==================================
                        4. CALL TO ACTION

                        Guest:
                        /register

                        Authenticated:
                        /problem-create

                        Community:
                        /users
                    ================================== */}

                    <HomeCallToAction
                        isLoggedIn={
                            isLoggedIn
                        }
                    />


                    {/* ==================================
                        5. COMMUNITY

                        Existing CommentSection
                        is rendered inside this module.

                        All comment functionality
                        remains in CommentSection.
                    ================================== */}

                    <HomeCommunity />

                </div>
                </div>

            </div>

        </main>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(Main);