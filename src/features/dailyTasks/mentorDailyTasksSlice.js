// src/features/dailyTasks/mentorDailyTasksSlice.js

import {
    createAsyncThunk,
    createSlice,
    isAnyOf,
} from "@reduxjs/toolkit";

import api, {
    getDailyTasksError,
} from "../../services/dailyTasks/mentorDailyTasksApi";

import {
    signUserStart,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
    logoutUser,
} from "../auth/Auth";


// =========================================================
// FSOCIETY — MENTOR DAILY TASKS REDUX SLICE
// =========================================================
//
// Responsibilities:
//
// - Mentor daily plans
// - Server-side pagination
// - Search and filters
// - Monthly planner calendar
// - Overall plan statistics
// - Daily plan details
// - Plan creation and modification
// - Assignment management
// - Independent request states
// - Automatic refresh
// - Request cancellation
// - Stale response protection
// - Authentication isolation
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

export const MENTOR_DAILY_TASK_REQUEST_STATUS = Object.freeze({

    IDLE: "idle",

    LOADING: "loading",

    SUCCEEDED: "succeeded",

    FAILED: "failed",

    UNCERTAIN: "uncertain",

});

const {
    IDLE,
    LOADING,
    SUCCEEDED,
    FAILED,
    UNCERTAIN,
} = MENTOR_DAILY_TASK_REQUEST_STATUS;


// =========================================================
// DEFAULT PAGINATION
// =========================================================

export const MENTOR_DAILY_PLAN_DEFAULT_PAGE = 1;

export const MENTOR_DAILY_PLAN_DEFAULT_PAGE_SIZE = 6;


// =========================================================
// INITIAL REQUEST SLOT
// =========================================================

const slot = () => ({

    data: null,

    status: IDLE,

    error: null,

    requestId: null,

});


// =========================================================
// LIST REQUEST STATE
// =========================================================

const listSlot = () => ({

    ...slot(),

    params: null,

});


// =========================================================
// DETAIL REQUEST STATE
// =========================================================

const detailSlot = () => ({

    ...slot(),

    planId: null,

});


// =========================================================
// PLANNER SUMMARY REQUEST STATE
// =========================================================
//
// Contains:
//
// - Overall statistics
// - Selected month
// - Daily plan counts
// - Independent loading state
// - Independent error state
//
// =========================================================

const summarySlot = () => ({

    ...slot(),

    params: null,

    month: null,

});


// =========================================================
// MUTATION REQUEST STATE
// =========================================================

const mutationSlot = () => ({

    ...slot(),

    operation: null,

    planId: null,

});


// =========================================================
// INITIAL STATE
// =========================================================

const initial = (
    ownerId = null
) => ({

    ownerId,

    // =====================================================
    // DAILY PLAN CATALOG
    // =====================================================

    list: listSlot(),

    // =====================================================
    // SELECTED DAILY PLAN
    // =====================================================

    detail: detailSlot(),

    // =====================================================
    // DAILY PLANNER SUMMARY
    // =====================================================

    summary: summarySlot(),

    // =====================================================
    // WRITE OPERATIONS
    // =====================================================

    mutation: mutationSlot(),

});


// =========================================================
// OWNER
// =========================================================

function owner(payload) {

    const user =
        payload?.user ??
        payload;

    const id =
        user?.id ??
        user?.pk;

    return /^[1-9]\d*$/.test(String(id))
        ? String(id)
        : null;

}


// =========================================================
// LIST PARAMETER SNAPSHOT
// =========================================================
//
// Preserve every supported filter so that automatic
// refresh does not reset the current catalog.
//
// These parameters are validated by the API service.
//
// =========================================================

function getListParams(arg) {

    const {

        page = MENTOR_DAILY_PLAN_DEFAULT_PAGE,

        page_size = MENTOR_DAILY_PLAN_DEFAULT_PAGE_SIZE,

        search,

        status,

        date,

    } = arg ?? {};

    const params = {

        page,

        page_size,

    };

    if (search !== undefined) {

        params.search = search;

    }

    if (status !== undefined) {

        params.status = status;

    }

    if (date !== undefined) {

        params.date = date;

    }

    return params;

}


