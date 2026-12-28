// src/pages/dailyTasks/mentor/MentorDailyTasksPage.jsx

import React, {
    useMemo,
} from "react";


// =========================================================
// DAILY PLANNER COMPONENTS
// =========================================================

import DailyPlannerHeader
    from "../../../components/dailyTasks/mentor/DailyPlannerHeader";

import DailyPlannerStats
    from "../../../components/dailyTasks/mentor/DailyPlannerStats";

import DailyPlannerSidebar
    from "../../../components/dailyTasks/mentor/DailyPlannerSidebar";

import DailyPlannerTable
    from "../../../components/dailyTasks/mentor/DailyPlannerTable";

import DailyPlannerDetails
    from "../../../components/dailyTasks/mentor/DailyPlannerDetails";

import DailyPlannerSkeleton
    from "../../../components/dailyTasks/mentor/DailyPlannerSkeleton";

import DailyPlannerPagination
    from "../../../components/dailyTasks/mentor/DailyPlannerPagination";


// =========================================================
// EXISTING PLAN CREATOR
// =========================================================

import DailyPlanCreator
    from "../../../components/dailyTasks/mentor/DailyPlanCreator";


// =========================================================
// PLANNER CONTROLLER
// =========================================================

import useMentorDailyPlanner
    from "../../../hooks/dailyTasks/useMentorDailyPlanner";


// =========================================================
// REQUEST STATUS
// =========================================================

