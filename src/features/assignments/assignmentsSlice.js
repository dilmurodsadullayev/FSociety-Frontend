// src/features/assignments.js

import {
    createAsyncThunk,
    createSlice,
} from "@reduxjs/toolkit";

import AssignmentService, {
    getAssignmentError,
    normalizeAssignmentSlug,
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
// FSOCIETY — ASSIGNMENTS REDUX SLICE
// =========================================================
//
// Responsibilities:
//
// - Assignment catalog
// - Assignment detail
// - Assignment topics
// - Programming languages
// - Independent request states
// - Pagination
// - Request cancellation
// - Stale response protection
// - Authentication state isolation
//
// Submission and mentor review state are handled
// separately.
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

export const ASSIGNMENT_REQUEST_STATUS = Object.freeze({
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
} = ASSIGNMENT_REQUEST_STATUS;


// =========================================================
// STATE FACTORIES
// =========================================================

const createRequestState = () => ({
    data: null,

    status: IDLE,

    error: null,

    requestId: null,
});

const createInitialState = (
    ownerId = null
) => ({
    ownerId,

    // Assignment catalog

    list: {
        ...createRequestState(),

        params: {},
    },

    // Selected assignment detail

    detail: {
        ...createRequestState(),

        slug: null,
    },

    // Reference catalogs

    topics: createRequestState(),

    languages: createRequestState(),
});

const initialState = createInitialState();


// =========================================================
// AUTHENTICATION HELPERS
// =========================================================

const getUserId = (user) => {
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

const getUserFromPayload = (payload) =>
    payload?.user ??
    payload ??
    null;

const canFetchAssignments = (state) => {
    const auth = state.auth;

    return (
        auth?.isLoggedIn === true &&
        auth?.isLoading === false &&
        getUserId(auth?.user) !== null
    );
};


// =========================================================
// CREATE AUTHENTICATED READ THUNK
// =========================================================
//
// All assignment endpoints require authentication.
//
// Each thunk:
//
// - Reuses the existing Axios client.
// - Passes the AbortSignal.
// - Returns backend JSON.
// - Normalizes serializable errors.
//
// =========================================================

const createAssignmentReadThunk = (
    type,
    request
) =>
    createAsyncThunk(
        type,

        async (
            arg,
            {
                signal,
                rejectWithValue,
            }
        ) => {
            try {
                return await request(
                    arg,
                    signal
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
            condition: (
                _arg,
                { getState }
            ) => {
                const state = getState();

                return (
                    Boolean(state.assignments) &&
                    canFetchAssignments(state)
                );
            },
        }
    );


// =========================================================
// FETCH ASSIGNMENT CATALOG
// =========================================================

export const fetchAssignments =
    createAssignmentReadThunk(
        "assignments/fetchAssignments",

        (
            params = {},
            signal
        ) =>
            AssignmentService.getAssignments(
                params,
                { signal }
            )
    );


// =========================================================
// FETCH ASSIGNMENT DETAIL
// =========================================================

export const fetchAssignmentDetail =
    createAssignmentReadThunk(
        "assignments/fetchAssignmentDetail",

        (
            slug,
            signal
        ) =>
            AssignmentService.getAssignment(
                normalizeAssignmentSlug(slug),
                { signal }
            )
    );


// =========================================================
// FETCH TOPICS
// =========================================================

export const fetchAssignmentTopics =
    createAssignmentReadThunk(
        "assignments/fetchTopics",

        (
            params = {},
            signal
        ) =>
            AssignmentService.getTopics(
                params,
                { signal }
            )
    );


// =========================================================
// FETCH LANGUAGES
// =========================================================

export const fetchAssignmentLanguages =
    createAssignmentReadThunk(
        "assignments/fetchLanguages",

        (
            params = {},
            signal
        ) =>
            AssignmentService.getLanguages(
                params,
                { signal }
            )
    );


// =========================================================
// REQUEST REDUCER HELPERS
// =========================================================

const beginRequest = (
    request,
    action
) => {
    request.data = null;

    request.status = LOADING;

    request.error = null;

    request.requestId =
        action.meta.requestId;
};


// =========================================================
// REQUEST ID VALIDATION
// =========================================================
//
// If a newer request was started, the older response
// must not overwrite its results.
//
// The same protection prevents late responses from
// previous authenticated sessions entering the store.
//
// =========================================================

const isCurrentRequest = (
    request,
    action
) =>
    request.requestId ===
    action.meta.requestId;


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

    request.status = FAILED;

    request.error =
        action.payload ??
        {
            status: null,

            message:
                action.error?.message ||
                "Ma’lumotlarni yuklashda xatolik yuz berdi.",
        };
};


// =========================================================
// REGISTER READ REQUEST REDUCERS
// =========================================================

const registerReadRequest = (
    builder,
    thunk,
    stateKey,
    onPending
) => {
    builder
        .addCase(
            thunk.pending,
            (
                state,
                action
            ) => {
                const request = state[stateKey];

                beginRequest(
                    request,
                    action
                );

                if (onPending) {
                    onPending(
                        request,
                        action
                    );
                }
            }
        )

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

        .addCase(
            thunk.rejected,
            (
                state,
                action
            ) => {
                failRequest(
                    state[stateKey],
                    action
                );
            }
        );
};


// =========================================================
// AUTH SESSION RESET HELPERS
// =========================================================

const resetSession = () =>
    createInitialState();

const resetForLogin = (
    _state,
    action
) =>
    createInitialState(
        getUserId(
            getUserFromPayload(
                action.payload
            )
        )
    );


// =========================================================
// AUTH REFRESH
// =========================================================
//
// A normal user data refresh must not clear the
// assignment catalog.
//
// A different authenticated account must always
// receive a fresh assignment state.
//
// =========================================================

const synchronizeAccount = (
    state,
    action
) => {
    const nextOwnerId = getUserId(
        getUserFromPayload(
            action.payload
        )
    );

    if (
        nextOwnerId === null ||
        state.ownerId !== nextOwnerId
    ) {
        return createInitialState(
            nextOwnerId
        );
    }
};


// =========================================================
// ASSIGNMENTS SLICE
// =========================================================

export const assignmentsSlice = createSlice({
    name: "assignments",

    initialState,

    reducers: {

        // =================================================
        // CLEAR ASSIGNMENT DETAIL
        // =================================================

        clearAssignmentDetail: (state) => {
            state.detail = {
                ...createRequestState(),

                slug: null,
            };
        },


        // =================================================
        // INVALIDATE ASSIGNMENT CATALOG
        // =================================================
        //
        // Used after assignment creation, publication,
        // closure or relevant notification events.
        //
        // Invalidates previous request IDs as well.
        //
        // =================================================

        invalidateAssignments: (state) => {
            state.list = {
                ...createRequestState(),

                params: {
                    ...state.list.params,
                },
            };
        },


        // =================================================
        // CLEAR CATALOG ERROR
        // =================================================

        clearAssignmentsError: (state) => {
            state.list.error = null;

            if (state.list.status === FAILED) {
                state.list.status =
                    state.list.data !== null
                        ? SUCCEEDED
                        : IDLE;
            }
        },


        // =================================================
        // CLEAR DETAIL ERROR
        // =================================================

        clearAssignmentDetailError: (state) => {
            state.detail.error = null;

            if (state.detail.status === FAILED) {
                state.detail.status =
                    state.detail.data !== null
                        ? SUCCEEDED
                        : IDLE;
            }
        },


        // =================================================
        // RESET ASSIGNMENT STATE
        // =================================================

        resetAssignments: (state) =>
            createInitialState(
                state.ownerId
            ),
    },

    extraReducers: (builder) => {

        // =================================================
        // ASSIGNMENT CATALOG
        // =================================================

        registerReadRequest(
            builder,
            fetchAssignments,
            "list",

            (
                request,
                action
            ) => {
                request.params = {
                    ...(action.meta.arg ?? {}),
                };
            }
        );


        // =================================================
        // ASSIGNMENT DETAIL
        // =================================================

        registerReadRequest(
            builder,
            fetchAssignmentDetail,
            "detail",

            (
                request,
                action
            ) => {
                request.slug =
                    typeof action.meta.arg === "string"
                        ? action.meta.arg.trim()
                        : null;
            }
        );


        // =================================================
        // ASSIGNMENT TOPICS
        // =================================================

        registerReadRequest(
            builder,
            fetchAssignmentTopics,
            "topics"
        );


        // =================================================
        // PROGRAMMING LANGUAGES
        // =================================================

        registerReadRequest(
            builder,
            fetchAssignmentLanguages,
            "languages"
        );


        // =================================================
        // AUTHENTICATION ISOLATION
        // =================================================

        builder

            .addCase(
                signUserStart,
                resetSession
            )

            .addCase(
                signUserSuccess,
                resetForLogin
            )

            .addCase(
                checkAuthSuccess,
                synchronizeAccount
            )

            .addCase(
                signUserFailure,
                resetSession
            )

            .addCase(
                signUserFailer,
                resetSession
            )

            .addCase(
                checkAuthFailure,
                resetSession
            )

            .addCase(
                logoutUser,
                resetSession
            );
    },
});


// =========================================================
// EXPORT ACTIONS
// =========================================================

export const {
    clearAssignmentDetail,

    invalidateAssignments,

    clearAssignmentsError,

    clearAssignmentDetailError,

    resetAssignments,
} = assignmentsSlice.actions;


// =========================================================
// BASE SELECTORS
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);

export const selectAssignmentsState = (state) =>
    state.assignments ?? initialState;

export const selectAssignmentListState = (state) =>
    selectAssignmentsState(state).list;

export const selectAssignmentDetailState = (state) =>
    selectAssignmentsState(state).detail;

export const selectAssignmentTopicsState = (state) =>
    selectAssignmentsState(state).topics;

export const selectAssignmentLanguagesState = (state) =>
    selectAssignmentsState(state).languages;


// =========================================================
// LIST RESPONSE HELPERS
// =========================================================
//
// Supports DRF paginated responses and unpaginated
// catalog responses.
//
// Never invent resource objects or reward information.
//
// =========================================================

const getResults = (data) => {
    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.results)) {
        return data.results;
    }

    return EMPTY_ARRAY;
};


// =========================================================
// ASSIGNMENT CATALOG SELECTORS
// =========================================================

export const selectAssignments = (state) =>
    getResults(
        selectAssignmentListState(state).data
    );

export const selectAssignmentsCount = (state) => {
    const data =
        selectAssignmentListState(state).data;

    if (Number.isSafeInteger(data?.count)) {
        return data.count;
    }

    return Array.isArray(data)
        ? data.length
        : 0;
};

export const selectAssignmentsNext = (state) =>
    selectAssignmentListState(state).data?.next ??
    null;

export const selectAssignmentsPrevious = (state) =>
    selectAssignmentListState(state).data?.previous ??
    null;

export const selectAssignmentsParams = (state) =>
    selectAssignmentListState(state).params;

export const selectAssignmentsLoading = (state) =>
    selectAssignmentListState(state).status ===
    LOADING;

export const selectAssignmentsError = (state) =>
    selectAssignmentListState(state).error;

export const selectAssignmentsLoaded = (state) =>
    selectAssignmentListState(state).status ===
    SUCCEEDED;


// =========================================================
// ASSIGNMENT DETAIL SELECTORS
// =========================================================

export const selectAssignmentDetail = (state) =>
    selectAssignmentDetailState(state).data;

export const selectAssignmentDetailSlug = (state) =>
    selectAssignmentDetailState(state).slug;

export const selectAssignmentDetailLoading = (state) =>
    selectAssignmentDetailState(state).status ===
    LOADING;

export const selectAssignmentDetailError = (state) =>
    selectAssignmentDetailState(state).error;

export const selectAssignmentDetailLoaded = (state) =>
    selectAssignmentDetailState(state).status ===
    SUCCEEDED;


// =========================================================
// TOPIC SELECTORS
// =========================================================

export const selectAssignmentTopics = (state) =>
    getResults(
        selectAssignmentTopicsState(state).data
    );

export const selectAssignmentTopicsLoading = (state) =>
    selectAssignmentTopicsState(state).status ===
    LOADING;

export const selectAssignmentTopicsError = (state) =>
    selectAssignmentTopicsState(state).error;


// =========================================================
// LANGUAGE SELECTORS
// =========================================================

export const selectAssignmentLanguages = (state) =>
    getResults(
        selectAssignmentLanguagesState(state).data
    );

export const selectAssignmentLanguagesLoading = (state) =>
    selectAssignmentLanguagesState(state).status ===
    LOADING;

export const selectAssignmentLanguagesError = (state) =>
    selectAssignmentLanguagesState(state).error;


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default assignmentsSlice.reducer;