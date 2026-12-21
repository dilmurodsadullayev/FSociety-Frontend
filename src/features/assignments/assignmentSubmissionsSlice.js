// src/features/assignments/assignmentSubmissionsSlice.js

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
// FSOCIETY — ASSIGNMENT SUBMISSIONS
// =========================================================
//
// Features:
//
// - Student submission list
// - Assignment workspace
// - Private draft management
// - Draft revision validation
// - Immutable submission attempts
// - Daily task submission integration
// - Submission history
// - Review history
// - Request cancellation
// - Duplicate request protection
// - Account isolation
// - Stale response protection
// - Revision conflict handling
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

export const SUBMISSION_REQUEST_STATUS = Object.freeze({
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
} = SUBMISSION_REQUEST_STATUS;


// =========================================================
// WORKSPACE OPERATIONS
// =========================================================

export const WORKSPACE_OPERATION = Object.freeze({
    START: "start",

    SAVE: "save",

    SUBMIT: "submit",
});


// =========================================================
// REQUEST STATE FACTORY
// =========================================================

const createRequestState = () => ({
    data: null,

    status: IDLE,

    error: null,

    requestId: null,

    params: {},
});


// =========================================================
// WORKSPACE STATE FACTORY
// =========================================================

const createWorkspaceState = (slug = null) => ({
    ...createRequestState(),

    slug,
});


// =========================================================
// WRITE STATE FACTORY
// =========================================================

const createWriteState = () => ({
    status: IDLE,

    operation: null,

    slug: null,

    requestId: null,

    error: null,

    created: null,
});


// =========================================================
// INITIAL STATE FACTORY
// =========================================================

const createInitialState = (ownerId = null) => ({
    ownerId,

    list: createRequestState(),

    workspace: createWorkspaceState(),

    write: createWriteState(),

    detail: createRequestState(),

    attempts: createRequestState(),

    attempt: createRequestState(),

    reviews: createRequestState(),

    review: createRequestState(),
});


const initialState = createInitialState();


// =========================================================
// USER ID NORMALIZATION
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


// =========================================================
// USER PAYLOAD NORMALIZATION
// =========================================================

const getUserFromPayload = (payload) =>
    payload?.user ??
    payload ??
    null;


// =========================================================
// AUTHENTICATION AND ACCOUNT ISOLATION
// =========================================================

const canUseSubmissions = (state) => {
    const auth = state.auth;

    return (
        auth?.isLoggedIn === true &&

        auth?.isLoading === false &&

        getUserId(auth?.user) !== null &&

        Boolean(state.assignmentSubmissions) &&

        state.assignmentSubmissions.ownerId ===
            getUserId(auth.user)
    );
};


// =========================================================
// SLUG NORMALIZATION
// =========================================================

const getSlug = (value) => {
    try {
        return normalizeAssignmentSlug(value);
    } catch {
        return null;
    }
};


// =========================================================
// CURRENT WORKSPACE VALIDATION
// =========================================================

const isCurrentWorkspace = (
    state,
    slug
) => {
    const normalized = getSlug(slug);

    return (
        normalized !== null &&
        state.workspace.slug === normalized
    );
};


// =========================================================
// SUBMISSION ERROR NORMALIZATION
// =========================================================

const normalizeSubmissionError = (error) => {
    const normalized = getAssignmentError(error);


    // =====================================================
    // DAILY TASK VALIDATION ERROR
    // =====================================================

    const field =
        normalized.details?.daily_item_id;

    const message = Array.isArray(field)
        ? field[0]
        : field;

    if (
        normalized.status === 400 &&
        typeof message === "string" &&
        message.trim()
    ) {
        normalized.message = message.trim();
    }


    // =====================================================
    // CURRENT DRAFT REVISION
    // =====================================================

    const rawRevision =
        normalized.details?.current_revision;

    if (
        normalized.currentRevision === null &&

        typeof rawRevision === "string" &&

        /^\d+$/.test(rawRevision)
    ) {
        const revision = Number(rawRevision);

        if (
            Number.isSafeInteger(revision) &&
            revision >= 0
        ) {
            normalized.currentRevision = revision;
        }
    }

    return normalized;
};


// =========================================================
// UNIVERSAL SUBMISSION ASYNC THUNK
// =========================================================

const createSubmissionThunk = (
    type,
    request,
    extraCondition = null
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
                    normalizeSubmissionError(error)
                );
            }
        },

        {
            condition: (
                arg,
                { getState }
            ) => {
                const state = getState();

                if (!canUseSubmissions(state)) {
                    return false;
                }

                if (extraCondition) {
                    return extraCondition(
                        state.assignmentSubmissions,
                        arg
                    );
                }

                return true;
            },
        }
    );


