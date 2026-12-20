// src/features/dailyTasks/studentDailyTasksSlice.js

import {
    createAsyncThunk,
    createSlice,
    isAnyOf,
} from "@reduxjs/toolkit";

import api, {
    getDailyTasksError,
} from "../../services/dailyTasks/studentDailyTasksApi";

import {
    signUserStart,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
    logoutUser,
} from "../auth/Auth";

import {
    startAssignmentSubmission,
    submitAssignmentSolution,
} from "../assignments/assignmentSubmissionsSlice";


// =========================================================
// FSOCIETY — STUDENT DAILY TASKS REDUX SLICE
// =========================================================
//
// Responsibilities:
//
// - Today's daily plans
// - Home page progress
// - Daily plan details
// - Daily plan history
// - Independent request states
// - Pagination
// - Request cancellation
// - Stale response protection
// - Account isolation
// - Submission progress refresh
//
// =========================================================


// =========================================================
// REQUEST STATE FACTORY
// =========================================================

const slot = () => ({

    data: null,

    status: "idle",

    error: null,

    requestId: null,

});


// =========================================================
// INITIAL STATE FACTORY
// =========================================================

const initial = (
    ownerId = null
) => ({

    ownerId,

    // Today's daily plans

    today: slot(),

    // Home page progress

    home: slot(),

    // Selected daily plan

    detail: {

        ...slot(),

        planId: null,

    },

    // Daily plan history

    history: {

        ...slot(),

        page: 1,

        page_size: 6,

    },

});


// =========================================================
// AUTHENTICATION OWNER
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
// AUTHENTICATED READ THUNK FACTORY
// =========================================================

function read(
    key,
    load
) {

    return createAsyncThunk(

        "studentDailyTasks/" + key,

        async (arg, tools) => {

            try {

                return await load(
                    arg,
                    {
                        signal: tools.signal,
                    }
                );

            } catch (error) {

                if (tools.signal.aborted) {
                    throw error;
                }

                return tools.rejectWithValue(
                    getDailyTasksError(error)
                );

            }

        },

        {

            condition: (
                _,
                { getState }
            ) => {

                const {
                    auth,
                    studentDailyTasks,
                } = getState();

                return (
                    auth?.isLoggedIn === true &&

                    auth.isLoading === false &&

                    !!studentDailyTasks?.ownerId &&

                    owner(auth.user) ===
                    studentDailyTasks.ownerId
                );

            },

        }

    );

}


// =========================================================
// FETCH HOME PAGE PROGRESS
// =========================================================

export const fetchDailyHome = read(

    "home",

    (_, opts) =>
        api.getHome(opts)

);


// =========================================================
// FETCH TODAY'S DAILY TASKS
// =========================================================

export const fetchDailyToday = read(

    "today",

    (_, opts) =>
        api.getToday(opts)

);


// =========================================================
// FETCH DAILY PLAN DETAIL
// =========================================================

export const fetchDailyPlan = read(

    "detail",

    (id, opts) =>
        api.getPlan(
            id,
            opts
        )

);


// =========================================================
// FETCH DAILY PLAN HISTORY
// =========================================================

export const fetchDailyHistory = read(

    "history",

    (params, opts) =>
        api.getHistory(
            params,
            opts
        )

);


