// src/components/home/main/HomeProblemRadar.jsx

import React, {
    memo,
    useMemo,
} from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    Code2,
} from "lucide-react";

// =========================================================
// RADAR COMPONENTS
// =========================================================

import RadarProblemItem
    from "./radar/RadarProblemItem";

import {
    RadarSkeleton,
    RadarError,
    RadarEmpty,
} from "./radar/RadarStates";

// =========================================================
// SHARED HOME STYLES
// =========================================================

import homeStyles from "./homeStyles";

// =========================================================
// FSOCIETY — HOME PROBLEM RADAR
// =========================================================
//
// Location:
// src/components/home/main/HomeProblemRadar.jsx
//
// Architecture:
//
// HomeProblemRadar
// ├── Radar Header
// ├── Radar Body
// │   ├── RadarProblemItem
// │   ├── RadarSkeleton
// │   ├── RadarError
// │   └── RadarEmpty
// └── Radar Footer
//
// Features:
//
// - Top 3 trending problems
// - Backend ordering preserved
// - Independent problem cards
// - Compact problem title
// - Author username
// - Problem status
// - Urgent problem indicator
// - Offered FCoin reward
// - Stars / Responses / Views
// - Independent loading skeleton
// - Error and retry
// - Empty state
// - Preserve existing cards during refresh
// - Dark / Light mode
// - Responsive layout
// - Accessibility support
// - Reduced motion support
//
// Responsibilities:
//
// This component manages presentation only.
//
// API requests and Redux integration remain inside
// useHomePopularProblems.
//
// No duplicate API requests.
// No local sorting.
// No duplicated problem card logic.
//
// =========================================================

// =========================================================
// CONFIGURATION
// =========================================================

const RADAR_LIMIT = 3;

const EMPTY_PROBLEMS = [];

// =========================================================
// HELPERS — SAFE PROBLEM DATA
// =========================================================
//
// Rules:
//
// - Accept valid problem objects only.
// - Preserve backend ordering.
// - Remove duplicate problem IDs.
// - Display a maximum of 3 problems.
// - Preserve all backend fields.
//
// =========================================================

const getSafeProblems = (problems) => {
    if (!Array.isArray(problems)) {
        return EMPTY_PROBLEMS;
    }

    const seenIds = new Set();

    const results = [];

    for (const problem of problems) {
        // ===============================================
        // INVALID PROBLEM
        // ===============================================

        if (
            !problem ||
            typeof problem !== "object" ||
            Array.isArray(problem)
        ) {
            continue;
        }

        // ===============================================
        // DUPLICATE ID PROTECTION
        // ===============================================

        const id = problem.id;

        const hasValidId =
            (
                typeof id === "number" ||
                typeof id === "string"
            ) &&
            String(id).trim() !== "";

        if (hasValidId) {
            const normalizedId = String(
                id
            ).trim();

            if (
                seenIds.has(
                    normalizedId
                )
            ) {
                continue;
            }

            seenIds.add(
                normalizedId
            );
        }

        // ===============================================
        // PRESERVE ORIGINAL PROBLEM OBJECT
        // ===============================================

        results.push(problem);

        // ===============================================
        // RADAR LIMIT
        // ===============================================

        if (
            results.length >= RADAR_LIMIT
        ) {
            break;
        }
    }

    return results.length
        ? results
        : EMPTY_PROBLEMS;
};

// =========================================================
// RADAR HEADER
// =========================================================