// =========================================================
// FETCH MY SUBMISSIONS
// =========================================================

export const fetchMySubmissions =
    createSubmissionThunk(
        "assignmentSubmissions/fetchList",

        (
            params = {},
            signal
        ) =>
            AssignmentService.getMySubmissions(
                params,

                { signal }
            )
    );


// =========================================================
// FETCH MY SUBMISSION DETAIL
// =========================================================

export const fetchMySubmissionDetail =
    createSubmissionThunk(
        "assignmentSubmissions/fetchDetail",

        (
            submissionId,
            signal
        ) =>
            AssignmentService.getMySubmission(
                submissionId,

                { signal }
            )
    );


// =========================================================
// FETCH ASSIGNMENT WORKSPACE
// =========================================================

export const fetchAssignmentSubmission =
    createSubmissionThunk(
        "assignmentSubmissions/fetchWorkspace",

        (
            slug,
            signal
        ) =>
            AssignmentService.getAssignmentSubmission(
                slug,

                { signal }
            ),

        (
            state,
            slug
        ) =>
            isCurrentWorkspace(state, slug) &&

            !(
                state.write.status === LOADING &&

                state.write.slug === getSlug(slug)
            )
    );


// =========================================================
// FETCH MY ATTEMPTS
// =========================================================

export const fetchMySubmissionAttempts =
    createSubmissionThunk(
        "assignmentSubmissions/fetchAttempts",

        (
            {
                submissionId,
                params = {},
            },
            signal
        ) =>
            AssignmentService.getMyAttempts(
                submissionId,

                params,

                { signal }
            )
    );


// =========================================================
// FETCH SINGLE IMMUTABLE ATTEMPT
// =========================================================

export const fetchMySubmissionAttempt =
    createSubmissionThunk(
        "assignmentSubmissions/fetchAttempt",

        (
            {
                submissionId,
                attemptId,
            },
            signal
        ) =>
            AssignmentService.getMyAttempt(
                submissionId,

                attemptId,

                { signal }
            )
    );


// =========================================================
// FETCH MY REVIEWS
// =========================================================

export const fetchMySubmissionReviews =
    createSubmissionThunk(
        "assignmentSubmissions/fetchReviews",

        (
            {
                submissionId,
                params = {},
            },
            signal
        ) =>
            AssignmentService.getMyReviews(
                submissionId,

                params,

                { signal }
            )
    );


// =========================================================
// FETCH SINGLE ATTEMPT REVIEW
// =========================================================

export const fetchMyAttemptReview =
    createSubmissionThunk(
        "assignmentSubmissions/fetchReview",

        (
            {
                submissionId,
                attemptId,
            },
            signal
        ) =>
            AssignmentService.getMyAttemptReview(
                submissionId,

                attemptId,

                { signal }
            )
    );


// =========================================================
// WORKSPACE WRITE VALIDATION
// =========================================================
//
// Prevents:
// - Duplicate start requests
// - Duplicate draft saves
// - Submit during draft save
// - Duplicate submit clicks
//
// =========================================================

const canWriteWorkspace = (
    state,
    slug
) =>
    isCurrentWorkspace(state, slug) &&

    state.write.status !== LOADING;


