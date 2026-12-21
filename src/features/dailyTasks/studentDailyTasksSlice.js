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

import {
    addNotification,
} from "../notificationSlice";

import {
    ASSIGNMENT_NOTIFICATION_EVENTS,
    normalizeNotificationResourceId,
} from "../../utils/assignments/assignmentNotificationLinks";


// =========================================================
// INITIAL STATE
// =========================================================

const slot = () => ({
    data: null,
    status: "idle",
    error: null,
    requestId: null,
});


const initial = (ownerId = null) => ({
    ownerId,

    today: slot(),

    home: slot(),

    detail: {
        ...slot(),
        planId: null,
    },

    history: {
        ...slot(),
        page: 1,
        page_size: 6,
    },
});


// =========================================================
// CURRENT USER
// =========================================================

function owner(payload) {

    const user =
        payload?.user ?? payload;

    const id =
        user?.id ?? user?.pk;

    return /^[1-9]\d*$/.test(String(id))
        ? String(id)
        : null;
}


// =========================================================
// REQUEST FACTORY
// =========================================================

function read(key, load) {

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
            condition: (_, { getState }) => {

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
// HOME
// =========================================================

export const fetchDailyHome = read(
    "home",

    (_, opts) =>
        api.getHome(opts)
);


// =========================================================
// TODAY
// =========================================================

export const fetchDailyToday = read(
    "today",

    (_, opts) =>
        api.getToday(opts)
);


// =========================================================
// PLAN DETAIL
// =========================================================

export const fetchDailyPlan = read(
    "detail",

    (id, opts) =>
        api.getPlan(id, opts)
);


// =========================================================
// HISTORY
// =========================================================

export const fetchDailyHistory = read(
    "history",

    (params, opts) =>
        api.getHistory(params, opts)
);


// =========================================================
// ASYNC REDUCER BINDER
// =========================================================

function bind(builder, key, thunk) {

    // =====================================================
    // PENDING
    // =====================================================

    builder.addCase(
        thunk.pending,

        (state, { meta }) => {

            const part = state[key];


            if (key === "detail") {

                const planId =
                    String(meta.arg).trim();

                if (part.planId !== planId) {
                    part.data = null;
                }

                part.planId = planId;
            }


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

                Object.assign(part, {
                    page,
                    page_size,
                });
            }


            Object.assign(part, {
                status: "loading",

                requestId: meta.requestId,

                error: null,
            });
        }
    );


    // =====================================================
    // FULFILLED
    // =====================================================

    builder.addCase(
        thunk.fulfilled,

        (state, { meta, payload }) => {

            const part = state[key];

            if (
                part.requestId !== meta.requestId
            ) {
                return;
            }

            Object.assign(part, {
                data: payload,

                status: "succeeded",

                requestId: null,
            });
        }
    );


    // =====================================================
    // REJECTED
    // =====================================================

    builder.addCase(
        thunk.rejected,

        (state, { meta, payload, error }) => {

            const part = state[key];

            if (
                part.requestId !== meta.requestId
            ) {
                return;
            }

            part.requestId = null;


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


            part.data = null;

            part.status = "failed";

            part.error =
                payload ?? {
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

    reducers: {

        clearDailyPlan(state) {

            state.detail = {
                ...slot(),

                planId: null,
            };
        },

        resetStudentDailyTasks: state =>
            initial(state.ownerId),
    },


    extraReducers(builder) {

        bind(
            builder,
            "home",
            fetchDailyHome
        );

        bind(
            builder,
            "today",
            fetchDailyToday
        );

        bind(
            builder,
            "detail",
            fetchDailyPlan
        );

        bind(
            builder,
            "history",
            fetchDailyHistory
        );


        // =================================================
        // LOGIN SUCCESS
        // =================================================

        builder.addCase(
            signUserSuccess,

            (_, action) =>
                initial(
                    owner(action.payload)
                )
        );


        // =================================================
        // AUTH CHECK SUCCESS
        // =================================================

        builder.addCase(
            checkAuthSuccess,

            (state, action) => {

                const next =
                    owner(action.payload);

                if (
                    !next ||

                    state.ownerId !== next
                ) {
                    return initial(next);
                }
            }
        );


        // =================================================
        // AUTHENTICATION RESET
        // =================================================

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
// Assignment boshlanganda yoki yechim yuborilganda
// avval yuklangan ma’lumotlarni yangilaydi.
//
// =========================================================

export const refreshDailyProgress =
    () => (dispatch, getState) => {

        const {
            home,
            today,
            detail,
        } = getState().studentDailyTasks;

        const jobs = [];


        if (home.status !== "idle") {

            jobs.push(
                dispatch(fetchDailyHome())
            );
        }


        if (today.status !== "idle") {

            jobs.push(
                dispatch(fetchDailyToday())
            );
        }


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
// ASSIGNMENT PROGRESS EVENTS
// =========================================================

const changed = isAnyOf(
    startAssignmentSubmission.fulfilled,

    submitAssignmentSolution.fulfilled
);


// =========================================================
// DAILY PLAN NOTIFICATION VALIDATION
// =========================================================

function publishedPlan(notice, userId) {

    if (
        notice?.content_type !== "task" ||

        notice.metadata?.event !==
            ASSIGNMENT_NOTIFICATION_EVENTS.DAILY_PLAN_PUBLISHED ||

        !normalizeNotificationResourceId(
            notice.id
        )
    ) {
        return null;
    }


    const recipient =
        notice.recipient?.id ??
        notice.recipient_id ??
        notice.recipient;


    if (
        recipient != null &&

        String(recipient) !== userId
    ) {
        return null;
    }


    return normalizeNotificationResourceId(
        notice.metadata.plan_id
    );
}


// =========================================================
// DAILY PROGRESS MIDDLEWARE
// =========================================================
//
// Handles:
//
// - Assignment started
// - Assignment submitted
// - Daily plan published
// - Duplicate notification prevention
// - Authentication session isolation
//
// =========================================================

export const dailyProgressMiddleware = store => {

    // Har bir Redux store uchun alohida cache.

    const seen = new Set();


    return next => action => {

        const before = store.getState();


        // ================================================
        // SUBMISSION PROGRESS VALIDATION
        // ================================================

        const refresh =
            changed(action) &&

            action.meta.requestId != null &&

            before.assignmentSubmissions
                ?.write
                ?.requestId === action.meta.requestId;


        // ================================================
        // CONTINUE REDUX FLOW
        // ================================================

        const result = next(action);


        const {
            studentDailyTasks: daily,
            auth,
        } = store.getState();


        // ================================================
        // SESSION RESET
        // ================================================

        if (
            !daily?.ownerId ||

            daily.ownerId !==
                before.studentDailyTasks?.ownerId ||

            signUserSuccess.match(action) ||

            resetStudentDailyTasks.match(action)
        ) {

            seen.clear();

            return result;
        }


        // ================================================
        // ASSIGNMENT PROGRESS REFRESH
        // ================================================

        if (refresh) {

            store.dispatch(
                refreshDailyProgress()
            );
        }


        // ================================================
        // REAL-TIME NOTIFICATION VALIDATION
        // ================================================

        if (
            !addNotification.match(action) ||

            !auth?.isLoggedIn ||

            auth.isLoading !== false ||

            owner(auth.user) !== daily.ownerId
        ) {
            return result;
        }


        // ================================================
        // DAILY PLAN IDENTIFICATION
        // ================================================

        const planId = publishedPlan(
            action.payload,
            daily.ownerId
        );


        // ================================================
        // DUPLICATE PROTECTION
        // ================================================

        if (
            !planId ||

            seen.has(planId)
        ) {
            return result;
        }


        seen.add(planId);


        // Cache hajmi chegaralangan.

        if (seen.size > 256) {

            seen.delete(
                seen.values().next().value
            );
        }


        // ================================================
        // REFRESH HOME DAILY TASKS
        // ================================================

        if (daily.home.status !== "idle") {

            store.dispatch(
                fetchDailyHome()
            );
        }


        // ================================================
        // REFRESH TODAY DAILY TASKS
        // ================================================

        if (daily.today.status !== "idle") {

            store.dispatch(
                fetchDailyToday()
            );
        }


        return result;
    };
};


// =========================================================
// EXPORT
// =========================================================

export default slice.reducer;