const RadarHeader = memo(
    function RadarHeader() {
        return (
            <div
                className={`
                    flex
                    min-w-0

                    items-center
                    justify-between

                    gap-3

                    border-b

                    px-2
                    pb-3

                    ${homeStyles.divider}
                `}
            >
                {/* =====================================
                    HEADER INFORMATION
                ===================================== */}

                <div
                    className="
                        flex
                        min-w-0

                        items-center
                        gap-3
                    "
                >
                    {/* =================================
                        RADAR ICON
                    ================================= */}

                    <div
                        className="
                            grid
                            h-9
                            w-9

                            shrink-0

                            place-items-center

                            rounded-xl

                            border
                            border-cyan-400/20

                            bg-cyan-400/[0.06]

                            text-cyan-700

                            dark:text-cyan-300
                        "
                    >
                        <Code2
                            size={17}

                            strokeWidth={2}

                            aria-hidden="true"
                        />
                    </div>

                    {/* =================================
                        RADAR TITLE
                    ================================= */}

                    <div className="min-w-0">
                        <p
                            className={`
                                truncate

                                font-mono
                                text-[9px]
                                font-black

                                uppercase
                                tracking-[0.12em]

                                ${homeStyles.eyebrow}
                            `}
                        >
                            Problem radar
                        </p>

                        <h3
                            className="
                                mt-0.5

                                truncate

                                text-sm
                                font-black

                                text-slate-800

                                dark:text-slate-100
                            "
                        >
                            Hozir trendda
                        </h3>
                    </div>
                </div>

                {/* =====================================
                    TOP 3 INDICATOR
                ===================================== */}

                <span
                    title="Eng mashhur uchta muammo"

                    className="
                        inline-flex

                        shrink-0

                        items-center
                        gap-1.5

                        rounded-full

                        border
                        border-emerald-400/20

                        bg-emerald-400/[0.06]

                        px-2.5
                        py-1

                        font-mono
                        text-[9px]
                        font-bold

                        uppercase

                        text-emerald-700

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

                    Top {RADAR_LIMIT}
                </span>
            </div>
        );
    }
);

// =========================================================
// RADAR FOOTER
// =========================================================

const RadarFooter = memo(
    function RadarFooter() {
        return (
            <div
                className={`
                    mt-3

                    flex
                    min-w-0

                    items-center
                    justify-between

                    gap-3

                    border-t

                    px-2
                    pt-3

                    ${homeStyles.divider}
                `}
            >
                {/* =====================================
                    COMMUNITY SIGNAL
                ===================================== */}

                <span
                    className="
                        hidden

                        min-w-0

                        truncate

                        font-mono
                        text-[9px]

                        uppercase
                        tracking-[0.08em]

                        text-slate-500

                        sm:block

                        dark:text-slate-400
                    "
                >
                    signal://community_activity
                </span>

                {/* =====================================
                    ALL PROBLEMS LINK
                ===================================== */}

                <Link
                    to="/problems"

                    aria-label="Barcha muammolarni ko‘rish"

                    className="
                        group/radar-link

                        ml-auto

                        inline-flex
                        min-h-8

                        shrink-0

                        items-center
                        gap-1.5

                        rounded-md

                        text-xs
                        font-bold

                        text-cyan-700

                        transition-colors
                        duration-150

                        hover:text-indigo-700

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-indigo-500

                        dark:text-cyan-300

                        dark:hover:text-cyan-200

                        motion-reduce:transition-none
                    "
                >
                    Barchasi

                    <ArrowRight
                        size={14}

                        strokeWidth={2}

                        aria-hidden="true"

                        className="
                            shrink-0

                            transition-transform
                            duration-150

                            group-hover/radar-link:translate-x-0.5

                            motion-reduce:transform-none
                        "
                    />
                </Link>
            </div>
        );
    }
);

// =========================================================
// MAIN — HOME PROBLEM RADAR
// =========================================================