// =========================================================
// START ASSIGNMENT SUBMISSION
// =========================================================

export const startAssignmentSubmission =
    createSubmissionThunk(
        "assignmentSubmissions/start",

        (
            slug,
            signal
        ) =>
            AssignmentService.startSubmission(
                slug,

                { signal }
            ),

        (
            state,
            slug
        ) =>
            canWriteWorkspace(
                state,
                slug
            )
    );


// =========================================================
// SAVE ASSIGNMENT DRAFT
// =========================================================

export const saveAssignmentDraft =
    createSubmissionThunk(
        "assignmentSubmissions/saveDraft",

        (
            {
                slug,
                draft_code,
                expected_revision,
            },
            signal
        ) =>
            AssignmentService.saveDraft(
                slug,

                {
                    draft_code,

                    expected_revision,
                },

                { signal }
            ),

        (
            state,
            arg
        ) =>
            canWriteWorkspace(
                state,
                arg?.slug
            )
    );


// =========================================================
// SUBMIT SOLUTION
// =========================================================
//
// Supports:
//
// - Regular assignment submission
// - Daily task submission
// - Revision validation
// - Student note
// - AbortController
// - Duplicate submission protection
//
// daily_item_id is passed through request options.
// The API service validates it and builds the query string.
//
// =========================================================

export const submitAssignmentSolution =
    createSubmissionThunk(
        "assignmentSubmissions/submit",

        (
            {
                slug,

                expected_revision,

                student_note = "",

                daily_item_id,
            },

            signal
        ) =>
            AssignmentService.submitSolution(
                slug,

                {
                    expected_revision,

                    student_note,
                },

                {
                    signal,

                    daily_item_id,
                }
            ),

        (
            state,
            arg
        ) =>
            canWriteWorkspace(
                state,
                arg?.slug
            )
    );


// =========================================================
// REQUEST STATE HELPERS
// =========================================================


// =========================================================
// BEGIN REQUEST
// =========================================================

const beginRequest = (
    request,
    action,
    params = {}
) => {
    request.data = null;

    request.status = LOADING;

    request.error = null;

    request.requestId =
        action.meta.requestId;

    request.params = params;
};


// =========================================================
// STALE REQUEST PROTECTION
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
    if (!isCurrentRequest(request, action)) {
        return;
    }

    request.data = action.payload;

    request.status = SUCCEEDED;

    request.error = null;

    request.requestId = null;
};


// =========================================================
// REJECTED REQUEST ERROR
// =========================================================

const getRejectedError = (action) =>
    action.payload ?? {

        status: null,

        message:
            action.error?.message ||
            "So‘rovni bajarishda xatolik yuz berdi.",

        code: null,

        details: null,

        currentRevision: null,

        currentStatus: null,

        isConflict: false,
    };


// =========================================================
// FAIL REQUEST
// =========================================================

const failRequest = (
    request,
    action
) => {
    if (!isCurrentRequest(request, action)) {
        return;
    }

    request.requestId = null;


    // Automatically cancelled read request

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


    // Failed read request

    request.status = FAILED;

    request.error = getRejectedError(action);
};


// =========================================================
// REGISTER READ REQUEST
// =========================================================

const registerReadRequest = (
    builder,
    thunk,
    stateKey,
    getParams = () => ({})
) => {

    builder

        .addCase(
            thunk.pending,

            (state, action) => {

                beginRequest(
                    state[stateKey],

                    action,

                    getParams(
                        action.meta.arg
                    )
                );
            }
        )

        .addCase(
            thunk.fulfilled,

            (state, action) => {

                completeRequest(
                    state[stateKey],

                    action
                );
            }
        )

        .addCase(
            thunk.rejected,

            (state, action) => {

                failRequest(
                    state[stateKey],

                    action
                );
            }
        );
};


// =========================================================
// WORKSPACE MUTATION HELPERS
// =========================================================