import {
    MENTOR_DAILY_TASK_REQUEST_STATUS,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// FSOCIETY — MENTOR DAILY PLANNER WORKSPACE
// =========================================================
//
// Layout:
//
// - Compact workspace header
// - Global mentor statistics
// - Left calendar and status sidebar
// - Main daily plans table
// - Server-side search
// - Numbered pagination
// - Selected plan details
//
// Existing plan functionality preserved:
//
// - Create daily plan
// - Update daily plan
// - Publish and cancel
// - Select students
// - Add assignments
// - Remove assignments
// - Reorder assignments
// - Bonus assignments
//
// Authentication and mentor access are protected
// by the existing MentorRoute.
//
// =========================================================


// =========================================================
// REQUEST STATUS CONSTANTS
// =========================================================

const {

    IDLE,

    LOADING,

    SUCCEEDED,

} = MENTOR_DAILY_TASK_REQUEST_STATUS;


// =========================================================
// SHARED EMPTY ARRAY
// =========================================================

const EMPTY_PLANS = Object.freeze([]);

const EMPTY_DAY_COUNTS = Object.freeze({});


// =========================================================
// WORKSPACE STYLES
// =========================================================

const WORKSPACE_CLASS = `

    mx-auto

    w-full
    min-w-0
    max-w-[1600px]

    space-y-3

    px-3
    py-4

    text-slate-900

    dark:text-slate-100

    sm:space-y-4
    sm:px-5
    sm:py-5

    xl:px-6

`;


// =========================================================
// MAIN WORKSPACE GRID
// =========================================================
//
// Mobile:
//
// Calendar and status filters appear above the table.
//
// Desktop:
//
// Calendar and filters occupy a compact left sidebar.
// The table uses all remaining workspace width.
//
// =========================================================

const WORKSPACE_GRID_CLASS = `

    grid
    min-w-0
    items-start

    grid-cols-1

    gap-3

    lg:grid-cols-[250px_minmax(0,1fr)]

    xl:grid-cols-[280px_minmax(0,1fr)]

    xl:gap-4

`;


// =========================================================
// NORMALIZE FILTER STATUS
// =========================================================

function normalizeStatus(value) {

    return (

        value ||

        "all"

    );

}


// =========================================================
// LIST REQUEST MATCHING
// =========================================================
//
// Prevent displaying previous filter results during
// the transition to the next request.
//
// =========================================================

function matchesCurrentList(

    params,

    filters

) {

    if (

        !params ||

        !filters

    ) {

        return false;

    }

    return (

        Number(params.page) === Number(filters.page) &&

        Number(params.page_size) === Number(filters.page_size) &&

        String(params.search ?? "") ===

            String(filters.search ?? "") &&

        normalizeStatus(params.status) ===

            normalizeStatus(filters.status) &&

        String(params.date ?? "") ===

            String(filters.date ?? "")

    );

}


// =========================================================
// SELECTED PLAN SUMMARY
// =========================================================
//
// The table contains compact plan summaries.
//
// Full details are requested separately when the mentor
// selects a row.
//
// =========================================================

function findSelectedPlan(

    plans,

    selectedPlanId

) {

    if (

        !selectedPlanId ||

        !Array.isArray(plans)

    ) {

        return null;

    }

    return plans.find(

        (plan) =>

            String(plan.plan_id) ===

            String(selectedPlanId)

    ) ?? null;

}


// =========================================================
// MENTOR DAILY TASKS PAGE
// =========================================================

function MentorDailyTasksPage() {

    // =====================================================
    // WORKSPACE CONTROLLER
    // =====================================================

    const planner = useMentorDailyPlanner();


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const {

        canFetch,

        ownerId,

    } = planner;


    // =====================================================
    // REQUEST STATES
    // =====================================================

    const {

        list,

        detail,

        summary,

        mutationLoading,

    } = planner;


    // =====================================================
    // CURRENT LIST VALIDATION
    // =====================================================

    const isCurrentList = useMemo(

        () => matchesCurrentList(

            list.params,

            planner.filters

        ),

        [

            list.params,

            planner.filters,

        ]

    );


    // =====================================================
    // CURRENT PLAN RESULTS
    // =====================================================

    const plans = (

        canFetch &&

        isCurrentList

    )

        ? planner.plans

        : EMPTY_PLANS;


    // =====================================================
    // TOTAL FILTERED RESULTS
    // =====================================================

    const totalCount = (

        canFetch &&

        isCurrentList

    )

        ? planner.count

        : 0;


    // =====================================================
    // CATALOG LOADING
    // =====================================================

    const listLoading = (

        !isCurrentList ||

        list.status === IDLE ||

        list.status === LOADING

    );


    // =====================================================
    // CURRENT SUMMARY VALIDATION
    // =====================================================

    const isCurrentSummary = (

        summary.params?.month === planner.month

    );


    // =====================================================
    // SUMMARY LOADING
    // =====================================================

    const summaryLoading = (

        !isCurrentSummary ||

        summary.status === IDLE ||

        summary.status === LOADING

    );


    // =====================================================
    // GLOBAL REFRESH STATE
    // =====================================================

    const refreshing = (

        list.status === LOADING ||

        summary.status === LOADING ||

        (

            planner.isDetailOpen &&

            detail.status === LOADING

        )

    );


    // =====================================================
    // CALENDAR DATA
    // =====================================================

    const dayCounts = (

        isCurrentSummary &&

        planner.calendar

    )

        ? planner.dayCounts

        : EMPTY_DAY_COUNTS;


    // =====================================================
    // SELECTED PLAN LIST SUMMARY
    // =====================================================

    const selectedPlanSummary = useMemo(

        () => findSelectedPlan(

            plans,

            planner.selectedPlanId

        ),

        [

            plans,

            planner.selectedPlanId,

        ]

    );


    // =====================================================
    // SELECTED PLAN
    // =====================================================
    //
    // Prefer full detail when it is available.
    //
    // Otherwise use the compact table summary so the
    // selected plan title remains visible while loading.
    //
    // =====================================================

    const selectedPlan =

        planner.selectedPlan ??

        selectedPlanSummary;


    // =====================================================
    // INTERACTION STATE
    // =====================================================

    const controlsDisabled = (

        !canFetch ||

        mutationLoading

    );


    // =====================================================
    // PAGINATION FOOTER
    // =====================================================

    const showPagination = (

        isCurrentList &&

        list.status === SUCCEEDED &&

        totalCount > 0

    );


    // =====================================================
    // AUTHENTICATION LOADING
    // =====================================================
    //
    // MentorRoute remains responsible for access control.
    //
    // The workspace skeleton prevents an empty or
    // partially rendered planner during session setup.
    //
    // =====================================================

    if (!canFetch) {

        return (

            <main

                className={WORKSPACE_CLASS}

            >

                <DailyPlannerSkeleton

                    includeHeader

                    includeStats

                    includeSidebar

                    includeToolbar

                    includePagination

                    rows={6}

                />

            </main>

        );

    }


    // =====================================================
    // MAIN WORKSPACE
    // =====================================================

    return (

        <main

            className={WORKSPACE_CLASS}

        >

            {/* ======================================== */}
            {/* 01. COMPACT WORKSPACE HEADER             */}
            {/* ======================================== */}

            <DailyPlannerHeader

                loading={

                    listLoading &&

                    summaryLoading

                }

                refreshing={refreshing}

                disabled={controlsDisabled}

                onRefresh={planner.refresh}

                createAction={

                    <DailyPlanCreator

                        key={ownerId}

                    />

                }

            />


            {/* ======================================== */}
            {/* 02. GLOBAL STATISTICS                    */}
            {/* ======================================== */}
            {/*
                Statistics describe all mentor plans.

                They are independent of catalog search,
                pagination and selected status filters.
            */}

            <DailyPlannerStats

                statistics={

                    planner.statistics

                }

                loading={summaryLoading}

                refreshing={

                    summary.status === LOADING

                }

                error={

                    isCurrentSummary

                        ? summary.error

                        : null

                }

                onRetry={planner.retrySummary}

            />


            {/* ======================================== */}
            {/* 03. WORKSPACE GRID                       */}
            {/* ======================================== */}

            <div

                className={WORKSPACE_GRID_CLASS}

            >

                {/* ==================================== */}
                {/* LEFT SIDEBAR                         */}
                {/* ==================================== */}

                <aside

                    aria-label="Kalendar va reja filtrlari"

                    className="

                        min-w-0

                    "

                >

                    <DailyPlannerSidebar

                        // =============================

                        // CALENDAR

                        // =============================

                        month={planner.month}

                        today={planner.today}

                        selectedDate={

                            planner.date || null

                        }

                        dayCounts={dayCounts}

                        markersLoading={summaryLoading}

                        markersError={

                            isCurrentSummary

                                ? summary.error

                                : null

                        }

                        // =============================

                        // STATUS FILTER

                        // =============================

                        status={planner.status}

                        statistics={

                            planner.statistics

                        }

                        statusLoading={summaryLoading}

                        disabled={controlsDisabled}

                        // =============================

                        // CALLBACKS

                        // =============================

                        onMonthChange={

                            planner.setMonth

                        }

                        onDateChange={

                            planner.setDate

                        }

                        onStatusChange={

                            planner.setStatus

                        }

                    />

                </aside>


                {/* ==================================== */}
                {/* MAIN CONTENT                         */}
                {/* ==================================== */}

                <section

                    aria-label="Kunlik rejalar"

                    className="

                        min-w-0

                        space-y-3

                        sm:space-y-4

                    "

                >

                    {/* ================================ */}
                    {/* DAILY PLANS TABLE                */}
                    {/* ================================ */}

                    <DailyPlannerTable

                        // =============================

                        // DATA

                        // =============================

                        plans={plans}

                        totalCount={totalCount}

                        selectedPlanId={

                            planner.selectedPlanId

                        }

                        // =============================

                        // SEARCH

                        // =============================

                        search={planner.search}

                        onSearchChange={

                            planner.setSearch

                        }

                        // =============================

                        // REQUEST STATE

                        // =============================

                        loading={listLoading}

                        refreshing={

                            list.status === LOADING

                        }

                        error={

                            isCurrentList

                                ? list.error

                                : null

                        }

                        disabled={controlsDisabled}

                        // =============================

                        // FILTER STATE

                        // =============================

                        hasActiveFilters={

                            planner.hasActiveFilters

                        }

                        onResetFilters={

                            planner.resetFilters

                        }

                        // =============================

                        // PLAN SELECTION

                        // =============================

                        onSelectPlan={(planId) => {

                            if (

                                String(planId) ===

                                planner.selectedPlanId

                            ) {

                                planner.closePlan();

                                return;

                            }

                            planner.selectPlan(planId);

                        }}

                        // =============================

                        // RETRY

                        // =============================

                        onRetry={

                            planner.retryPlans

                        }

                        // =============================

                        // PAGINATION FOOTER

                        // =============================

                        footer={

                            showPagination

                                ? (

                                    <DailyPlannerPagination

                                        currentPage={

                                            planner.page

                                        }

                                        totalPages={

                                            planner.totalPages

                                        }

                                        totalCount={

                                            totalCount

                                        }

                                        pageSize={

                                            planner.pageSize

                                        }

                                        loading={listLoading}

                                        disabled={

                                            controlsDisabled

                                        }

                                        onPageChange={

                                            planner.setPage

                                        }

                                        onPageSizeChange={

                                            planner.setPageSize

                                        }

                                    />

                                )

                                : null

                        }

                    />


                    {/* ================================ */}
                    {/* SELECTED DAILY PLAN DETAILS      */}
                    {/* ================================ */}
                    {/*
                        No empty details container is
                        rendered when no plan is selected.

                        The main table always uses all
                        available workspace width.
                    */}

                    {planner.isDetailOpen && (

                        <DailyPlannerDetails

                            key={

                                planner.selectedPlanId

                            }

                            selectedPlanId={

                                planner.selectedPlanId

                            }

                            selectedPlan={selectedPlan}

                            detail={detail}

                            disabled={controlsDisabled}

                            onClose={

                                planner.closePlan

                            }

                            onRetry={

                                planner.retryPlan

                            }

                        />

                    )}

                </section>

            </div>

        </main>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default MentorDailyTasksPage;