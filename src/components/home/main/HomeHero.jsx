// src/components/home/main/HomeHero.jsx

import React, { memo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    Bug,
    Coins,
    Plus,
    Terminal,
    Zap,
} from "lucide-react";

// =========================================================
// SHARED UTILS
// =========================================================

import formatCompactNumber, {
    formatFullNumber,
} from "../../../utils/formatCompactNumber";

// =========================================================
// HERO COMPONENTS
// =========================================================

import HomeHeroStat from "./HomeHeroStat";

import HomeProblemRadar from "./HomeProblemRadar";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME HERO
// =========================================================
//
// Architecture:
//
// HomeHero
// ├── Local background texture
// ├── Ambient lighting
// ├── Hero content
// │   ├── Community status
// │   ├── Hero title
// │   ├── Description
// │   ├── Action buttons
// │   └── HomeHeroStat
// │
// └── HomeProblemRadar
//     ├── RadarProblemItem
//     └── RadarStates
//
// Features:
//
// - Single trending problems section
// - Responsive automatic grid layout
// - Available-width-based column sizing
// - Compact statistics
// - Current user's FCoin balance
// - Problem Radar integration
// - Loading / Error / Retry
// - Preserve backend ordering
// - Dark / Light mode
// - Global WinterBackground compatibility
// - Reduced motion support
// - Accessibility support
//
// No additional API requests.
// No Redux changes.
// No duplicate trending problems.
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const RADAR_LIMIT = 3;

const EMPTY_PROBLEMS = [];

// =========================================================
// HERO BACKGROUND TEXTURE
// =========================================================

const HERO_GRID_STYLE = {
    backgroundImage: [
        "linear-gradient(to right, rgba(99,102,241,0.055) 1px, transparent 1px)",

        "linear-gradient(to bottom, rgba(99,102,241,0.055) 1px, transparent 1px)",
    ].join(", "),

    backgroundSize: "40px 40px",
};

// =========================================================
// HERO GRID LAYOUT
// =========================================================
//
// Grid automatically switches between:
//
// 1 column:
// - Mobile
// - Tablet
// - Narrow desktop content
//
// 2 columns:
// - Sufficient available content width
//
// The grid depends on actual container width,
// not only the viewport breakpoint.
//
// =========================================================

const HERO_LAYOUT_STYLE = {
    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
};

// =========================================================
// HERO STATISTICS GRID
// =========================================================

const HERO_STATS_STYLE = {
    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 145px), 1fr))",
};

// =========================================================
// HELPERS — SAFE PROBLEMS
// =========================================================

const getSafeProblems = (problems) => {
    if (!Array.isArray(problems)) {
        return EMPTY_PROBLEMS;
    }

    return problems.filter(
        (problem) =>
            problem &&
            typeof problem === "object" &&
            !Array.isArray(problem)
    );
};

// =========================================================
// HELPERS — SAFE COUNT
// =========================================================

const getSafeCount = (
    value,
    fallback = 0
) => {
    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean" ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return fallback;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 0
    ) {
        return fallback;
    }

    return number;
};

// =========================================================
// HELPERS — SAFE COINS
// =========================================================

const getSafeCoins = (value) => {
    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean" ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return 0;
    }

    const number = Number(value);

    return (
        Number.isFinite(number) &&
        number >= 0
    )
        ? number
        : 0;
};

// =========================================================
// HOME HERO
// =========================================================