// =========================================================
// GET MUTATION SLUG
// =========================================================

const getMutationSlug = (arg) =>
    getSlug(
        typeof arg === "string"
            ? arg
            : arg?.slug
    );


// =========================================================
// BEGIN WORKSPACE WRITE
// =========================================================

const beginWorkspaceWrite = (
    state,
    action,
    operation
) => {
    const slug = getMutationSlug(
        action.meta.arg
    );


    // Initialize write state

    state.write = {
        ...createWriteState(),

        slug,

        operation,

        status: LOADING,

        requestId:
            action.meta.requestId,
    };


    // Invalidate stale workspace read

    if (isCurrentWorkspace(state, slug)) {

        state.workspace.requestId = null;

        state.workspace.error = null;

        state.workspace.status =
            state.workspace.data !== null
                ? SUCCEEDED
                : IDLE;
    }
};


// =========================================================
// INVALIDATE SUBMISSION HISTORY
// =========================================================

const invalidateHistory = (
    state,
    operation
) => {

    state.detail = createRequestState();


    // Start and submit can change the submission list.

    if (
        operation === WORKSPACE_OPERATION.START ||

        operation === WORKSPACE_OPERATION.SUBMIT
    ) {
        state.list = createRequestState();
    }


    // Submit creates an immutable attempt.

    if (
        operation === WORKSPACE_OPERATION.SUBMIT
    ) {
        state.attempts = createRequestState();

        state.attempt = createRequestState();

        state.reviews = createRequestState();

        state.review = createRequestState();
    }
};


// =========================================================
// COMPLETE WORKSPACE WRITE
// =========================================================

const completeWorkspaceWrite = (
    state,
    action,
    operation
) => {

    // Ignore stale mutation response

    if (
        state.write.requestId !==
        action.meta.requestId
    ) {
        return;
    }


    const slug = state.write.slug;

    const isSubmit =
        operation === WORKSPACE_OPERATION.SUBMIT;


    // Normalize backend response

    const submission = isSubmit
        ? action.payload?.submission
        : action.payload;


    // Complete write state

    state.write.status = SUCCEEDED;

    state.write.error = null;

    state.write.requestId = null;


    // Preserve immutable attempt creation state

    state.write.created =
        isSubmit &&
        typeof action.payload?.created === "boolean"
            ? action.payload.created
            : null;


    // Update only the current workspace

    if (isCurrentWorkspace(state, slug)) {

        state.workspace.data =
            submission ?? null;

        state.workspace.status = SUCCEEDED;

        state.workspace.error = null;

        state.workspace.requestId = null;
    }


    // Invalidate outdated history data

    invalidateHistory(
        state,
        operation
    );
};


// =========================================================
// FAIL WORKSPACE WRITE
// =========================================================

const failWorkspaceWrite = (
    state,
    action
) => {

    // Ignore stale response

    if (
        state.write.requestId !==
        action.meta.requestId
    ) {
        return;
    }

    state.write.requestId = null;

    state.write.status = FAILED;


    // Copy the error before modifying its properties.

    state.write.error = {
        ...getRejectedError(action),
    };


    // =====================================================
    // CANCELLED MUTATION
    // =====================================================

    if (
        action.meta.aborted ||
        action.payload?.isAborted
    ) {
        state.write.error = {

            status: null,

            message:
                "So‘rov bekor qilindi. Serverdagi holatni qayta tekshiring.",

            isAborted: true,

            isUncertain: true,
        };

        return;
    }


    // =====================================================
    // UNCERTAIN MUTATION RESULT
    // =====================================================

    const status =
        state.write.error.status;

    state.write.error.isUncertain =
        status === null ||
        status === 408 ||
        status >= 500;
};


// =========================================================
// REGISTER WORKSPACE WRITE
// =========================================================