// =========================================================
// SUMMARY PARAMETER SNAPSHOT
// =========================================================

function getSummaryParams(arg) {

    return {

        month: arg?.month,

    };

}


// =========================================================
// CHECK AUTHENTICATED ACCOUNT
// =========================================================

function canAccessMentorDailyTasks(
    auth,
    state
) {

    return (

        auth?.isLoggedIn === true &&

        auth.isLoading === false &&

        !!state?.ownerId &&

        state.ownerId === owner(auth.user)

    );

}


// =========================================================
// UNIVERSAL ASYNC THUNK
// =========================================================

function task(
    name,
    run,
    write = false
) {

    return createAsyncThunk(

        "mentorDailyTasks/" + name,

        async (arg, tools) => {

            const {

                signal,

                getState,

                requestId,

                dispatch,

            } = tools;

            try {

                // =========================================
                // EXECUTE API REQUEST
                // =========================================

                const result = await run(

                    arg,

                    { signal }

                );

                // =========================================
                // GET CURRENT REDUX STATE
                // =========================================

                const {

                    auth,

                    mentorDailyTasks: state,

                } = getState();

                // =========================================
                // MULTIPLE ASSIGNMENT SUPPORT
                // =========================================
                //
                // Multiple assignments can be added
                // without refreshing after every item.
                //
                // The caller performs the final refresh.
                //
                // =========================================

                const deferred =

                    name === "addItem" &&

                    arg?.deferRefresh === true;

                // =========================================
                // AUTO REFRESH
                // =========================================

                if (

                    write &&

                    !deferred &&

                    !signal.aborted &&

                    canAccessMentorDailyTasks(
                        auth,
                        state
                    ) &&

                    state.mutation.requestId === requestId

                ) {

                    // =====================================
                    // REFRESH CURRENT CATALOG
                    // =====================================
                    //
                    // Preserve:
                    //
                    // - Current page
                    // - Page size
                    // - Search
                    // - Status
                    // - Selected date
                    //
                    // =====================================

                    if (state.list.params) {

                        dispatch(

                            fetchMentorPlans(

                                state.list.params

                            )

                        );

                    }

                    // =====================================
                    // REFRESH SELECTED PLAN DETAIL
                    // =====================================

                    const id =
                        state.mutation.planId;

                    if (

                        id &&

                        id === state.detail.planId

                    ) {

                        dispatch(

                            fetchMentorPlan(id)

                        );

                    }

                    // =====================================
                    // REFRESH PLANNER SUMMARY
                    // =====================================
                    //
                    // Refresh the currently selected
                    // calendar month.
                    //
                    // Do not reset the month to today.
                    //
                    // =====================================

                    if (

                        state.summary.params?.month

                    ) {

                        dispatch(

                            fetchMentorPlannerSummary(

                                state.summary.params

                            )

                        );

                    }

                }

                return result;

            } catch (error) {

                // =========================================
                // REQUEST CANCELLATION
                // =========================================

                if (signal.aborted) {

                    throw error;

                }

                // =========================================
                // NORMALIZED API ERROR
                // =========================================

                return tools.rejectWithValue(

                    getDailyTasksError(error)

                );

            }

        },

        // =============================================
        // REQUEST CONDITION
        // =============================================

        {

            condition: (_, { getState }) => {

                const {

                    auth,

                    mentorDailyTasks: state,

                } = getState();

                return (

                    canAccessMentorDailyTasks(
                        auth,
                        state
                    ) &&

                    (

                        !write ||

                        !state.mutation.requestId

                    )

                );

            },

        }

    );

}


// =========================================================
// 01. FETCH DAILY PLANS
// =========================================================
//
// Supports:
//
// - page
// - page_size
// - search
// - status
// - date
//
// =========================================================

export const fetchMentorPlans = task(

    "list",

    api.getPlans

);


// =========================================================
// 02. FETCH PLAN DETAIL
// =========================================================

