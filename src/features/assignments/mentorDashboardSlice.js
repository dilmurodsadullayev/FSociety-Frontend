// src/features/assignments/mentorDashboardSlice.js

import {
    createAsyncThunk,
    createSlice,
} from "@reduxjs/toolkit";

import MentorDashboardService, {
    DASHBOARD_OVERVIEW_DEFAULTS,
    DASHBOARD_MATRIX_DEFAULTS,
    normalizeDashboardOverviewParams,
    normalizeDashboardMatrixParams,
} from "../../services/assignments/mentorDashboardApi";

import {
    getAssignmentError,
} from "../../services/assignments/assignmentsApi";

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
// FSOCIETY — MENTOR DASHBOARD REDUX SLICE
// =========================================================
//
// Responsibilities:
//
// - Independent overview request state
// - Independent matrix request state
// - Request cancellation
// - Stale response protection
// - Search and filtering
// - Student pagination
// - Assignment pagination
// - Authentication state isolation
// - Mentor account isolation
//
// =========================================================


// =========================================================
// REQUEST STATUSES
// =========================================================

export const MENTOR_DASHBOARD_REQUEST_STATUS =
    Object.freeze({

        IDLE: "idle",

        LOADING: "loading",

        SUCCEEDED: "succeeded",

        FAILED: "failed",

    });


const {

    IDLE,

    LOADING,

    SUCCEEDED,

    FAILED,

} = MENTOR_DASHBOARD_REQUEST_STATUS;


// =========================================================
// EMPTY ARRAY
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);


// =========================================================
// REQUEST STATE FACTORY
// =========================================================

const createRequestState = (
    params = {}
) => ({

    data: null,

    params: {
        ...params,
    },

    status: IDLE,

    error: null,

    requestId: null,

});


// =========================================================
// INITIAL STATE FACTORY
// =========================================================

const createInitialState = (
    ownerId = null
) => ({

    ownerId,

    overview: createRequestState(

        DASHBOARD_OVERVIEW_DEFAULTS

    ),

    matrix: createRequestState(

        DASHBOARD_MATRIX_DEFAULTS

    ),

});


const initialState = createInitialState();


// =========================================================
// USER ID
// =========================================================

const getUserId = (
    user
) => {

    const id =

        user?.id ??

        user?.pk ??

        null;

    if (

        id === null ||

        id === undefined ||

        id === ""

    ) {

        return null;

    }

    return String(id);

};


// =========================================================
// AUTHENTICATION PAYLOAD
// =========================================================

const getUserFromPayload = (
    payload
) => (

    payload?.user ??

    payload ??

    null

);


// =========================================================
// MENTOR ACCESS
// =========================================================

const hasMentorAccess = (
    user
) => (

    getUserId(user) !== null &&

    user?.is_superuser === true &&

    user?.is_active !== false

);


// =========================================================
// AUTHENTICATED MENTOR ID
// =========================================================

const getAuthenticatedMentorId = (
    state
) => {

    const auth = state.auth;

    if (

        auth?.isLoggedIn !== true ||

        auth?.isLoading !== false ||

        !hasMentorAccess(auth?.user)

    ) {

        return null;

    }

    return getUserId(

        auth.user

    );

};


// =========================================================
// DASHBOARD REQUEST AUTHORIZATION
// =========================================================

const canFetchDashboard = (
    state
) => (

    Boolean(state.mentorDashboard) &&

    getAuthenticatedMentorId(state) !== null

);


// =========================================================
// SAFE REQUEST PARAMETERS
// =========================================================

const getNormalizedParams = (
    params,
    normalize
) => {

    try {

        return normalize(

            params ?? {}

        );

    } catch {

        return null;

    }

};


// =========================================================
// CREATE DASHBOARD READ THUNK
// =========================================================

