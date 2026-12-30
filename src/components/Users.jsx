// src/components/Users.jsx

import React, { memo } from "react";


// =========================================================
// USERS PAGE COMPONENTS
// =========================================================

import UsersHeader
    from "./users/UsersHeader";

import UsersToolbar
    from "./users/UsersToolbar";

import UsersPagination
    from "./users/UsersPagination";

import {

    UsersEmptyState,

    UsersErrorState,

} from "./users/UsersStates";

import UserCard
    from "./users/users-card/UserCard";

import UserCardSkeleton
    from "./users/users-card/UserCardSkeleton";


// =========================================================
// USERS DIRECTORY CONTROLLER
// =========================================================

import useUsersDirectory
    from "./users/useUsersDirectory";

import {

    USERS_PER_PAGE,

} from "./users/usersHelpers";


// =========================================================
// USER ORDERING
// =========================================================

import {

    USER_ORDERING,

    normalizeUserOrdering,

} from "../services/user";


// =========================================================
// SHARED USERS GRID
// =========================================================
//
// Mobile:  1 column
// Tablet:  2 columns
// Laptop:  3 columns
// Desktop: 4 columns
//
// Both loading skeletons and real cards use
// the same grid layout.
//
// =========================================================

const USERS_GRID_CLASS = `

    grid min-w-0

    grid-cols-1

    items-stretch

    gap-3

    sm:grid-cols-2

    lg:grid-cols-3

    xl:grid-cols-4

    xl:gap-4

`;


// =========================================================
// LEADERBOARD ORDERING MODES
// =========================================================
//
// Top positions are highlighted only for
// descending leaderboard modes.
//
// Newest users and ascending ordering modes
// are not competitive leaderboards.
//
// =========================================================

const LEADERBOARD_ORDERINGS = new Set([

    USER_ORDERING.RATING_DESC,

    USER_ORDERING.COIN_DESC,

    USER_ORDERING.ASSIGNMENTS_DESC,

]);


// =========================================================
// GET ACTIVE RANKING MODE
// =========================================================

const getRankingMode = (

    filter,

    hasSearch

) => {

    // =====================================================
    // SEARCH RESULT PROTECTION
    // =====================================================
    //
    // Filtered search results are not global
    // community leaderboard positions.
    //
    // =====================================================

    if (hasSearch) {

        return null;

    }

    // =====================================================
    // NORMALIZE ACTIVE ORDERING
    // =====================================================

    const ordering = normalizeUserOrdering(

        filter

    );

    // =====================================================
    // CHECK LEADERBOARD MODE
    // =====================================================

    if (

        !LEADERBOARD_ORDERINGS.has(

            ordering

        )

    ) {

        return null;

    }

    return ordering;

};


// =========================================================
// LOADING GRID
// =========================================================

const UsersLoadingGrid = memo(

    () => (

        <div className={USERS_GRID_CLASS}>

            {Array.from(

                {

                    length: USERS_PER_PAGE,

                },

                (_, index) => (

                    <UserCardSkeleton

                        key={`user-skeleton-${index}`}

                    />

                )

            )}

        </div>

    )

);

UsersLoadingGrid.displayName =

    "UsersLoadingGrid";


// =========================================================
// USERS RESULTS GRID
// =========================================================

const UsersResultsGrid = memo(({

    users,

    currentPage,

    highlightRank = false,

    rankingMode = null,

}) => {

    // =====================================================
    // GLOBAL PAGE OFFSET
    // =====================================================
    //
    // Page 1: #01 — #08
    //
    // Page 2: #09 — #16
    //
    // Page 3: #17 — #24
    //
    // =====================================================

    const safePage =

        Number.isSafeInteger(currentPage) &&

        currentPage > 0

            ? currentPage

            : 1;

    const pageOffset =

        (safePage - 1) *

        USERS_PER_PAGE;

    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className={USERS_GRID_CLASS}>

            {users.map(

                (profileUser, index) => (

                    <UserCard

                        key={

                            profileUser?.id ??

                            profileUser?.username ??

                            `user-${pageOffset + index}`

                        }

                        user={profileUser}

                        index={

                            pageOffset + index

                        }

                        highlightRank={

                            highlightRank

                        }

                        rankingMode={

                            rankingMode

                        }

                    />

                )

            )}

        </div>

    );

});

UsersResultsGrid.displayName =

    "UsersResultsGrid";


// =========================================================
// FSOCIETY — USERS DIRECTORY
// =========================================================
//
// Features:
//
// - Django REST API
// - Redux synchronization
// - Server-side pagination
// - Eight users per page
// - Debounced search
// - Rating leaderboard
// - FCoin leaderboard
// - Assignment leaderboard
// - Newest users
// - Compact user cards
// - Global position numbers
// - Top three rank highlighting
// - Public avatar frames
// - Rating and FCoin
// - Problems and projects count
// - Completed assignments
// - Assignment difficulty statistics
// - Compact skills
// - Matching loading skeletons
// - Error / Retry
// - Empty state
// - Responsive pagination
//
// Background:
//
// - Global Winter Background only
// - No duplicate local background
// - Transparent page surface
// - Light / Dark Mode
//
// =========================================================