export const fetchMentorPlan = task(

    "detail",

    api.getPlan

);


// =========================================================
// 03. FETCH MENTOR PLANNER SUMMARY
// =========================================================
//
// GET /daily-tasks/mentor/planner-summary/
//
// Example:
//
// fetchMentorPlannerSummary({
//     month: "2026-12",
// })
//
// Returns:
//
// {
//     statistics: {
//         total,
//         draft,
//         scheduled,
//         active,
//         completed,
//         cancelled,
//     },
//     calendar: {
//         month,
//         day_counts,
//     },
// }
//
// =========================================================

export const fetchMentorPlannerSummary = task(

    "summary",

    (params, opts) =>

        api.getPlannerSummary(

            params,

            opts

        )

);


// =========================================================
// 04. CREATE DAILY PLAN
// =========================================================

export const createDailyPlan = task(

    "create",

    api.createPlan,

    true

);


// =========================================================
// 05. UPDATE DAILY PLAN
// =========================================================

export const updateDailyPlan = task(

    "update",

    (
        { planId, data },
        opts
    ) =>

        api.updatePlan(

            planId,

            data,

            opts

        ),

    true

);


// =========================================================
// 06. PUBLISH DAILY PLAN
// =========================================================

export const publishDailyPlan = task(

    "publish",

    (
        { planId },
        opts
    ) =>

        api.publishPlan(

            planId,

            opts

        ),

    true

);


// =========================================================
// 07. CANCEL DAILY PLAN
// =========================================================

export const cancelDailyPlan = task(

    "cancel",

    (
        { planId },
        opts
    ) =>

        api.cancelPlan(

            planId,

            opts

        ),

    true

);


// =========================================================
// 08. ADD ASSIGNMENT
// =========================================================

export const addDailyItem = task(

    "addItem",

    (
        {

            planId,

            assignmentId,

            isBonus,

        },

        opts
    ) =>

        api.addItem(

            planId,

            assignmentId,

            isBonus,

            opts

        ),

    true

);


// =========================================================
// 09. UPDATE ASSIGNMENT
// =========================================================

export const updateDailyItem = task(

    "updateItem",

    (
        {

            planId,

            itemId,

            isBonus,

        },

        opts
    ) =>

        api.updateItem(

            planId,

            itemId,

            isBonus,

            opts

        ),

    true

);


// =========================================================
// 10. REMOVE ASSIGNMENT
// =========================================================

export const removeDailyItem = task(

    "removeItem",

    (
        {

            planId,

            itemId,

        },

        opts
    ) =>

        api.removeItem(

            planId,

            itemId,

            opts

        ),

    true

);


// =========================================================
// 11. REORDER ASSIGNMENTS
// =========================================================

export const reorderDailyItems = task(

    "reorder",

    (
        {

            planId,

            itemIds,

        },

        opts
    ) =>

        api.reorderItems(

            planId,

            itemIds,

            opts

        ),

    true

);


// =========================================================
// CURRENT REQUEST VALIDATION
// =========================================================
//
// An outdated request must never overwrite the result
// of a newer request.
//
// Also prevents responses from previous authenticated
// sessions entering the current Redux state.
//
// =========================================================

function isCurrentRequest(
    part,
    meta
) {

    return (

        part.requestId === meta.requestId

    );

}


// =========================================================
// UNIVERSAL REDUCER BINDING
// =========================================================