const createDashboardReadThunk = (
    type,
    request,
    normalize
) => (

    createAsyncThunk(

        type,

        async (
            params,

            {
                signal,

                rejectWithValue,
            }
        ) => {

            try {

                const normalizedParams =
                    normalize(

                        params === undefined
                            ? {}
                            : params

                    );

                return await request(

                    normalizedParams,

                    {
                        signal,
                    }

                );

            } catch (error) {

                if (signal.aborted) {

                    throw error;

                }

                return rejectWithValue(

                    getAssignmentError(error)

                );

            }

        },

        {
            // =============================================
            // Authentication condition
            // =============================================

            condition: (
                _arg,

                {
                    getState,
                }
            ) => (

                canFetchDashboard(

                    getState()

                )

            ),

            // =============================================
            // Capture mentor identity before request
            // =============================================

            getPendingMeta: (
                {
                    arg,
                },

                {
                    getState,
                }
            ) => ({

                ownerId:
                    getAuthenticatedMentorId(

                        getState()

                    ),

                normalizedParams:
                    getNormalizedParams(

                        arg,

                        normalize

                    ),

            }),

        }

    )

);


// =========================================================
// FETCH DASHBOARD OVERVIEW
// =========================================================

export const fetchMentorDashboardOverview =
    createDashboardReadThunk(

        "mentorDashboard/fetchOverview",

        (
            params,
            options
        ) => (

            MentorDashboardService.getOverview(

                params,

                options

            )

        ),

        normalizeDashboardOverviewParams

    );


// =========================================================
// FETCH PROGRESS MATRIX
// =========================================================

export const fetchMentorDashboardMatrix =
    createDashboardReadThunk(

        "mentorDashboard/fetchMatrix",

        (
            params,
            options
        ) => (

            MentorDashboardService.getMatrix(

                params,

                options

            )

        ),

        normalizeDashboardMatrixParams

    );


// =========================================================
// REQUEST PARAMETER COMPARISON
// =========================================================

const hasSameParams = (
    previous,
    next
) => {

    if (
        previous === null ||
        next === null
    ) {

        return false;

    }

    return (

        JSON.stringify(previous) ===

        JSON.stringify(next)

    );

};


// =========================================================
// BEGIN REQUEST
// =========================================================

const beginRequest = (
    request,

    action
) => {

    const nextParams =

        action.meta.normalizedParams;

    // =====================================================
    // Keep previous data only when refreshing
    // the same query parameters.
    // =====================================================

    const preserveData = hasSameParams(

        request.params,

        nextParams

    );

    if (!preserveData) {

        request.data = null;

    }

    request.params = nextParams !== null

        ? {
            ...nextParams,
        }

        : null;

    request.status = LOADING;

    request.error = null;

    request.requestId =

        action.meta.requestId;

};


// =========================================================
// REQUEST ID PROTECTION
// =========================================================

const isCurrentRequest = (
    request,
    action
) => (

    request.requestId ===

    action.meta.requestId

);


// =========================================================
// COMPLETE REQUEST
// =========================================================

const completeRequest = (
    request,

    action
) => {

    if (
        !isCurrentRequest(
            request,
            action
        )
    ) {

        return;

    }

    request.data = action.payload;

    request.status = SUCCEEDED;

    request.error = null;

    request.requestId = null;

};


// =========================================================
// NORMALIZE REQUEST FAILURE
// =========================================================

const getRequestFailure = (
    action
) => (

    action.payload ??

    {
        status: null,

        message:

            action.error?.message ||

            "Dashboard ma’lumotlarini yuklashda xatolik yuz berdi.",

        isAborted: false,
    }

);


// =========================================================
// FAILED REQUEST
// =========================================================

const failRequest = (
    request,

    action
) => {

    if (
        !isCurrentRequest(
            request,
            action
        )
    ) {

        return;

    }

    request.requestId = null;

    // =====================================================
    // Request cancellation
    // =====================================================

    if (

        action.meta.aborted ||

        action.payload?.isAborted

    ) {

        request.status =

            request.data !== null

                ? SUCCEEDED

                : IDLE;

        request.error = null;

        return;

    }

    // =====================================================
    // Request failure
    // =====================================================

    request.status = FAILED;

    request.error = getRequestFailure(

        action

    );

};


// =========================================================
// AUTHORIZATION FAILURE
// =========================================================