function HomeHero({
    isLoggedIn = false,

    user = null,

    popularProblems = EMPTY_PROBLEMS,

    radarProblems,

    popularCount,

    isLoading = false,

    error = null,

    onRetry,
}) {
    // =====================================================
    // SAFE POPULAR PROBLEMS
    // =====================================================

    const safeProblems = getSafeProblems(
        popularProblems
    );

    // =====================================================
    // SAFE RADAR PROBLEMS
    // =====================================================
    //
    // Prefer the radarProblems provided by
    // useHomePopularProblems.
    //
    // Preserve backend ordering.
    //
    // =====================================================

    const safeRadarProblems =
        Array.isArray(radarProblems)
            ? getSafeProblems(
                radarProblems
            ).slice(
                0,
                RADAR_LIMIT
            )
            : safeProblems.slice(
                0,
                RADAR_LIMIT
            );

    // =====================================================
    // POPULAR PROBLEMS COUNT
    // =====================================================

    const displayedProblemCount =
        getSafeCount(
            popularCount,

            safeProblems.length ||
            safeRadarProblems.length
        );

    // =====================================================
    // USER FCOIN
    // =====================================================

    const displayCoins = getSafeCoins(
        user?.coins
    );

    // =====================================================
    // LOADING STATE
    // =====================================================

    const hasProblemData =
        safeProblems.length > 0 ||
        safeRadarProblems.length > 0;

    const showInitialLoading =
        Boolean(isLoading) &&
        !hasProblemData;

    // =====================================================
    // TRENDING STAT VALUE
    // =====================================================

    const trendingValue =
        showInitialLoading
            ? "Yuklanmoqda..."
            : error && !hasProblemData
                ? "Yuklanmadi"
                : `${formatCompactNumber(
                    displayedProblemCount
                )} ta muammo`;

    // =====================================================
    // FCOIN STAT VALUE
    // =====================================================

    const coinsValue = isLoggedIn
        ? `${formatCompactNumber(
            displayCoins
        )} FCoin`
        : "Login kerak";

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-labelledby="home-hero-title"

            className={`
                relative

                w-full
                min-w-0

                overflow-hidden

                border-b

                px-3.5
                py-7

                sm:px-6
                sm:py-9

                lg:px-7
                lg:py-10

                xl:px-8

                ${homeStyles.divider}
            `}
        >
            {/* =============================================
                LOCAL HERO GRID TEXTURE

                Decorative background only.

                Global WinterBackground remains
                controlled by App.jsx.
            ============================================= */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute
                    inset-0

                    opacity-60

                    dark:opacity-25
                "

                style={HERO_GRID_STYLE}
            />

            {/* =============================================
                LEFT AMBIENT LIGHT
            ============================================= */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute

                    -left-20
                    -top-24

                    h-80
                    w-80

                    rounded-full

                    bg-cyan-300/15

                    blur-[110px]

                    dark:bg-cyan-500/[0.08]
                "
            />

            {/* =============================================
                RIGHT AMBIENT LIGHT
            ============================================= */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute

                    -right-20
                    top-0

                    h-96
                    w-96

                    rounded-full

                    bg-indigo-300/20

                    blur-[120px]

                    dark:bg-indigo-500/[0.10]
                "
            />

            {/* =============================================
                HERO RESPONSIVE LAYOUT
            ============================================= */}

            <div
                className="
                    relative
                    z-10

                    grid

                    w-full
                    min-w-0

                    items-center

                    gap-6

                    sm:gap-8
                "

                style={HERO_LAYOUT_STYLE}
            >
                {/* =========================================
                    LEFT COLUMN — HERO CONTENT
                ========================================= */}

                <div
                    className="
                        w-full
                        min-w-0
                    "
                >
                    {/* =====================================
                        COMMUNITY STATUS BADGES
                    ===================================== */}

                    <div
                        className="
                            flex
                            min-w-0
                            flex-wrap

                            items-center

                            gap-2
                        "
                    >
                        {/* FSOCIETY TERMINAL BADGE */}

                        <span
                            className="
                                inline-flex

                                min-w-0
                                max-w-full

                                items-center
                                gap-2

                                rounded-full

                                border
                                border-cyan-200

                                bg-cyan-50/90

                                px-3
                                py-1.5

                                font-mono

                                text-[9px]
                                font-black

                                uppercase
                                tracking-[0.12em]

                                text-cyan-800

                                dark:border-cyan-400/20
                                dark:bg-cyan-400/[0.065]
                                dark:text-cyan-300
                            "
                        >
                            <Terminal
                                size={13}

                                strokeWidth={2}

                                aria-hidden="true"

                                className="shrink-0"
                            />

                            <span
                                className="
                                    min-w-0

                                    break-all
                                "
                            >
                                fsociety://build_together
                            </span>
                        </span>

                        {/* COMMUNITY LIVE BADGE */}

                        <span
                            className="
                                inline-flex

                                max-w-full

                                items-center
                                gap-2

                                rounded-full

                                border
                                border-emerald-200

                                bg-emerald-50/90

                                px-3
                                py-1.5

                                font-mono

                                text-[9px]
                                font-bold

                                uppercase
                                tracking-[0.12em]

                                text-emerald-700

                                dark:border-emerald-400/15
                                dark:bg-emerald-400/[0.06]
                                dark:text-emerald-300
                            "
                        >
                            <span
                                aria-hidden="true"

                                className="
                                    h-1.5
                                    w-1.5

                                    shrink-0

                                    rounded-full

                                    bg-emerald-500
                                "
                            />

                            community live
                        </span>
                    </div>

                    {/* =====================================
                        HERO TITLE
                    ===================================== */}

                    <h1
                        id="home-hero-title"

                        className="
                            mt-5
                            sm:mt-6

                            max-w-4xl
                            min-w-0

                            break-words

                            text-[clamp(2rem,4vw,3.5rem)]

                            font-black

                            leading-[1.07]

                            tracking-[-0.055em]

                            text-slate-950

                            dark:text-white
                        "
                    >
                        Muammoni{" "}

                        <span
                            className="
                                bg-gradient-to-r

                                from-cyan-600
                                via-indigo-600
                                to-fuchsia-600

                                bg-clip-text

                                text-transparent

                                dark:from-cyan-300
                                dark:via-indigo-300
                                dark:to-fuchsia-300
                            "
                        >
                            yechimga
                        </span>

                        <span className="block">
                            aylantiring.
                        </span>
                    </h1>

                    {/* =====================================
                        HERO DESCRIPTION
                    ===================================== */}

                    <p
                        className="
                            mt-4
                            sm:mt-5

                            max-w-2xl
                            min-w-0

                            text-sm

                            leading-7

                            text-slate-600

                            sm:text-[15px]

                            dark:text-slate-400
                        "
                    >
                        Xatoni yolg‘iz yechmang. Savolingizni
                        joylang, developerlar bilan fikr almashing,
                        foydali yechim yozing va har bir hissangiz
                        bilan F.Society ichida kuchliroq profil yarating.
                    </p>

                    {/* =====================================
                        HERO ACTION BUTTONS
                    ===================================== */}

                    <div
                        className="
                            mt-6

                            flex
                            min-w-0

                            flex-col

                            gap-2.5

                            sm:flex-row
                            sm:flex-wrap
                        "
                    >
                        {/* ===============================
                            CREATE PROBLEM BUTTON
                        =============================== */}

                        <Link
                            to="/problem-create"

                            className="
                                group/create

                                inline-flex

                                min-h-12
                                min-w-0

                                items-center
                                justify-center

                                gap-2

                                rounded-2xl

                                border
                                border-cyan-300/20

                                bg-gradient-to-r

                                from-cyan-500
                                to-indigo-600

                                px-4
                                py-3

                                text-center
                                text-sm

                                font-black
                                text-white

                                shadow-[0_12px_35px_rgba(34,211,238,0.15)]

                                transition-all
                                duration-200

                                hover:-translate-y-0.5
                                hover:shadow-[0_16px_45px_rgba(99,102,241,0.22)]

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-indigo-500
                                focus-visible:ring-offset-2

                                dark:focus-visible:ring-offset-[#070b12]

                                motion-reduce:transform-none
                                motion-reduce:transition-none
                            "
                        >
                            <Plus
                                size={17}

                                strokeWidth={2.4}

                                aria-hidden="true"

                                className="shrink-0"
                            />

                            <span>
                                Savol berish
                            </span>

                            <ArrowRight
                                size={15}

                                strokeWidth={2.2}

                                aria-hidden="true"

                                className="
                                    shrink-0

                                    transition-transform
                                    duration-200

                                    group-hover/create:translate-x-0.5

                                    motion-reduce:transform-none
                                "
                            />
                        </Link>

                        {/* ===============================
                            ALL PROBLEMS BUTTON
                        =============================== */}

                        <Link
                            to="/problems"

                            className={`
                                group/problems

                                inline-flex

                                min-h-12
                                min-w-0

                                items-center
                                justify-center

                                gap-2

                                rounded-2xl

                                border

                                px-4
                                py-3

                                text-center
                                text-sm

                                font-black

                                transition-all
                                duration-200

                                hover:-translate-y-0.5

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-indigo-500
                                focus-visible:ring-offset-2

                                dark:focus-visible:ring-offset-[#070b12]

                                motion-reduce:transform-none
                                motion-reduce:transition-none

                                ${homeStyles.secondaryButton}
                            `}
                        >
                            <Bug
                                size={17}

                                strokeWidth={2.2}

                                aria-hidden="true"

                                className="shrink-0"
                            />

                            <span>
                                Muammolarni ko‘rish
                            </span>
                        </Link>
                    </div>

                    {/* =====================================
                        HERO STATISTICS

                        Automatic grid sizing.

                        Each statistic remains readable
                        even when the Hero column becomes
                        narrower.
                    ===================================== */}

                    <div
                        className="
                            mt-6
                            sm:mt-7

                            grid

                            w-full
                            min-w-0

                            gap-2.5
                        "

                        style={HERO_STATS_STYLE}
                    >
                        {/* ===============================
                            TRENDING PROBLEMS
                        =============================== */}

                        <HomeHeroStat
                            Icon={Bug}

                            label="Trending"

                            value={trendingValue}

                            title={
                                showInitialLoading
                                    ? "Trenddagi muammolar yuklanmoqda"
                                    : error && !hasProblemData
                                        ? "Trenddagi muammolar yuklanmadi"
                                        : `${formatFullNumber(
                                            displayedProblemCount
                                        )} ta trenddagi muammo`
                            }

                            loading={showInitialLoading}

                            accentClass="
                                text-cyan-700

                                dark:text-cyan-300
                            "
                        />

                        {/* ===============================
                            CURRENT USER FCOIN BALANCE
                        =============================== */}

                        <HomeHeroStat
                            Icon={Coins}

                            label="Sizning FCoin"

                            value={coinsValue}

                            title={
                                isLoggedIn
                                    ? `To‘liq balans: ${formatFullNumber(
                                        displayCoins
                                    )} FCoin`
                                    : "Balansni ko‘rish uchun tizimga kiring"
                            }

                            accentClass="
                                text-amber-600

                                dark:text-amber-300
                            "
                        />

                        {/* ===============================
                            PLATFORM STATUS
                        =============================== */}

                        <HomeHeroStat
                            Icon={Zap}

                            label="Platforma"

                            value="Real-time"

                            title="Real-time platforma funksiyalari"

                            accentClass="
                                text-indigo-600

                                dark:text-indigo-300
                            "
                        />
                    </div>
                </div>

                {/* =========================================
                    RIGHT COLUMN — PROBLEM RADAR

                    The only trending problems section
                    on the Home page.

                    Features:

                    - Problem title
                    - Author username
                    - Problem status
                    - Urgent problem indicator
                    - Offered FCoin reward
                    - Stars
                    - Responses
                    - Views
                    - Skeleton
                    - Error / Retry

                    The Radar can grow naturally
                    without a fixed height.
                ========================================= */}

                <div
                    className="
                        relative

                        w-full
                        min-w-0

                        self-center
                    "
                >
                    <HomeProblemRadar
                        problems={safeRadarProblems}

                        isLoading={isLoading}

                        error={error}

                        onRetry={onRetry}
                    />
                </div>
            </div>
        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(HomeHero);