function bind(
    builder,
    key,
    thunk
) {

    // =====================================================
    // PENDING
    // =====================================================

    builder.addCase(

        thunk.pending,

        (state, { meta }) => {

            const part = state[key];

            Object.assign(

                part,

                slot(),

                {

                    status: LOADING,

                    requestId: meta.requestId,

                }

            );

            // =============================================
            // CATALOG REQUEST
            // =============================================

            if (key === "list") {

                part.params = getListParams(

                    meta.arg

                );

            }

            // =============================================
            // DETAIL REQUEST
            // =============================================

            else if (key === "detail") {

                part.planId = String(

                    meta.arg

                ).trim();

            }

            // =============================================
            // PLANNER SUMMARY REQUEST
            // =============================================

            else if (key === "summary") {

                part.params = getSummaryParams(

                    meta.arg

                );

                part.month =

                    part.params.month ??

                    null;

            }

            // =============================================
            // MUTATION REQUEST
            // =============================================

            else if (key === "mutation") {

                part.operation =

                    thunk.typePrefix.split("/")[1];

                part.planId =

                    meta.arg?.planId == null

                        ? null

                        : String(

                            meta.arg.planId

                        ).trim();

            }

        }

    );


    // =====================================================
    // FULFILLED
    // =====================================================

    builder.addCase(

        thunk.fulfilled,

        (
            state,
            { meta, payload }
        ) => {

            const part = state[key];

            // =============================================
            // STALE RESPONSE PROTECTION
            // =============================================

            if (

                !isCurrentRequest(
                    part,
                    meta
                )

            ) {

                return;

            }

            // =============================================
            // SAVE API RESPONSE
            // =============================================

            Object.assign(

                part,

                {

                    status: SUCCEEDED,

                    requestId: null,

                    data: payload,

                    error: null,

                }

            );

        }

    );


    // =====================================================
    // REJECTED
    // =====================================================

    builder.addCase(

        thunk.rejected,

        (
            state,

            {
                meta,
                payload,
                error,
            }
        ) => {

            const part = state[key];

            // =============================================
            // STALE RESPONSE PROTECTION
            // =============================================

            if (

                !isCurrentRequest(
                    part,
                    meta
                )

            ) {

                return;

            }

            part.requestId = null;

            // =============================================
            // ABORTED REQUEST
            // =============================================
            //
            // An aborted write may already have reached
            // the server.
            //
            // Do not automatically repeat uncertain
            // write operations.
            //
            // =============================================

            if (

                meta.aborted ||

                payload?.isAborted

            ) {

                part.status =

                    key === "mutation"

                        ? UNCERTAIN

                        : IDLE;

                return;

            }

            // =============================================
            // REQUEST FAILURE
            // =============================================

            part.status =

                key === "mutation" &&

                payload?.isNetworkError

                    ? UNCERTAIN

                    : FAILED;

            // =============================================
            // SAVE NORMALIZED ERROR
            // =============================================

            part.error = payload ?? {

                message:

                    error?.message ||

                    "Ma’lumotlarni yuklashda xatolik yuz berdi.",

            };

        }

    );

}


// =========================================================
// MENTOR DAILY TASKS SLICE
// =========================================================