const isAuthorizationFailure = (
    action
) => (

    action.payload?.status === 401 ||

    action.payload?.status === 403 ||

    action.payload?.isUnauthorized === true ||

    action.payload?.isForbidden === true

);


// =========================================================
// REGISTER DASHBOARD REQUEST
// =========================================================

const registerReadRequest = (
    builder,

    thunk,

    stateKey
) => {

    builder

        // =================================================
        // PENDING
        // =================================================

        .addCase(

            thunk.pending,

            (
                state,

                action
            ) => {

                const ownerId =

                    action.meta.ownerId;

                if (ownerId === null) {

                    return;

                }

                // =========================================
                // Account isolation
                // =========================================

                if (state.ownerId !== ownerId) {

                    const nextState =
                        createInitialState(

                            ownerId

                        );

                    beginRequest(

                        nextState[stateKey],

                        action

                    );

                    return nextState;

                }

                beginRequest(

                    state[stateKey],

                    action

                );

            }

        )

        // =================================================
        // FULFILLED
        // =================================================

        .addCase(

            thunk.fulfilled,

            (
                state,

                action
            ) => {

                completeRequest(

                    state[stateKey],

                    action

                );

            }

        )

        // =================================================
        // REJECTED
        // =================================================

        .addCase(

            thunk.rejected,

            (
                state,

                action
            ) => {

                const request = state[stateKey];

                if (
                    !isCurrentRequest(
                        request,
                        action
                    )
                ) {

                    return;

                }

                // =========================================
                // Clear protected data on authorization
                // failure and invalidate outstanding
                // request IDs.
                // =========================================

                if (
                    isAuthorizationFailure(
                        action
                    )
                ) {

                    const nextState =
                        createInitialState(

                            state.ownerId

                        );

                    nextState[stateKey].params =

                        request.params !== null

                            ? {
                                ...request.params,
                            }

                            : null;

                    nextState[stateKey].status =
                        FAILED;

                    nextState[stateKey].error =
                        getRequestFailure(

                            action

                        );

                    return nextState;

                }

                failRequest(

                    request,

                    action

                );

            }

        );

};


// =========================================================
// INVALIDATE REQUEST
// =========================================================

const invalidateRequest = (
    request,

    defaults
) => (

    createRequestState({

        ...defaults,

        ...(request.params ?? {}),

    })

);


// =========================================================
// CLEAR REQUEST ERROR
// =========================================================

const clearRequestError = (
    request
) => {

    request.error = null;

    if (request.status === FAILED) {

        request.status =

            request.data !== null

                ? SUCCEEDED

                : IDLE;

    }

};


// =========================================================
// AUTH SESSION RESET
// =========================================================

const resetSession = () => (

    createInitialState()

);


// =========================================================
// LOGIN SESSION
// =========================================================

const resetForLogin = (
    _state,

    action
) => {

    const user = getUserFromPayload(

        action.payload

    );

    return createInitialState(

        hasMentorAccess(user)

            ? getUserId(user)

            : null

    );

};


// =========================================================
// AUTH ACCOUNT SYNCHRONIZATION
// =========================================================

const synchronizeAccount = (
    state,

    action
) => {

    const user = getUserFromPayload(

        action.payload

    );

    // =====================================================
    // Mentor access was removed.
    // =====================================================

    if (!hasMentorAccess(user)) {

        return createInitialState();

    }

    const nextOwnerId = getUserId(

        user

    );

    // =====================================================
    // A different user has authenticated.
    // =====================================================

    if (state.ownerId !== nextOwnerId) {

        return createInitialState(

            nextOwnerId

        );

    }

    // Same account: keep existing dashboard state.

};


// =========================================================
// MENTOR DASHBOARD SLICE
// =========================================================

