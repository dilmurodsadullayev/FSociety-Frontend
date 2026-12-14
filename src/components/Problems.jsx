
// src/components/Problems.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";


// =========================================================
// PROBLEM CARD
// =========================================================

import ProblemCard from "./ProblemCard";


// =========================================================
// PAGE COMPONENTS
// =========================================================

import ProblemsHeader
    from "./problems-page/ProblemsHeader";

import ProblemsToolbar
    from "./problems-page/ProblemsToolbar";

import ProblemsResultsHeader
    from "./problems-page/ProblemsResultsHeader";

import ProblemCardSkeleton
    from "./problems-page/ProblemCardSkeleton";

import ProblemsErrorState
    from "./problems-page/ProblemsErrorState";

import ProblemsEmptyState
    from "./problems-page/ProblemsEmptyState";

import ProblemsPagination
    from "./problems-page/ProblemsPagination";


// =========================================================
// CONTROLLER AND CONFIGURATION
// =========================================================

import useProblemsPage
    from "./problems-page/useProblemsPage";

import {
    PROBLEMS_PAGE_SIZE,
} from "./problems-page/problemPageHelpers";


// =========================================================
// SHARED GRID STYLE
//
// Mobile: 1 column
// Tablet: 2 columns
// Desktop: 3 columns
//
// Skeleton and real cards use the same grid.
// =========================================================

const PROBLEMS_GRID_CLASS = `
    grid w-full min-w-0

    grid-cols-1

    items-stretch

    gap-3

    md:grid-cols-2

    xl:grid-cols-3

    xl:gap-4
`;


// =========================================================
// NORMALIZE PROBLEM COUNT
// =========================================================

const normalizeProblemCount = (value) => {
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

    return Number.isSafeInteger(number) &&
        number >= 0

        ? number

        : null;
};


// =========================================================
// PROBLEMS LOADING GRID
// =========================================================

const ProblemsLoadingGrid = memo(() => (
    <div
        aria-busy="true"

        className={PROBLEMS_GRID_CLASS}
    >
        <span
            role="status"

            className="sr-only"
        >
            Muammolar yuklanmoqda...
        </span>

        {Array.from(
            {
                length: PROBLEMS_PAGE_SIZE,
            },

            (_, index) => (
                <ProblemCardSkeleton

                    key={`problem-skeleton-${index}`}
                />
            )
        )}

    </div>
));

ProblemsLoadingGrid.displayName =
    "ProblemsLoadingGrid";


// =========================================================
// PROBLEMS RESULTS GRID
// =========================================================

const ProblemsCardsGrid = memo(({
    problems = [],

    isLoading = false,
}) => {

    const safeProblems = Array.isArray(problems)

        ? problems

        : [];

    return (
        <div
            aria-busy={isLoading}

            className={PROBLEMS_GRID_CLASS}
        >

            {safeProblems.map((
                problem,
                index
            ) => (

                <div
                    key={
                        problem?.id ??
                        `problem-${index}`
                    }

                    className="
                        h-full w-full min-w-0
                    "
                >

                    <ProblemCard
                        problem={problem}
                    />

                </div>
            ))}

        </div>
    );
});

ProblemsCardsGrid.displayName =
    "ProblemsCardsGrid";


// =========================================================
// FSOCIETY — PROBLEMS PAGE
//
// Developer Command Center Design.
//
// Features:
// - Balanced 1280px content width
// - Compact header and toolbar
// - Real registry statistics
// - Search, filters and sorting
// - Contrast-aware results header
// - Responsive problems grid
// - Loading / error / empty states
// - Single bottom pagination
// - Global Winter Background
// - Light / Dark Mode
//
// No direct Redux or API requests.
// =========================================================