const registerWorkspaceWrite = (
    builder,
    thunk,
    operation
) => {

    builder

        .addCase(
            thunk.pending,

            (state, action) => {

                beginWorkspaceWrite(
                    state,

                    action,

                    operation
                );
            }
        )

        .addCase(
            thunk.fulfilled,

            (state, action) => {

                completeWorkspaceWrite(
                    state,

                    action,

                    operation
                );
            }
        )

        .addCase(
            thunk.rejected,

            (state, action) => {

                failWorkspaceWrite(
                    state,

                    action
                );
            }
        );
};


// =========================================================
// AUTHENTICATION STATE HANDLERS
// =========================================================


// =========================================================
// RESET SESSION
// =========================================================

const resetSession = () =>
    createInitialState();


// =========================================================
// RESET FOR LOGIN
// =========================================================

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
// SYNCHRONIZE ACCOUNT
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
// ASSIGNMENT SUBMISSIONS SLICE
// =========================================================

export const assignmentSubmissionsSlice =
    createSlice({

        name: "assignmentSubmissions",

        initialState,


        // =================================================
        // REDUCERS
        // =================================================

        reducers: {

            // =============================================
            // OPEN SUBMISSION WORKSPACE
            // =============================================

            openSubmissionWorkspace: {

                prepare: (slug) => ({
                    payload:
                        normalizeAssignmentSlug(slug),
                }),

                reducer: (
                    state,
                    action
                ) => {

                    if (
                        state.workspace.slug ===
                        action.payload
                    ) {
                        return;
                    }

                    state.workspace =
                        createWorkspaceState(
                            action.payload
                        );

                    if (
                        state.write.status !== LOADING
                    ) {
                        state.write =
                            createWriteState();
                    }
                },
            },


            // =============================================
            // CLOSE SUBMISSION WORKSPACE
            // =============================================

            closeSubmissionWorkspace: (state) => {

                state.workspace =
                    createWorkspaceState();

                if (
                    state.write.status !== LOADING
                ) {
                    state.write =
                        createWriteState();
                }
            },


            // =============================================
            // CLEAR WRITE ERROR
            // =============================================

            clearSubmissionWriteError: (state) => {

                if (
                    state.write.status === LOADING
                ) {
                    return;
                }

                state.write =
                    createWriteState();
            },


            // =============================================
            // CLEAR SUBMISSION DETAIL
            // =============================================

            clearMySubmissionDetail: (state) => {

                state.detail =
                    createRequestState();
            },


            // =============================================
            // CLEAR ATTEMPTS
            // =============================================

            clearMySubmissionAttempts: (state) => {

                state.attempts =
                    createRequestState();

                state.attempt =
                    createRequestState();
            },


            // =============================================
            // CLEAR REVIEWS
            // =============================================

            clearMySubmissionReviews: (state) => {

                state.reviews =
                    createRequestState();

                state.review =
                    createRequestState();
            },


            // =============================================
            // INVALIDATE SUBMISSIONS
            // =============================================

            invalidateMySubmissions: (state) => {

                state.list =
                    createRequestState();

                state.detail =
                    createRequestState();
            },


            // =============================================
            // RESET SUBMISSION STATE
            // =============================================

            resetAssignmentSubmissions: (state) => {

                const nextState =
                    createInitialState(
                        state.ownerId
                    );

                if (
                    state.write.status === LOADING
                ) {
                    nextState.write =
                        state.write;
                }

                return nextState;
            },
        },


        // =================================================
        // EXTRA REDUCERS
        // =================================================

        extraReducers: (builder) => {

            // =============================================
            // MY SUBMISSIONS
            // =============================================

            registerReadRequest(
                builder,

                fetchMySubmissions,

                "list",

                (params = {}) => ({
                    ...params,
                })
            );


            // =============================================
            // SUBMISSION DETAIL
            // =============================================

            registerReadRequest(
                builder,

                fetchMySubmissionDetail,

                "detail",

                (submissionId) => ({
                    submissionId,
                })
            );


            // =============================================
            // SUBMISSION ATTEMPTS
            // =============================================

            registerReadRequest(
                builder,

                fetchMySubmissionAttempts,

                "attempts",

                ({
                    submissionId,
                    params = {},
                }) => ({
                    submissionId,

                    ...params,
                })
            );


            // =============================================
            // SINGLE ATTEMPT
            // =============================================

            registerReadRequest(
                builder,

                fetchMySubmissionAttempt,

                "attempt",

                ({
                    submissionId,
                    attemptId,
                }) => ({
                    submissionId,

                    attemptId,
                })
            );


            // =============================================
            // MY REVIEWS
            // =============================================

            registerReadRequest(
                builder,

                fetchMySubmissionReviews,

                "reviews",

                ({
                    submissionId,
                    params = {},
                }) => ({
                    submissionId,

                    ...params,
                })
            );


            // =============================================
            // SINGLE ATTEMPT REVIEW
            // =============================================

            registerReadRequest(
                builder,

                fetchMyAttemptReview,

                "review",

                ({
                    submissionId,
                    attemptId,
                }) => ({
                    submissionId,

                    attemptId,
                })
            );


            // =============================================
            // ASSIGNMENT WORKSPACE
            // =============================================

            builder

                .addCase(
                    fetchAssignmentSubmission.pending,

                    (state, action) => {

                        if (
                            !isCurrentWorkspace(
                                state,
                                action.meta.arg
                            )
                        ) {
                            return;
                        }

                        state.workspace.status =
                            LOADING;

                        state.workspace.error =
                            null;

                        state.workspace.requestId =
                            action.meta.requestId;
                    }
                )

                .addCase(
                    fetchAssignmentSubmission.fulfilled,

                    (state, action) => {

                        completeRequest(
                            state.workspace,

                            action
                        );
                    }
                )

                .addCase(
                    fetchAssignmentSubmission.rejected,

                    (state, action) => {

                        failRequest(
                            state.workspace,

                            action
                        );
                    }
                );


            // =============================================
            // START ASSIGNMENT SUBMISSION
            // =============================================

            registerWorkspaceWrite(
                builder,

                startAssignmentSubmission,

                WORKSPACE_OPERATION.START
            );


            // =============================================
            // SAVE ASSIGNMENT DRAFT
            // =============================================

            registerWorkspaceWrite(
                builder,

                saveAssignmentDraft,

                WORKSPACE_OPERATION.SAVE
            );


            // =============================================
            // SUBMIT REGULAR OR DAILY SOLUTION
            // =============================================

            registerWorkspaceWrite(
                builder,

                submitAssignmentSolution,

                WORKSPACE_OPERATION.SUBMIT
            );


            // =============================================
            // AUTHENTICATION LIFECYCLE
            // =============================================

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
// SLICE ACTIONS
// =========================================================

export const {
    openSubmissionWorkspace,

    closeSubmissionWorkspace,

    clearSubmissionWriteError,

    clearMySubmissionDetail,

    clearMySubmissionAttempts,

    clearMySubmissionReviews,

    invalidateMySubmissions,

    resetAssignmentSubmissions,

} = assignmentSubmissionsSlice.actions;


// =========================================================
// SELECTOR HELPERS
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);


// =========================================================
// GET PAGINATED OR ARRAY RESULTS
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
// GET RESULT COUNT
// =========================================================

const getCount = (data) => {

    if (Number.isSafeInteger(data?.count)) {
        return data.count;
    }

    return Array.isArray(data)
        ? data.length
        : 0;
};


// =========================================================
// ROOT SUBMISSION STATE
// =========================================================

export const selectAssignmentSubmissionsState = (state) =>
    state.assignmentSubmissions ?? initialState;


// =========================================================
// REQUEST STATE SELECTORS
// =========================================================

export const selectMySubmissionsState = (state) =>
    selectAssignmentSubmissionsState(state).list;


export const selectSubmissionWorkspaceState = (state) =>
    selectAssignmentSubmissionsState(state).workspace;


export const selectSubmissionWriteState = (state) =>
    selectAssignmentSubmissionsState(state).write;


export const selectMySubmissionDetailState = (state) =>
    selectAssignmentSubmissionsState(state).detail;


export const selectMySubmissionAttemptsState = (state) =>
    selectAssignmentSubmissionsState(state).attempts;


export const selectMySubmissionAttemptState = (state) =>
    selectAssignmentSubmissionsState(state).attempt;


export const selectMySubmissionReviewsState = (state) =>
    selectAssignmentSubmissionsState(state).reviews;


export const selectMyAttemptReviewState = (state) =>
    selectAssignmentSubmissionsState(state).review;


// =========================================================
// MY SUBMISSIONS SELECTORS
// =========================================================

export const selectMySubmissions = (state) =>
    getResults(
        selectMySubmissionsState(state).data
    );


export const selectMySubmissionsCount = (state) =>
    getCount(
        selectMySubmissionsState(state).data
    );


export const selectMySubmissionsNext = (state) =>
    selectMySubmissionsState(state).data?.next ??
    null;


export const selectMySubmissionsPrevious = (state) =>
    selectMySubmissionsState(state).data?.previous ??
    null;


export const selectMySubmissionsLoading = (state) =>
    selectMySubmissionsState(state).status ===
    LOADING;


export const selectMySubmissionsError = (state) =>
    selectMySubmissionsState(state).error;


// =========================================================
// WORKSPACE SELECTORS
// =========================================================

export const selectSubmissionWorkspaceSlug = (state) =>
    selectSubmissionWorkspaceState(state).slug;


export const selectSubmissionWorkspaceResponse = (state) =>
    selectSubmissionWorkspaceState(state).data;


// =========================================================
// NORMALIZED WORKSPACE SUBMISSION
// =========================================================

export const selectWorkspaceSubmission = (state) => {

    const data =
        selectSubmissionWorkspaceResponse(state);

    if (
        !data ||
        typeof data !== "object"
    ) {
        return null;
    }


    // Support wrapped and direct submission responses.

    const submission =
        Object.prototype.hasOwnProperty.call(
            data,
            "submission"
        )
            ? data.submission
            : data;


    // Validate submission data.

    if (
        !submission ||

        typeof submission !== "object" ||

        submission.id === null ||

        submission.id === undefined ||

        !Number.isSafeInteger(
            submission.draft_revision
        ) ||

        submission.draft_revision < 0
    ) {
        return null;
    }

    return submission;
};


// =========================================================
// WORKSPACE LOADING AND ERROR
// =========================================================

export const selectSubmissionWorkspaceLoading = (state) =>
    selectSubmissionWorkspaceState(state).status ===
    LOADING;


export const selectSubmissionWorkspaceError = (state) =>
    selectSubmissionWorkspaceState(state).error;


// =========================================================
// SAVED DRAFT SELECTORS
// =========================================================

export const selectSavedDraftCode = (state) =>
    selectWorkspaceSubmission(state)?.draft_code ??
    null;


export const selectSavedDraftRevision = (state) =>
    selectWorkspaceSubmission(state)?.draft_revision ??
    null;


export const selectSavedDraftUpdatedAt = (state) =>
    selectWorkspaceSubmission(state)?.draft_updated_at ??
    null;


// =========================================================
// SUBMISSION PERMISSIONS
// =========================================================

export const selectCanEditDraft = (state) =>
    selectWorkspaceSubmission(state)?.can_edit_draft ===
    true;


export const selectCanSubmitSolution = (state) =>
    selectWorkspaceSubmission(state)?.can_submit ===
    true;


// =========================================================
// WORKSPACE WRITE SELECTORS
// =========================================================

export const selectSubmissionWriting = (state) =>
    selectSubmissionWriteState(state).status ===
    LOADING;


// =========================================================
// SUBMISSION STARTING
// =========================================================

export const selectSubmissionStarting = (state) => {

    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&

        write.operation === WORKSPACE_OPERATION.START
    );
};


// =========================================================
// DRAFT SAVING
// =========================================================

export const selectSubmissionDraftSaving = (state) => {

    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&

        write.operation === WORKSPACE_OPERATION.SAVE
    );
};