const Users = () => {

    // =====================================================
    // DIRECTORY CONTROLLER
    // =====================================================

    const {

        // =============================================
        // QUERY
        // =============================================

        searchTerm,

        hasSearch,

        filter,

        currentPage,

        totalPages,

        // =============================================
        // DATA
        // =============================================

        users,

        totalUsersCount,

        communityCount,

        // =============================================
        // PAGINATION
        // =============================================

        canGoPrevious,

        canGoNext,

        // =============================================
        // VIEW STATE
        // =============================================

        isLoading,

        error,

        // =============================================
        // ACTIONS
        // =============================================

        handleSearchChange,

        handleFilterChange,

        clearSearch,

        goToPage,

        previousPage,

        nextPage,

        retry,

    } = useUsersDirectory();


    // =====================================================
    // SAFE USERS DATA
    // =====================================================

    const safeUsers = Array.isArray(users)

        ? users

        : [];


    // =====================================================
    // VIEW STATES
    // =====================================================

    const hasUsers =

        safeUsers.length > 0;

    const showLoading =

        Boolean(isLoading);

    const showError =

        !showLoading &&

        Boolean(error);

    const showEmpty =

        !showLoading &&

        !showError &&

        !hasUsers;

    const showUsers =

        !showLoading &&

        !showError &&

        hasUsers;


    // =====================================================
    // ACTIVE LEADERBOARD MODE
    // =====================================================
    //
    // Supported ranking modes:
    //
    // - rating_desc
    // - coin_desc
    // - assignments_desc
    //
    // Search results and newest users do not use
    // global leaderboard highlighting.
    //
    // =====================================================

    const rankingMode = getRankingMode(

        filter,

        hasSearch

    );


    // =====================================================
    // TOP THREE RANK HIGHLIGHTING
    // =====================================================
    //
    // UserCard controls the visual appearance
    // of first, second and third positions.
    //
    // =====================================================

    const highlightRank =

        rankingMode !== null;


    // =====================================================
    // PAGINATION VISIBILITY
    // =====================================================
    //
    // Keep pagination visible during page loading.
    //
    // Navigation is disabled until the request finishes.
    //
    // =====================================================

    const showPagination =

        !showError &&

        Number(totalPages) > 1 &&

        (

            showUsers ||

            showLoading

        );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <main

            id="users-directory"

            className="

                relative isolate z-10

                min-h-screen

                w-full min-w-0

                overflow-x-clip

                bg-transparent

                px-3 py-4

                text-slate-900

                sm:px-4 sm:py-5

                lg:px-6 lg:py-6

                2xl:px-8

                dark:bg-transparent

                dark:text-white

            "

            style={{

                background: "transparent",

                backgroundColor: "transparent",

                backgroundImage: "none",

            }}

        >

            {/* ============================================ */}
            {/* GLOBAL WINTER BACKGROUND                    */}
            {/* ============================================ */}

            {/*

                Winter Background is rendered globally.

                Do not create another WinterBackground
                or PageGridBackground on this page.

                The page remains transparent.

            */}


            {/* ============================================ */}
            {/* PAGE CONTAINER                              */}
            {/* ============================================ */}

            <div

                className="

                    relative z-10

                    mx-auto

                    w-full min-w-0

                    max-w-[1600px]

                "

            >

                {/* ======================================== */}
                {/* COMMUNITY HEADER                        */}
                {/* ======================================== */}

                <UsersHeader

                    totalUsersCount={

                        communityCount ?? 0

                    }

                    isLoading={

                        communityCount === null

                    }

                />


                {/* ======================================== */}
                {/* SEARCH AND SORTING                      */}
                {/* ======================================== */}

                <UsersToolbar

                    searchTerm={

                        searchTerm

                    }

                    filter={

                        filter

                    }

                    currentPage={

                        currentPage

                    }

                    totalPages={

                        totalPages

                    }

                    visibleCount={

                        safeUsers.length

                    }

                    totalUsersCount={

                        totalUsersCount

                    }

                    isLoading={

                        showLoading

                    }

                    onSearchChange={

                        handleSearchChange

                    }

                    onFilterChange={

                        handleFilterChange

                    }

                />


                {/* ======================================== */}
                {/* USERS DIRECTORY                         */}
                {/* ======================================== */}

                <section

                    aria-label="Hamjamiyat foydalanuvchilari"

                    aria-busy={

                        showLoading

                    }

                    className="

                        relative z-10

                        min-w-0

                    "

                >

                    {/* ==================================== */}
                    {/* LOADING STATE                       */}
                    {/* ==================================== */}

                    {showLoading && (

                        <UsersLoadingGrid />

                    )}


                    {/* ==================================== */}
                    {/* ERROR STATE                         */}
                    {/* ==================================== */}

                    {showError && (

                        <UsersErrorState

                            error={

                                error

                            }

                            onRetry={

                                retry

                            }

                        />

                    )}


                    {/* ==================================== */}
                    {/* EMPTY STATE                         */}
                    {/* ==================================== */}

                    {showEmpty && (

                        <UsersEmptyState

                            hasSearch={

                                hasSearch

                            }

                            onClear={

                                clearSearch

                            }

                        />

                    )}


                    {/* ==================================== */}
                    {/* REAL USER CARDS                     */}
                    {/* ==================================== */}

                    {showUsers && (

                        <UsersResultsGrid

                            users={

                                safeUsers

                            }

                            currentPage={

                                currentPage

                            }

                            highlightRank={

                                highlightRank

                            }

                            rankingMode={

                                rankingMode

                            }

                        />

                    )}

                </section>


                {/* ======================================== */}
                {/* PAGINATION                              */}
                {/* ======================================== */}

                {showPagination && (

                    <UsersPagination

                        currentPage={

                            currentPage

                        }

                        totalPages={

                            totalPages

                        }

                        hasPrevious={

                            canGoPrevious

                        }

                        hasNext={

                            canGoNext

                        }

                        isLoading={

                            showLoading

                        }

                        onPageChange={

                            goToPage

                        }

                        onPrevious={

                            previousPage

                        }

                        onNext={

                            nextPage

                        }

                    />

                )}

            </div>

        </main>

    );

};


// =========================================================
// EXPORT
// =========================================================

export default Users;