// =========================================================
// REQUEST REDUCER FACTORY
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

            // ---------------------------------------------
            // DAILY PLAN DETAIL
            // ---------------------------------------------

            if (key === "detail") {

                const planId = String(
                    meta.arg
                ).trim();

                if (part.planId !== planId) {

                    part.data = null;

                }

                part.planId = planId;

            }

            // ---------------------------------------------
            // HISTORY PAGINATION
            // ---------------------------------------------

            if (key === "history") {

                const {

                    page = 1,

                    page_size = 6,

                } = meta.arg ?? {};

                if (
                    page !== part.page ||
                    page_size !== part.page_size
                ) {

                    part.data = null;

                }

                Object.assign(
                    part,
                    {
                        page,
                        page_size,
                    }
                );

            }

            // ---------------------------------------------
            // COMMON REQUEST STATE
            // ---------------------------------------------

            Object.assign(

                part,

                {
                    status: "loading",

                    requestId: meta.requestId,

                    error: null,
                }

            );

        }

    );


    // =====================================================
    // FULFILLED
    // =====================================================

    builder.addCase(

        thunk.fulfilled,

        (state, { meta, payload }) => {

            const part = state[key];

            // Ignore outdated responses.

            if (
                part.requestId !== meta.requestId
            ) {

                return;

            }

            Object.assign(

                part,

                {
                    data: payload,

                    status: "succeeded",

                    requestId: null,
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

            // Ignore outdated errors.

            if (
                part.requestId !== meta.requestId
            ) {

                return;

            }

            part.requestId = null;

            // ---------------------------------------------
            // REQUEST CANCELLATION
            // ---------------------------------------------

            if (
                meta.aborted ||
                payload?.isAborted
            ) {

                part.status =
                    part.data === null
                        ? "idle"
                        : "succeeded";

                return;

            }

            // ---------------------------------------------
            // REQUEST FAILURE
            // ---------------------------------------------

            part.data = null;

            part.status = "failed";

            part.error = payload ?? {

                message: error.message,

            };

        }

    );

}


// =========================================================
// STUDENT DAILY TASKS SLICE
// =========================================================

const slice = createSlice({

    name: "studentDailyTasks",

    initialState: initial(),

    // =====================================================
    // LOCAL REDUCERS
    // =====================================================

    reducers: {

        // -------------------------------------------------
        // CLEAR SELECTED DAILY PLAN
        // -------------------------------------------------

        clearDailyPlan(state) {

            state.detail = {

                ...slot(),

                planId: null,

            };

        },

        // -------------------------------------------------
        // RESET DAILY TASKS
        // -------------------------------------------------

        resetStudentDailyTasks: state =>
            initial(state.ownerId),

    },


    // =====================================================
    // EXTRA REDUCERS
    // =====================================================

    extraReducers(builder) {

        // -------------------------------------------------
        // HOME
        // -------------------------------------------------

        bind(
            builder,
            "home",
            fetchDailyHome
        );

        // -------------------------------------------------
        // TODAY
        // -------------------------------------------------

        bind(
            builder,
            "today",
            fetchDailyToday
        );

        // -------------------------------------------------
        // DETAIL
        // -------------------------------------------------

        bind(
            builder,
            "detail",
            fetchDailyPlan
        );

        // -------------------------------------------------
        // HISTORY
        // -------------------------------------------------

        bind(
            builder,
            "history",
            fetchDailyHistory
        );

        // -------------------------------------------------
        // NEW LOGIN
        // -------------------------------------------------

        builder.addCase(

            signUserSuccess,

            (_, action) =>
                initial(
                    owner(action.payload)
                )

        );

        // -------------------------------------------------
        // AUTHENTICATION CHECK
        // -------------------------------------------------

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

        // -------------------------------------------------
        // LOGOUT AND AUTHENTICATION FAILURE
        // -------------------------------------------------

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
// ACTIONS
// =========================================================

export const {

    clearDailyPlan,

    resetStudentDailyTasks,

} = slice.actions;


// =========================================================
// SELECTORS
// =========================================================

export const selectDailyHome = state =>
    state.studentDailyTasks.home;


export const selectDailyToday = state =>
    state.studentDailyTasks.today;


export const selectDailyPlan = state =>
    state.studentDailyTasks.detail;


export const selectDailyHistory = state =>
    state.studentDailyTasks.history;


// =========================================================
// REFRESH DAILY PROGRESS
// =========================================================
//
// Refresh previously requested daily task resources.
//
// =========================================================

export const refreshDailyProgress = () =>
    (dispatch, getState) => {

        const {

            home,

            today,

            detail,

        } = getState().studentDailyTasks;

        const jobs = [];

        // -------------------------------------------------
        // REFRESH HOME
        // -------------------------------------------------

        if (home.status !== "idle") {

            jobs.push(
                dispatch(
                    fetchDailyHome()
                )
            );

        }

        // -------------------------------------------------
        // REFRESH TODAY
        // -------------------------------------------------

        if (today.status !== "idle") {

            jobs.push(
                dispatch(
                    fetchDailyToday()
                )
            );

        }

        // -------------------------------------------------
        // REFRESH SELECTED DAILY PLAN
        // -------------------------------------------------

        if (
            detail.planId &&
            detail.status !== "idle"
        ) {

            jobs.push(
                dispatch(
                    fetchDailyPlan(
                        detail.planId
                    )
                )
            );

        }

        return Promise.all(jobs);

    };


// =========================================================
// SUBMISSION PROGRESS EVENTS
// =========================================================

const changed = isAnyOf(

    startAssignmentSubmission.fulfilled,

    submitAssignmentSolution.fulfilled

);


// =========================================================
// DAILY PROGRESS MIDDLEWARE
// =========================================================

export const dailyProgressMiddleware =
    store =>
    next =>
    action => {

        const before = store.getState();

        // Verify the current submission request.

        const refresh =

            changed(action) &&

            action.meta.requestId != null &&

            before.assignmentSubmissions
                ?.write
                ?.requestId === action.meta.requestId;

        const result = next(action);

        // Refresh only for the current account.

        if (
            refresh &&

            before.studentDailyTasks?.ownerId &&

            before.studentDailyTasks.ownerId ===
                store.getState()
                    .studentDailyTasks
                    ?.ownerId
        ) {

            store.dispatch(
                refreshDailyProgress()
            );

        }

        return result;

    };


// =========================================================
// EXPORT REDUCER
// =========================================================

export default slice.reducer;