// =========================================================
// SUBMISSION SENDING
// =========================================================

export const selectSubmissionSending = (state) => {

    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&

        write.operation === WORKSPACE_OPERATION.SUBMIT
    );
};


// =========================================================
// WORKSPACE WRITE ERROR
// =========================================================

export const selectSubmissionWriteError = (state) => {

    const write =
        selectSubmissionWriteState(state);

    const slug =
        selectSubmissionWorkspaceSlug(state);

    return write.slug === slug
        ? write.error
        : null;
};


// =========================================================
// REVISION CONFLICT SELECTOR
// =========================================================

export const selectSubmissionRevisionConflict = (state) => {

    const error =
        selectSubmissionWriteError(state);

    return error?.isConflict
        ? error
        : null;
};


// =========================================================
// UNCERTAIN WRITE RESULT
// =========================================================

export const selectSubmissionWriteUncertain = (state) =>
    selectSubmissionWriteError(state)?.isUncertain ===
    true;


// =========================================================
// SUBMISSION DETAIL SELECTORS
// =========================================================

export const selectMySubmissionDetail = (state) =>
    selectMySubmissionDetailState(state).data;


export const selectMySubmissionDetailLoading = (state) =>
    selectMySubmissionDetailState(state).status ===
    LOADING;


export const selectMySubmissionDetailError = (state) =>
    selectMySubmissionDetailState(state).error;