export const mentorDashboardSlice = createSlice({

    name: "mentorDashboard",

    initialState,

    reducers: {

        // =================================================
        // INVALIDATE OVERVIEW
        // =================================================

        invalidateMentorDashboardOverview: (
            state
        ) => {

            state.overview = invalidateRequest(

                state.overview,

                DASHBOARD_OVERVIEW_DEFAULTS

            );

        },


        // =================================================
        // INVALIDATE MATRIX
        // =================================================

        invalidateMentorDashboardMatrix: (
            state
        ) => {

            state.matrix = invalidateRequest(

                state.matrix,

                DASHBOARD_MATRIX_DEFAULTS

            );

        },


        // =================================================
        // INVALIDATE ENTIRE DASHBOARD
        // =================================================

        invalidateMentorDashboard: (
            state
        ) => {

            state.overview = invalidateRequest(

                state.overview,

                DASHBOARD_OVERVIEW_DEFAULTS

            );

            state.matrix = invalidateRequest(

                state.matrix,

                DASHBOARD_MATRIX_DEFAULTS

            );

        },


        // =================================================
        // CLEAR OVERVIEW ERROR
        // =================================================

        clearMentorDashboardOverviewError: (
            state
        ) => {

            clearRequestError(

                state.overview

            );

        },


        // =================================================
        // CLEAR MATRIX ERROR
        // =================================================

        clearMentorDashboardMatrixError: (
            state
        ) => {

            clearRequestError(

                state.matrix

            );

        },


        // =================================================
        // RESET DASHBOARD
        // =================================================

        resetMentorDashboard: (
            state
        ) => (

            createInitialState(

                state.ownerId

            )

        ),

    },


    // =====================================================
    // EXTRA REDUCERS
    // =====================================================

    extraReducers: (
        builder
    ) => {

        // =================================================
        // DASHBOARD OVERVIEW
        // =================================================

        registerReadRequest(

            builder,

            fetchMentorDashboardOverview,

            "overview"

        );

        // =================================================
        // PROGRESS MATRIX
        // =================================================

        registerReadRequest(

            builder,

            fetchMentorDashboardMatrix,

            "matrix"

        );

        // =================================================
        // AUTHENTICATION STATE
        // =================================================

        builder

            .addCase(

                signUserSuccess,

                resetForLogin

            )

            .addCase(

                checkAuthSuccess,

                synchronizeAccount

            )

            .addMatcher(

                (action) => (

                    [

                        signUserStart,

                        signUserFailure,

                        signUserFailer,

                        checkAuthFailure,

                        logoutUser,

                    ].some(

                        (actionCreator) => (

                            actionCreator.match(action)

                        )

                    )

                ),

                resetSession

            );

    },

});


// =========================================================
// ACTION EXPORTS
// =========================================================

export const {

    invalidateMentorDashboardOverview,

    invalidateMentorDashboardMatrix,

    invalidateMentorDashboard,

    clearMentorDashboardOverviewError,

    clearMentorDashboardMatrixError,

    resetMentorDashboard,

} = mentorDashboardSlice.actions;


// =========================================================
// SECURE BASE SELECTOR
// =========================================================
//
// Dashboard data is only returned when it belongs to
// the currently authenticated mentor.
//
// =========================================================

export const selectMentorDashboardState = (
    state
) => {

    const dashboard = state.mentorDashboard;

    const currentOwnerId =
        getAuthenticatedMentorId(state);

    if (

        !dashboard ||

        currentOwnerId === null ||

        dashboard.ownerId !== currentOwnerId

    ) {

        return initialState;

    }

    return dashboard;

};


// =========================================================
// OVERVIEW STATE SELECTORS
// =========================================================

export const selectMentorDashboardOverviewState = (
    state
) => (

    selectMentorDashboardState(state)
        .overview

);


export const selectMentorDashboardOverview = (
    state
) => (

    selectMentorDashboardOverviewState(state)
        .data

);


export const selectMentorDashboardOverviewStatus = (
    state
) => (

    selectMentorDashboardOverviewState(state)
        .status

);


export const selectMentorDashboardOverviewError = (
    state
) => (

    selectMentorDashboardOverviewState(state)
        .error

);


export const selectMentorDashboardOverviewParams = (
    state
) => (

    selectMentorDashboardOverviewState(state)
        .params

);


// =========================================================
// OVERVIEW LOADING SELECTORS
// =========================================================

export const selectMentorDashboardOverviewLoading = (
    state
) => (

    selectMentorDashboardOverviewStatus(state) ===

    LOADING

);