const slice = createSlice({

    name: "mentorDailyTasks",

    initialState: initial(),

    reducers: {

        // =============================================
        // CLEAR SELECTED PLAN
        // =============================================

        clearMentorPlan(state) {

            state.detail = detailSlot();

        },


        // =============================================
        // CLEAR MUTATION STATE
        // =============================================

        clearMentorMutation(state) {

            if (!state.mutation.requestId) {

                state.mutation = mutationSlot();

            }

        },


        // =============================================
        // CLEAR PLANNER SUMMARY
        // =============================================
        //
        // Also invalidates the previous request ID.
        //
        // =============================================

        clearMentorPlannerSummary(state) {

            state.summary = summarySlot();

        },


        // =============================================
        // CLEAR LIST ERROR
        // =============================================

        clearMentorPlansError(state) {

            state.list.error = null;

            if (

                state.list.status === FAILED

            ) {

                state.list.status =

                    state.list.data !== null

                        ? SUCCEEDED

                        : IDLE;

            }

        },


        // =============================================
        // CLEAR DETAIL ERROR
        // =============================================

        clearMentorPlanError(state) {

            state.detail.error = null;

            if (

                state.detail.status === FAILED

            ) {

                state.detail.status =

                    state.detail.data !== null

                        ? SUCCEEDED

                        : IDLE;

            }

        },


        // =============================================
        // CLEAR SUMMARY ERROR
        // =============================================

        clearMentorPlannerSummaryError(state) {

            state.summary.error = null;

            if (

                state.summary.status === FAILED

            ) {

                state.summary.status =

                    state.summary.data !== null

                        ? SUCCEEDED

                        : IDLE;

            }

        },

    },


    // =====================================================
    // EXTRA REDUCERS
    // =====================================================

    extraReducers(builder) {

        // =============================================
        // DAILY PLAN CATALOG
        // =============================================

        bind(

            builder,

            "list",

            fetchMentorPlans

        );


        // =============================================
        // DAILY PLAN DETAIL
        // =============================================

        bind(

            builder,

            "detail",

            fetchMentorPlan

        );


        // =============================================
        // DAILY PLANNER SUMMARY
        // =============================================

        bind(

            builder,

            "summary",

            fetchMentorPlannerSummary

        );


        // =============================================
        // PLAN MUTATIONS
        // =============================================

        for (const thunk of [

            createDailyPlan,

            updateDailyPlan,

            publishDailyPlan,

            cancelDailyPlan,

            addDailyItem,

            updateDailyItem,

            removeDailyItem,

            reorderDailyItems,

        ]) {

            bind(

                builder,

                "mutation",

                thunk

            );

        }


        // =============================================
        // AUTH SUCCESS
        // =============================================

        builder.addCase(

            signUserSuccess,

            (_, action) =>

                initial(

                    owner(action.payload)

                )

        );


        // =============================================
        // AUTHENTICATION REFRESH
        // =============================================
        //
        // Preserve existing planner state when the
        // authenticated account has not changed.
        //
        // =============================================

        builder.addCase(

            checkAuthSuccess,

            (state, action) => {

                const next = owner(

                    action.payload

                );

                if (

                    !next ||

                    state.ownerId !== next

                ) {

                    return initial(next);

                }

            }

        );


        // =============================================
        // AUTH RESET
        // =============================================
        //
        // Remove all plan, calendar, statistics and
        // detail data when the session changes.
        //
        // =============================================

        builder.addMatcher(

            isAnyOf(

                signUserStart,

                signUserFailure,

                signUserFailer,

                checkAuthFailure,

                logoutUser

            ),

            () => initial()

        );

    },

});


// =========================================================
// EXPORT ACTIONS
// =========================================================

export const {

    clearMentorPlan,

    clearMentorMutation,

    clearMentorPlannerSummary,

    clearMentorPlansError,

    clearMentorPlanError,

    clearMentorPlannerSummaryError,

} = slice.actions;


// =========================================================
// SELECTOR FALLBACKS
// =========================================================

const EMPTY_STATE =
    initial();

const EMPTY_ARRAY =
    Object.freeze([]);

const EMPTY_PARAMS =
    Object.freeze({});


// =========================================================
// BASE STATE SELECTOR
// =========================================================

export const selectMentorDailyTasksState = (
    state
) =>

    state.mentorDailyTasks ??

    EMPTY_STATE;


// =========================================================
// DAILY PLAN CATALOG SELECTOR
// =========================================================

export const selectMentorPlans = (
    state
) =>

    selectMentorDailyTasksState(state).list;


// =========================================================
// DAILY PLAN DETAIL SELECTOR
// =========================================================

export const selectMentorPlan = (
    state
) =>

    selectMentorDailyTasksState(state).detail;


// =========================================================
// MUTATION SELECTOR
// =========================================================

export const selectMentorMutation = (
    state
) =>

    selectMentorDailyTasksState(state).mutation;


// =========================================================
// PLANNER SUMMARY SELECTOR
// =========================================================

export const selectMentorPlannerSummary = (
    state
) =>

    selectMentorDailyTasksState(state).summary;


// =========================================================
// DAILY PLAN LIST DATA
// =========================================================

export const selectMentorPlanResults = (
    state
) => {

    const data =

        selectMentorPlans(state).data;

    if (Array.isArray(data)) {

        return data;

    }

    if (Array.isArray(data?.results)) {

        return data.results;

    }

    return EMPTY_ARRAY;

};