function HomeProblemRadar({
    problems = EMPTY_PROBLEMS,

    isLoading = false,

    error = null,

    onRetry,
}) {
    // =====================================================
    // SAFE PROBLEM DATA
    // =====================================================
    //
    // Normalize the list only when the incoming
    // problem array changes.
    //
    // =====================================================

    const safeProblems = useMemo(
        () =>
            getSafeProblems(
                problems
            ),

        [problems]
    );

    // =====================================================
    // SAFE DISPLAY FLAGS
    // =====================================================

    const hasProblems =
        safeProblems.length > 0;

    const loading =
        Boolean(isLoading);

    const hasError =
        Boolean(error);

    // =====================================================
    // INITIAL LOADING STATE
    // =====================================================
    //
    // Show skeleton only when no existing
    // problem data is available.
    //
    // =====================================================

    const showSkeleton =
        loading &&
        !hasProblems;

    // =====================================================
    // REFRESH STATE
    // =====================================================
    //
    // Preserve existing radar cards when
    // refreshing problem data.
    //
    // =====================================================

    const isRefreshing =
        loading &&
        hasProblems;

    // =====================================================
    // ERROR STATE
    // =====================================================
    //
    // Existing cards remain visible even when
    // a background refresh fails.
    //
    // =====================================================

    const showError =
        hasError &&
        !loading;

    // =====================================================
    // EMPTY STATE
    // =====================================================

    const showEmpty =
        !hasProblems &&
        !loading &&
        !hasError;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Trenddagi muammolar"

            aria-busy={loading}

            data-testid="home-problem-radar"

            className="
                relative

                w-full
                min-w-0
            "
        >
            {/* =========================================
                BACKGROUND GLOW
            ========================================= */}

            <div
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute
                    -inset-10

                    hidden

                    rounded-full

                    bg-cyan-500/[0.035]

                    blur-3xl

                    sm:block
                "
            />

            {/* =========================================
                RADAR PANEL
            ========================================= */}

            <div
                className="
                    relative

                    w-full
                    min-w-0

                    overflow-hidden

                    rounded-[26px]

                    border
                    border-[#dce5f1]

                    bg-white/95

                    p-3

                    shadow-[0_15px_45px_rgba(30,41,59,0.08)]

                    backdrop-blur-sm

                    dark:border-white/[0.09]

                    dark:bg-[#0b1018]/95

                    dark:shadow-[0_30px_90px_rgba(0,0,0,0.30)]
                "
            >
                {/* =====================================
                    RADAR HEADER
                ===================================== */}

                <RadarHeader />

                {/* =====================================
                    BACKGROUND REFRESH STATUS
                ===================================== */}
                {/*
                    Announce background refresh
                    without changing the visible
                    layout or hiding current cards.
                */}

                {isRefreshing && (
                    <span
                        role="status"

                        className="sr-only"
                    >
                        Trenddagi muammolar
                        yangilanmoqda.
                    </span>
                )}

                {/* =====================================
                    RADAR BODY
                ===================================== */}

                <div
                    className="
                        mt-3

                        min-w-0
                    "
                >
                    {/* =================================
                        ERROR STATE
                    ================================= */}

                    {showError && (
                        <RadarError
                            message={error}

                            onRetry={onRetry}

                            hasData={hasProblems}

                            isRetrying={loading}
                        />
                    )}

                    {/* =================================
                        INITIAL LOADING SKELETON
                    ================================= */}

                    {showSkeleton && (
                        <RadarSkeleton
                            rows={RADAR_LIMIT}
                        />
                    )}

                    {/* =================================
                        TRENDING PROBLEM LIST
                    ================================= */}
                    {/*
                        Each card handles:

                        - Problem title
                        - Author username
                        - Problem status
                        - Urgent indicator
                        - Offered FCoin reward
                        - Stars
                        - Responses
                        - Views
                        - Detail navigation
                    */}

                    {hasProblems && (
                        <div
                            className="
                                min-w-0

                                space-y-2.5
                            "
                        >
                            {safeProblems.map(
                                (
                                    problem,

                                    index
                                ) => (
                                    <RadarProblemItem
                                        key={
                                            problem.id ??
                                            `radar-${index}`
                                        }

                                        problem={
                                            problem
                                        }

                                        index={
                                            index
                                        }
                                    />
                                )
                            )}
                        </div>
                    )}

                    {/* =================================
                        EMPTY STATE
                    ================================= */}

                    {showEmpty && (
                        <RadarEmpty />
                    )}

                </div>

                {/* =====================================
                    RADAR FOOTER
                ===================================== */}

                <RadarFooter />

            </div>
        </section>
    );
}

// =========================================================
// EXPORT
// =========================================================

export default memo(
    HomeProblemRadar
);