// =========================================================
// ATTEMPTS SELECTORS
// =========================================================

export const selectMySubmissionAttempts = (state) =>
    getResults(
        selectMySubmissionAttemptsState(state).data
    );


export const selectMySubmissionAttemptsCount = (state) =>
    getCount(
        selectMySubmissionAttemptsState(state).data
    );


export const selectMySubmissionAttemptsLoading = (state) =>
    selectMySubmissionAttemptsState(state).status ===
    LOADING;


export const selectMySubmissionAttemptsError = (state) =>
    selectMySubmissionAttemptsState(state).error;


// =========================================================
// SINGLE ATTEMPT SELECTORS
// =========================================================

export const selectMySubmissionAttempt = (state) =>
    selectMySubmissionAttemptState(state).data;


export const selectMySubmissionAttemptLoading = (state) =>
    selectMySubmissionAttemptState(state).status ===
    LOADING;


export const selectMySubmissionAttemptError = (state) =>
    selectMySubmissionAttemptState(state).error;


// =========================================================
// REVIEWS SELECTORS
// =========================================================

export const selectMySubmissionReviews = (state) =>
    getResults(
        selectMySubmissionReviewsState(state).data
    );


export const selectMySubmissionReviewsLoading = (state) =>
    selectMySubmissionReviewsState(state).status ===
    LOADING;


export const selectMySubmissionReviewsError = (state) =>
    selectMySubmissionReviewsState(state).error;


// =========================================================
// SINGLE REVIEW SELECTORS
// =========================================================

export const selectMyAttemptReview = (state) =>
    selectMyAttemptReviewState(state).data;


export const selectMyAttemptReviewLoading = (state) =>
    selectMyAttemptReviewState(state).status ===
    LOADING;


export const selectMyAttemptReviewError = (state) =>
    selectMyAttemptReviewState(state).error;


// =========================================================
// REVIEW NOTES SELECTOR
// =========================================================

export const selectMyAttemptReviewNotes = (state) => {

    const notes =
        selectMyAttemptReview(state)?.notes;

    return Array.isArray(notes)
        ? notes
        : EMPTY_ARRAY;
};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default assignmentSubmissionsSlice.reducer;