const Problems = () => {

    // =====================================================
    // PAGE CONTROLLER
    // =====================================================

    const {

        // DATA

        problemList,
        problemCount,

        languages,
        technologies,

        languagesIsLoading,
        technologiesIsLoading,


        // REQUEST STATE

        loading,
        currentError,


        // SEARCH

        searchTerm,
        setSearchTerm,
        debouncedSearchTerm,


        // FILTERS

        statusFilter,
        urgentFilter,

        languageFilter,
        technologyFilter,

        ordering,
        hasActiveFilters,


        // PAGINATION

        currentPage,
        totalPages,

        resultStart,
        resultEnd,


        // UI STATE

        isCurrentQueryResolved,

        showInitialSkeleton,
        showCards,
        showEmptyState,
        showPaginationArea,


        // ACTIONS

        handleClearSearch,
        handleResetFilters,
        handleRetry,

        handleStatusChange,
        handleUrgentChange,

        handleLanguageChange,
        handleTechnologyChange,

        handleOrderingChange,

        handlePageChange,

    } = useProblemsPage();


    // =====================================================
    // SAFE PROBLEMS LIST
    // =====================================================

    const safeProblemList =
        Array.isArray(problemList)

            ? problemList

            : [];


    // =====================================================
    // SAFE SEARCH VALUES
    // =====================================================

    const normalizedSearch =
        String(searchTerm ?? "").trim();

    const normalizedDebouncedSearch =
        String(debouncedSearchTerm ?? "").trim();

    const searchPending =
        normalizedSearch !==
        normalizedDebouncedSearch;


    // =====================================================
    // SEARCH LOADING STATE
    // =====================================================

    const isSearching = Boolean(

        (loading || searchPending) &&

        (
            normalizedSearch ||

            normalizedDebouncedSearch
        )
    );


    // =====================================================
    // PAGE LOADING STATE
    // =====================================================

    const isPageLoading = Boolean(

        loading ||

        showInitialSkeleton ||

        searchPending
    );


    // =====================================================
    // SAFE RESULT COUNT
    // =====================================================

    const safeProblemCount =
        normalizeProblemCount(
            problemCount
        );

    const visibleCount =
        isCurrentQueryResolved

            ? safeProblemCount ?? 0

            : 0;


    // =====================================================
    // PROBLEM REGISTRY — GLOBAL COUNT
    //
    // The registry displays the last successfully resolved
    // unfiltered count.
    //
    // Filtered results do not overwrite this count.
    // No additional API request is required.
    // =====================================================

    const [
        totalProblemsCount,
        setTotalProblemsCount,
    ] = useState(null);


    const isUnfilteredQuery =

        normalizedSearch === "" &&

        normalizedDebouncedSearch === "" &&

        statusFilter === "all" &&

        urgentFilter === "all" &&

        String(languageFilter ?? "") === "" &&

        String(technologyFilter ?? "") === "";


    const canUseCurrentCount = Boolean(

        isUnfilteredQuery &&

        isCurrentQueryResolved &&

        !isPageLoading &&

        !currentError &&

        safeProblemCount !== null
    );


    // =====================================================
    // CACHE LAST SUCCESSFUL UNFILTERED COUNT
    // =====================================================

    useEffect(() => {

        if (!canUseCurrentCount) {
            return;
        }

        setTotalProblemsCount(
            safeProblemCount
        );

    }, [
        canUseCurrentCount,
        safeProblemCount,
    ]);


    // =====================================================
    // HEADER REGISTRY VALUES
    // =====================================================

    const registryCount =

        canUseCurrentCount

            ? safeProblemCount

            : totalProblemsCount;


    const isRegistryLoading = Boolean(

        registryCount === null &&

        isUnfilteredQuery &&

        isPageLoading &&

        !currentError
    );


    // =====================================================
    // CONTENT VISIBILITY
    // =====================================================

    const hasVisibleData = Boolean(

        showCards &&

        safeProblemList.length > 0
    );


    const shouldRenderSkeleton = Boolean(

        showInitialSkeleton &&

        !hasVisibleData
    );


    const shouldRenderError = Boolean(

        currentError &&

        !loading
    );


    const shouldRenderEmpty = Boolean(

        showEmptyState &&

        !isPageLoading &&

        !hasVisibleData &&

        !currentError
    );


    // =====================================================
    // PAGINATION VISIBILITY
    //
    // A single pagination is rendered below the grid.
    //
    // No pagination for:
    // - Empty results
    // - Failed requests
    // - Unresolved queries
    // - Single-page results
    // =====================================================

    const shouldRenderPagination = Boolean(

        isCurrentQueryResolved &&

        !currentError &&

        safeProblemCount > 0 &&

        showPaginationArea &&

        totalPages > 1
    );


    const paginationDisabled = Boolean(

        isPageLoading ||

        currentError
    );


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            id="problems-hero"

            className="
                relative isolate

                z-10

                min-h-screen

                w-full min-w-0

                overflow-x-clip

                bg-transparent

                px-3 pt-3 pb-8

                font-sans

                text-slate-900

                sm:px-4
                sm:pt-4
                sm:pb-10

                lg:px-6
                lg:pt-5

                2xl:px-8

                dark:bg-transparent

                dark:text-slate-100
            "

            style={{
                background: "transparent",

                backgroundColor: "transparent",

                backgroundImage: "none",
            }}
        >

            {/* ============================================ */}
            {/* SHARED GLOBAL BACKGROUND                     */}
            {/* ============================================ */}
            {/*
                Winter Background is rendered in App.jsx.

                No local background is required.
            */}


            {/* ============================================ */}
            {/* MAIN CONTENT CONTAINER                       */}
            {/* ============================================ */}
            {/*
                Balanced maximum width: 1280px.

                This prevents the header, toolbar and cards
                from stretching too far on large screens.
            */}

            <div
                className="
                    relative z-10

                    mx-auto

                    w-full min-w-0

                    max-w-7xl
                "
            >

                {/* ======================================== */}
                {/* DEVELOPER COMMAND CENTER HEADER          */}
                {/* ======================================== */}

                <ProblemsHeader

                    totalProblemsCount={
                        registryCount
                    }

                    isLoading={
                        isRegistryLoading
                    }
                />


                {/* ======================================== */}
                {/* SEARCH / FILTERS / SORT                  */}
                {/* ======================================== */}

                <ProblemsToolbar

                    searchValue={
                        searchTerm
                    }

                    onSearchChange={
                        setSearchTerm
                    }

                    onSearchClear={
                        handleClearSearch
                    }

                    isSearching={
                        isSearching
                    }


                    /* FILTER VALUES */

                    status={
                        statusFilter
                    }

                    urgent={
                        urgentFilter
                    }

                    language={
                        languageFilter
                    }

                    technology={
                        technologyFilter
                    }

                    ordering={
                        ordering
                    }


                    /* CATALOG DATA */

                    languages={
                        languages
                    }

                    technologies={
                        technologies
                    }

                    languagesIsLoading={
                        languagesIsLoading
                    }

                    technologiesIsLoading={
                        technologiesIsLoading
                    }


                    /* FILTER HANDLERS */

                    onStatusChange={
                        handleStatusChange
                    }

                    onUrgentChange={
                        handleUrgentChange
                    }

                    onLanguageChange={
                        handleLanguageChange
                    }

                    onTechnologyChange={
                        handleTechnologyChange
                    }

                    onOrderingChange={
                        handleOrderingChange
                    }


                    /* RESET FILTERS */

                    hasActiveFilters={
                        hasActiveFilters
                    }

                    onResetFilters={
                        handleResetFilters
                    }
                />


                {/* ======================================== */}
                {/* COMPACT RESULTS HEADER                   */}
                {/* ======================================== */}
                {/*
                    Contrast-aware surface improves
                    readability over the Winter Background.

                    Top pagination has been removed.
                */}

                <div
                    className="
                        mb-3

                        w-full min-w-0

                        rounded-xl

                        border border-slate-200/90

                        bg-white/95

                        px-2.5 py-1.5

                        shadow-sm

                        backdrop-blur-xl

                        sm:px-3

                        xl:mb-4

                        [&>section]:mb-0

                        dark:border-white/[0.09]

                        dark:bg-[#0e1625]/95

                        dark:shadow-[0_4px_16px_rgba(0,0,0,0.12)]
                    "
                >

                    <ProblemsResultsHeader

                        count={
                            visibleCount
                        }

                        start={
                            resultStart
                        }

                        end={
                            resultEnd
                        }

                        isLoading={
                            isPageLoading
                        }

                        isResolved={
                            isCurrentQueryResolved
                        }
                    />

                </div>


                {/* ======================================== */}
                {/* PROBLEM CONTENT                          */}
                {/* ======================================== */}

                <section
                    aria-label="Muammolar ro‘yxati"

                    aria-busy={
                        isPageLoading
                    }

                    className="
                        flex w-full min-w-0

                        flex-col gap-3
                    "
                >

                    {/* ==================================== */}
                    {/* ERROR STATE                          */}
                    {/* ==================================== */}

                    {shouldRenderError && (

                        <ProblemsErrorState

                            message={
                                currentError
                            }

                            onRetry={
                                handleRetry
                            }

                            isRetrying={
                                loading
                            }

                            hasData={
                                hasVisibleData
                            }
                        />

                    )}


                    {/* ==================================== */}
                    {/* INITIAL LOADING                      */}
                    {/* ==================================== */}

                    {shouldRenderSkeleton && (

                        <ProblemsLoadingGrid />

                    )}


                    {/* ==================================== */}
                    {/* PROBLEM CARDS                        */}
                    {/* ==================================== */}

                    {hasVisibleData && (

                        <ProblemsCardsGrid

                            problems={
                                safeProblemList
                            }

                            isLoading={
                                isPageLoading
                            }
                        />

                    )}


                    {/* ==================================== */}
                    {/* EMPTY RESULTS                        */}
                    {/* ==================================== */}

                    {shouldRenderEmpty && (

                        <ProblemsEmptyState

                            hasActiveFilters={
                                hasActiveFilters
                            }

                            onResetFilters={
                                handleResetFilters
                            }
                        />

                    )}

                </section>


                {/* ======================================== */}
                {/* SINGLE BOTTOM PAGINATION                 */}
                {/* ======================================== */}
                {/*
                    Users navigate to the next page after
                    viewing the current problem cards.

                    Only one pagination instance is rendered.
                */}

                {shouldRenderPagination && (

                    <section

                        id="problems-pagination"

                        aria-label="Muammolar sahifalarini boshqarish"

                        className="
                            relative z-20

                            w-full min-w-0
                        "
                    >

                        <ProblemsPagination

                            placement="bottom"

                            currentPage={
                                currentPage
                            }

                            totalPages={
                                totalPages
                            }

                            count={
                                safeProblemCount
                            }

                            onPageChange={
                                handlePageChange
                            }

                            disabled={
                                paginationDisabled
                            }
                        />

                    </section>

                )}

            </div>

        </main>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(Problems);