// =========================================================
// DAILY PLAN COUNT
// =========================================================

export const selectMentorPlansCount = (
    state
) => {

    const data =

        selectMentorPlans(state).data;

    if (

        Number.isSafeInteger(data?.count) &&

        data.count >= 0

    ) {

        return data.count;

    }

    return Array.isArray(data)

        ? data.length

        : 0;

};


// =========================================================
// NEXT PAGE
// =========================================================

export const selectMentorPlansNext = (
    state
) =>

    selectMentorPlans(state).data?.next ??

    null;


// =========================================================
// PREVIOUS PAGE
// =========================================================

export const selectMentorPlansPrevious = (
    state
) =>

    selectMentorPlans(state).data?.previous ??

    null;


// =========================================================
// CURRENT LIST PARAMETERS
// =========================================================

export const selectMentorPlansParams = (
    state
) =>

    selectMentorPlans(state).params ??

    EMPTY_PARAMS;


// =========================================================
// CATALOG LOADING
// =========================================================

export const selectMentorPlansLoading = (
    state
) =>

    selectMentorPlans(state).status === LOADING;


// =========================================================
// CATALOG LOADED
// =========================================================

export const selectMentorPlansLoaded = (
    state
) =>

    selectMentorPlans(state).status === SUCCEEDED;


// =========================================================
// CATALOG ERROR
// =========================================================

export const selectMentorPlansError = (
    state
) =>

    selectMentorPlans(state).error;


// =========================================================
// SELECTED PLAN DATA
// =========================================================

export const selectMentorPlanData = (
    state
) =>

    selectMentorPlan(state).data;


// =========================================================
// SELECTED PLAN ID
// =========================================================

export const selectMentorPlanId = (
    state
) =>

    selectMentorPlan(state).planId;


// =========================================================
// SELECTED PLAN LOADING
// =========================================================

export const selectMentorPlanLoading = (
    state
) =>

    selectMentorPlan(state).status === LOADING;


// =========================================================
// SELECTED PLAN ERROR
// =========================================================

export const selectMentorPlanError = (
    state
) =>

    selectMentorPlan(state).error;


// =========================================================
// PLANNER STATISTICS
// =========================================================
//
// Return null when statistics are unavailable.
//
// Do not invent zero values before the server responds.
//
// =========================================================

export const selectMentorPlannerStatistics = (
    state
) =>

    selectMentorPlannerSummary(state)

        .data?.statistics ??

    null;


// =========================================================
// PLANNER CALENDAR
// =========================================================

export const selectMentorPlannerCalendar = (
    state
) =>

    selectMentorPlannerSummary(state)

        .data?.calendar ??

    null;


// =========================================================
// PLANNER SELECTED MONTH
// =========================================================

export const selectMentorPlannerMonth = (
    state
) =>

    selectMentorPlannerSummary(state).month;


// =========================================================
// PLANNER SUMMARY LOADING
// =========================================================

export const selectMentorPlannerSummaryLoading = (
    state
) =>

    selectMentorPlannerSummary(state).status === LOADING;


// =========================================================
// PLANNER SUMMARY LOADED
// =========================================================

export const selectMentorPlannerSummaryLoaded = (
    state
) =>

    selectMentorPlannerSummary(state).status === SUCCEEDED;


// =========================================================
// PLANNER SUMMARY ERROR
// =========================================================

export const selectMentorPlannerSummaryError = (
    state
) =>

    selectMentorPlannerSummary(state).error;


// =========================================================
// MUTATION LOADING
// =========================================================

export const selectMentorMutationLoading = (
    state
) =>

    selectMentorMutation(state).status === LOADING;


// =========================================================
// MUTATION UNCERTAIN
// =========================================================

export const selectMentorMutationUncertain = (
    state
) =>

    selectMentorMutation(state).status === UNCERTAIN;


// =========================================================
// MUTATION ERROR
// =========================================================

export const selectMentorMutationError = (
    state
) =>

    selectMentorMutation(state).error;


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default slice.reducer;