export const selectMentorDashboardOverviewInitialLoading = (
    state
) => (

    selectMentorDashboardOverviewLoading(state) &&

    selectMentorDashboardOverview(state) === null

);


export const selectMentorDashboardOverviewRefreshing = (
    state
) => (

    selectMentorDashboardOverviewLoading(state) &&

    selectMentorDashboardOverview(state) !== null

);


// =========================================================
// ASSIGNMENT STATISTICS
// =========================================================

export const selectMentorAssignmentStatistics = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.assignments ??

    null

);


// =========================================================
// STUDENT STATISTICS
// =========================================================

export const selectMentorStudentStatistics = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.students ??

    null

);


// =========================================================
// SUBMISSION STATISTICS
// =========================================================

export const selectMentorSubmissionStatistics = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.submissions ??

    null

);


// =========================================================
// REWARD STATISTICS
// =========================================================

export const selectMentorRewardStatistics = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.rewards ??

    null

);


// =========================================================
// ACTIVITY STATISTICS
// =========================================================

export const selectMentorDashboardActivity = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.activity ??

    null

);


export const selectMentorDashboardActivityResults = (
    state
) => (

    selectMentorDashboardActivity(state)
        ?.results ??

    EMPTY_ARRAY

);


// =========================================================
// REVIEW QUEUE
// =========================================================

export const selectMentorDashboardReviewQueue = (
    state
) => (

    selectMentorDashboardOverview(state)
        ?.review_queue ??

    EMPTY_ARRAY

);


// =========================================================
// MATRIX STATE SELECTORS
// =========================================================

export const selectMentorDashboardMatrixState = (
    state
) => (

    selectMentorDashboardState(state)
        .matrix

);


export const selectMentorDashboardMatrix = (
    state
) => (

    selectMentorDashboardMatrixState(state)
        .data

);


export const selectMentorDashboardMatrixStatus = (
    state
) => (

    selectMentorDashboardMatrixState(state)
        .status

);


export const selectMentorDashboardMatrixError = (
    state
) => (

    selectMentorDashboardMatrixState(state)
        .error

);


export const selectMentorDashboardMatrixParams = (
    state
) => (

    selectMentorDashboardMatrixState(state)
        .params

);


// =========================================================
// MATRIX LOADING SELECTORS
// =========================================================

export const selectMentorDashboardMatrixLoading = (
    state
) => (

    selectMentorDashboardMatrixStatus(state) ===

    LOADING

);


export const selectMentorDashboardMatrixInitialLoading = (
    state
) => (

    selectMentorDashboardMatrixLoading(state) &&

    selectMentorDashboardMatrix(state) === null

);


export const selectMentorDashboardMatrixRefreshing = (
    state
) => (

    selectMentorDashboardMatrixLoading(state) &&

    selectMentorDashboardMatrix(state) !== null

);


// =========================================================
// MATRIX ASSIGNMENT COLUMNS
// =========================================================

export const selectMentorDashboardMatrixAssignments = (
    state
) => (

    selectMentorDashboardMatrix(state)
        ?.assignments ??

    EMPTY_ARRAY

);


// =========================================================
// MATRIX STUDENT ROWS
// =========================================================

export const selectMentorDashboardMatrixStudents = (
    state
) => (

    selectMentorDashboardMatrix(state)
        ?.students ??

    EMPTY_ARRAY

);


// =========================================================
// ASSIGNMENT PAGINATION
// =========================================================

export const selectMentorDashboardAssignmentPagination = (
    state
) => (

    selectMentorDashboardMatrix(state)
        ?.assignment_pagination ??

    null

);


// =========================================================
// STUDENT PAGINATION
// =========================================================

export const selectMentorDashboardStudentPagination = (
    state
) => (

    selectMentorDashboardMatrix(state)
        ?.student_pagination ??

    null

);


// =========================================================
// MATRIX FILTERS
// =========================================================

export const selectMentorDashboardMatrixFilters = (
    state
) => (

    selectMentorDashboardMatrix(state)
        ?.filters ??

    null

);


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default mentorDashboardSlice.reducer;