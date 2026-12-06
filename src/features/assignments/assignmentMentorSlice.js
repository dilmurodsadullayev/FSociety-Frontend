// src/features/assignments/assignmentMentorSlice.js

import {
    createAsyncThunk,
    createSlice,
} from "@reduxjs/toolkit";

import AssignmentService, {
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
// FSOCIETY — ASSIGNMENT MENTOR SLICE
// =========================================================
//
// Responsibilities:
//
// - Create assignments
// - Update assignment drafts
// - Publish assignments
// - Close assignments
// - Archive assignments
// - Mentor submission queue
// - Submission details
// - Immutable attempt history
// - Submitted source code
// - Review history
// - General and line-level feedback
// - Start review
// - Finalize review
// - Prevent concurrent mutations
// - Ignore stale responses
// - Clear private data on account changes
//
// Backend authorization remains the source of truth.
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

export const MENTOR_REQUEST_STATUS = Object.freeze({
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
} = MENTOR_REQUEST_STATUS;


// =========================================================
// MENTOR MUTATION OPERATIONS
// =========================================================

export const MENTOR_OPERATION = Object.freeze({
    CREATE: "create",
    UPDATE: "update",
    PUBLISH: "publish",
    CLOSE: "close",
    ARCHIVE: "archive",
    START_REVIEW: "start_review",
    FINALIZE_REVIEW: "finalize_review",
});


// =========================================================
// STATE FACTORIES
// =========================================================

const createRequestState = () => ({
    data: null,
    status: IDLE,
    error: null,
    requestId: null,
    params: {},
});

const createMutationState = () => ({
    data: null,
    status: IDLE,
    operation: null,
    error: null,
    requestId: null,
});


// =========================================================
// INITIAL STATE
// =========================================================

const createInitialState = (ownerId = null) => ({
    ownerId,

    // Mentor dashboard queue.

    queue: createRequestState(),

    // Selected student submission.

    detail: createRequestState(),

    // Immutable submission history.

    attempts: createRequestState(),

    // Selected source code snapshot.

    attempt: createRequestState(),

    // Review history.

    reviews: createRequestState(),

    // Selected review.

    review: createRequestState(),

    // Shared mutation state.

    mutation: createMutationState(),
});

const initialState = createInitialState();


// =========================================================
// AUTHENTICATION HELPERS
// =========================================================

const getUserId = (user) => {
    const id = user?.id ?? user?.pk ?? null;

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
    payload?.user ?? payload ?? null;


// =========================================================
// AUTHENTICATED SESSION VALIDATION
// =========================================================
//
// Mentor authorization is checked by the backend.
//
// Do not depend on an is_superuser property unless
// the authentication API explicitly exposes it.
//
// =========================================================

const canUseMentorAPI = (state) => {
    const auth = state.auth;
    const mentor = state.assignmentMentor;

    const userId = getUserId(auth?.user);

    return (
        auth?.isLoggedIn === true &&
        auth?.isLoading === false &&
        userId !== null &&
        Boolean(mentor) &&
        mentor.ownerId === userId
    );
};


// =========================================================
// GENERIC MENTOR THUNK
// =========================================================

const createMentorThunk = (
    type,
    request,
    { mutation = false } = {}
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

                if (!canUseMentorAPI(state)) {
                    return false;
                }

                // Prevent simultaneous mentor writes.

                if (
                    mutation &&
                    state.assignmentMentor.mutation.status ===
                        LOADING
                ) {
                    return false;
                }

                return true;
            },
        }
    );


// =========================================================
// ASSIGNMENT LIFECYCLE THUNKS
// =========================================================


// =========================================================
// 01. CREATE ASSIGNMENT
// =========================================================

export const createMentorAssignment =
    createMentorThunk(
        "assignmentMentor/createAssignment",

        (data, signal) =>
            AssignmentService.createAssignment(
                data,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// 02. UPDATE ASSIGNMENT
// =========================================================

export const updateMentorAssignment =
    createMentorThunk(
        "assignmentMentor/updateAssignment",

        (
            { slug, data },
            signal
        ) =>
            AssignmentService.updateAssignment(
                slug,
                data,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// 03. PUBLISH ASSIGNMENT
// =========================================================

export const publishMentorAssignment =
    createMentorThunk(
        "assignmentMentor/publishAssignment",

        (slug, signal) =>
            AssignmentService.publishAssignment(
                slug,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// 04. CLOSE ASSIGNMENT
// =========================================================

export const closeMentorAssignment =
    createMentorThunk(
        "assignmentMentor/closeAssignment",

        (slug, signal) =>
            AssignmentService.closeAssignment(
                slug,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// 05. ARCHIVE ASSIGNMENT
// =========================================================

export const archiveMentorAssignment =
    createMentorThunk(
        "assignmentMentor/archiveAssignment",

        (slug, signal) =>
            AssignmentService.archiveAssignment(
                slug,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// MENTOR SUBMISSION READ THUNKS
// =========================================================


// =========================================================
// 06. FETCH MENTOR SUBMISSION QUEUE
// =========================================================

export const fetchMentorSubmissions =
    createMentorThunk(
        "assignmentMentor/fetchSubmissions",

        (params = {}, signal) =>
            AssignmentService.getMentorSubmissions(
                params,
                { signal }
            )
    );


// =========================================================
// 07. FETCH SUBMISSION DETAIL
// =========================================================

export const fetchMentorSubmissionDetail =
    createMentorThunk(
        "assignmentMentor/fetchSubmissionDetail",

        (submissionId, signal) =>
            AssignmentService.getMentorSubmission(
                submissionId,
                { signal }
            )
    );


// =========================================================
// 08. FETCH ATTEMPT HISTORY
// =========================================================

export const fetchMentorSubmissionAttempts =
    createMentorThunk(
        "assignmentMentor/fetchAttempts",

        (
            {
                submissionId,
                params = {},
            },
            signal
        ) =>
            AssignmentService.getMentorAttempts(
                submissionId,
                params,
                { signal }
            )
    );


// =========================================================
// 09. FETCH IMMUTABLE ATTEMPT DETAIL
// =========================================================

export const fetchMentorSubmissionAttempt =
    createMentorThunk(
        "assignmentMentor/fetchAttempt",

        (
            {
                submissionId,
                attemptId,
            },
            signal
        ) =>
            AssignmentService.getMentorAttempt(
                submissionId,
                attemptId,
                { signal }
            )
    );


// =========================================================
// 10. FETCH REVIEW HISTORY
// =========================================================

export const fetchMentorSubmissionReviews =
    createMentorThunk(
        "assignmentMentor/fetchReviews",

        (
            {
                submissionId,
                params = {},
            },
            signal
        ) =>
            AssignmentService.getMentorReviews(
                submissionId,
                params,
                { signal }
            )
    );


// =========================================================
// 11. FETCH ATTEMPT REVIEW
// =========================================================

export const fetchMentorAttemptReview =
    createMentorThunk(
        "assignmentMentor/fetchReview",

        (
            {
                submissionId,
                attemptId,
            },
            signal
        ) =>
            AssignmentService.getMentorAttemptReview(
                submissionId,
                attemptId,
                { signal }
            )
    );


// =========================================================
// MENTOR REVIEW WRITE THUNKS
// =========================================================


// =========================================================
// 12. START REVIEW
// =========================================================

export const startMentorReview =
    createMentorThunk(
        "assignmentMentor/startReview",

        (
            {
                submissionId,
                attemptId,
            },
            signal
        ) =>
            AssignmentService.startReview(
                submissionId,
                attemptId,
                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// 13. FINALIZE REVIEW
// =========================================================

export const finalizeMentorReview =
    createMentorThunk(
        "assignmentMentor/finalizeReview",

        (
            {
                submissionId,
                attemptId,
                score,
                decision,
                feedback = "",
                notes = [],
            },
            signal
        ) =>
            AssignmentService.finalizeReview(
                submissionId,
                attemptId,

                {
                    score,
                    decision,
                    feedback,
                    notes,
                },

                { signal }
            ),

        { mutation: true }
    );


// =========================================================
// REQUEST REDUCER HELPERS
// =========================================================

const isCurrentRequest = (
    request,
    action
) =>
    request.requestId ===
    action.meta.requestId;


// =========================================================
// BEGIN READ REQUEST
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
// COMPLETE READ REQUEST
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
// NORMALIZE REJECTED ACTION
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
// FAILED READ REQUEST
// =========================================================

const failRequest = (
    request,
    action
) => {
    if (!isCurrentRequest(request, action)) {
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

    request.error = getRejectedError(action);
};


// =========================================================
// REGISTER GENERIC READ REDUCERS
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
                    getParams(action.meta.arg)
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
// INVALIDATE MENTOR QUEUE
// =========================================================

const invalidateQueue = (state) => {
    const params = {
        ...state.queue.params,
    };

    state.queue = {
        ...createRequestState(),
        params,
    };
};


// =========================================================
// INVALIDATE REVIEW DATA
// =========================================================
//
// Submitted source code remains immutable.
//
// Keep the selected attempt and attempt history,
// but refresh mutable submission status and review data.
//
// =========================================================

const invalidateReviewData = (state) => {
    invalidateQueue(state);

    state.detail = createRequestState();

    state.reviews = createRequestState();

    state.review = createRequestState();
};


// =========================================================
// BEGIN MUTATION
// =========================================================

const beginMutation = (
    state,
    action,
    operation
) => {
    state.mutation = {
        ...createMutationState(),

        status: LOADING,

        operation,

        requestId: action.meta.requestId,
    };
};


// =========================================================
// COMPLETE MUTATION
// =========================================================

const completeMutation = (
    state,
    action,
    operation
) => {
    if (
        !isCurrentRequest(
            state.mutation,
            action
        )
    ) {
        return;
    }

    state.mutation.status = SUCCEEDED;

    state.mutation.data = action.payload;

    state.mutation.error = null;

    state.mutation.requestId = null;

    if (
        operation === MENTOR_OPERATION.START_REVIEW ||
        operation === MENTOR_OPERATION.FINALIZE_REVIEW
    ) {
        invalidateReviewData(state);
    } else {
        invalidateQueue(state);
    }
};


// =========================================================
// FAILED MUTATION
// =========================================================
//
// A timeout or aborted request does not guarantee
// that the backend transaction was rolled back.
//
// Reconcile server state before retrying uncertain
// write operations.
//
// =========================================================

const failMutation = (
    state,
    action
) => {
    if (
        !isCurrentRequest(
            state.mutation,
            action
        )
    ) {
        return;
    }

    state.mutation.requestId = null;

    state.mutation.status = FAILED;

    state.mutation.data = null;

    if (
        action.meta.aborted ||
        action.payload?.isAborted
    ) {
        state.mutation.error = {
            status: null,

            message:
                "So‘rov bekor qilindi. Serverdagi holatni qayta tekshiring.",

            isAborted: true,

            isUncertain: true,
        };

        return;
    }

    const error = getRejectedError(action);

    state.mutation.error = {
        ...error,

        isUncertain:
            error.status === null ||
            error.status >= 500,
    };
};


// =========================================================
// REGISTER MUTATION REDUCERS
// =========================================================

const registerMutation = (
    builder,
    thunk,
    operation
) => {
    builder

        .addCase(
            thunk.pending,
            (state, action) => {
                beginMutation(
                    state,
                    action,
                    operation
                );
            }
        )

        .addCase(
            thunk.fulfilled,
            (state, action) => {
                completeMutation(
                    state,
                    action,
                    operation
                );
            }
        )

        .addCase(
            thunk.rejected,
            (state, action) => {
                failMutation(
                    state,
                    action
                );
            }
        );
};


// =========================================================
// AUTHENTICATION SESSION RESET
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
// ASSIGNMENT MENTOR SLICE
// =========================================================

export const assignmentMentorSlice = createSlice({
    name: "assignmentMentor",

    initialState,

    reducers: {

        // =================================================
        // INVALIDATE MENTOR SUBMISSION QUEUE
        // =================================================

        invalidateMentorSubmissions: (state) => {
            invalidateQueue(state);
        },


        // =================================================
        // CLEAR SELECTED SUBMISSION
        // =================================================

        clearMentorSubmissionDetail: (state) => {
            state.detail = createRequestState();
        },


        // =================================================
        // CLEAR ATTEMPT HISTORY
        // =================================================

        clearMentorSubmissionAttempts: (state) => {
            state.attempts = createRequestState();

            state.attempt = createRequestState();
        },


        // =================================================
        // CLEAR REVIEW HISTORY
        // =================================================

        clearMentorSubmissionReviews: (state) => {
            state.reviews = createRequestState();

            state.review = createRequestState();
        },


        // =================================================
        // CLEAR MENTOR WORKSPACE
        // =================================================

        clearMentorWorkspace: (state) => {
            state.detail = createRequestState();

            state.attempts = createRequestState();

            state.attempt = createRequestState();

            state.reviews = createRequestState();

            state.review = createRequestState();

            // Preserve an active write lock.

            if (
                state.mutation.status !== LOADING
            ) {
                state.mutation =
                    createMutationState();
            }
        },


        // =================================================
        // CLEAR MUTATION RESULT OR ERROR
        // =================================================

        clearMentorMutation: (state) => {
            if (
                state.mutation.status === LOADING
            ) {
                return;
            }

            state.mutation =
                createMutationState();
        },


        // =================================================
        // RESET MENTOR CACHE
        // =================================================

        resetAssignmentMentor: (state) => {
            const nextState =
                createInitialState(
                    state.ownerId
                );

            if (
                state.mutation.status === LOADING
            ) {
                nextState.mutation =
                    state.mutation;
            }

            return nextState;
        },
    },


    extraReducers: (builder) => {

        // =================================================
        // MENTOR SUBMISSION QUEUE
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorSubmissions,

            "queue",

            (params = {}) => ({
                ...params,
            })
        );


        // =================================================
        // SUBMISSION DETAIL
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorSubmissionDetail,

            "detail",

            (submissionId) => ({
                submissionId,
            })
        );


        // =================================================
        // ATTEMPT HISTORY
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorSubmissionAttempts,

            "attempts",

            (arg) => ({
                ...arg?.params,

                submissionId: arg?.submissionId,
            })
        );


        // =================================================
        // ATTEMPT DETAIL
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorSubmissionAttempt,

            "attempt",

            (arg) => ({
                submissionId: arg?.submissionId,

                attemptId: arg?.attemptId,
            })
        );


        // =================================================
        // REVIEW HISTORY
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorSubmissionReviews,

            "reviews",

            (arg) => ({
                ...arg?.params,

                submissionId: arg?.submissionId,
            })
        );


        // =================================================
        // REVIEW DETAIL
        // =================================================

        registerReadRequest(
            builder,

            fetchMentorAttemptReview,

            "review",

            (arg) => ({
                submissionId: arg?.submissionId,

                attemptId: arg?.attemptId,
            })
        );


        // =================================================
        // CREATE ASSIGNMENT
        // =================================================

        registerMutation(
            builder,

            createMentorAssignment,

            MENTOR_OPERATION.CREATE
        );


        // =================================================
        // UPDATE ASSIGNMENT
        // =================================================

        registerMutation(
            builder,

            updateMentorAssignment,

            MENTOR_OPERATION.UPDATE
        );


        // =================================================
        // PUBLISH ASSIGNMENT
        // =================================================

        registerMutation(
            builder,

            publishMentorAssignment,

            MENTOR_OPERATION.PUBLISH
        );


        // =================================================
        // CLOSE ASSIGNMENT
        // =================================================

        registerMutation(
            builder,

            closeMentorAssignment,

            MENTOR_OPERATION.CLOSE
        );


        // =================================================
        // ARCHIVE ASSIGNMENT
        // =================================================

        registerMutation(
            builder,

            archiveMentorAssignment,

            MENTOR_OPERATION.ARCHIVE
        );


        // =================================================
        // START REVIEW
        // =================================================

        registerMutation(
            builder,

            startMentorReview,

            MENTOR_OPERATION.START_REVIEW
        );


        // =================================================
        // FINALIZE REVIEW
        // =================================================

        registerMutation(
            builder,

            finalizeMentorReview,

            MENTOR_OPERATION.FINALIZE_REVIEW
        );


        // =================================================
        // AUTHENTICATION SESSION ISOLATION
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
    invalidateMentorSubmissions,

    clearMentorSubmissionDetail,

    clearMentorSubmissionAttempts,

    clearMentorSubmissionReviews,

    clearMentorWorkspace,

    clearMentorMutation,

    resetAssignmentMentor,
} = assignmentMentorSlice.actions;


// =========================================================
// SELECTOR HELPERS
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);

const getResults = (data) => {
    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.results)) {
        return data.results;
    }

    return EMPTY_ARRAY;
};

const getCount = (data) => {
    if (Number.isSafeInteger(data?.count)) {
        return data.count;
    }

    return Array.isArray(data)
        ? data.length
        : 0;
};


// =========================================================
// BASE SELECTORS
// =========================================================

export const selectAssignmentMentorState = (state) =>
    state.assignmentMentor ?? initialState;

export const selectMentorQueueState = (state) =>
    selectAssignmentMentorState(state).queue;

export const selectMentorSubmissionDetailState = (state) =>
    selectAssignmentMentorState(state).detail;

export const selectMentorSubmissionAttemptsState = (state) =>
    selectAssignmentMentorState(state).attempts;

export const selectMentorSubmissionAttemptState = (state) =>
    selectAssignmentMentorState(state).attempt;

export const selectMentorSubmissionReviewsState = (state) =>
    selectAssignmentMentorState(state).reviews;

export const selectMentorAttemptReviewState = (state) =>
    selectAssignmentMentorState(state).review;

export const selectMentorMutationState = (state) =>
    selectAssignmentMentorState(state).mutation;


// =========================================================
// MENTOR QUEUE SELECTORS
// =========================================================

export const selectMentorSubmissions = (state) =>
    getResults(
        selectMentorQueueState(state).data
    );

export const selectMentorSubmissionsCount = (state) =>
    getCount(
        selectMentorQueueState(state).data
    );

export const selectMentorSubmissionsNext = (state) =>
    selectMentorQueueState(state).data?.next ??
    null;

export const selectMentorSubmissionsPrevious = (state) =>
    selectMentorQueueState(state).data?.previous ??
    null;

export const selectMentorSubmissionsParams = (state) =>
    selectMentorQueueState(state).params;

export const selectMentorSubmissionsLoading = (state) =>
    selectMentorQueueState(state).status === LOADING;

export const selectMentorSubmissionsLoaded = (state) =>
    selectMentorQueueState(state).status === SUCCEEDED;

export const selectMentorSubmissionsError = (state) =>
    selectMentorQueueState(state).error;


// =========================================================
// MENTOR SUBMISSION DETAIL SELECTORS
// =========================================================

export const selectMentorSubmissionDetail = (state) =>
    selectMentorSubmissionDetailState(state).data;

export const selectMentorSubmissionDetailLoading = (state) =>
    selectMentorSubmissionDetailState(state).status ===
    LOADING;

export const selectMentorSubmissionDetailError = (state) =>
    selectMentorSubmissionDetailState(state).error;


// =========================================================
// ATTEMPT HISTORY SELECTORS
// =========================================================

export const selectMentorSubmissionAttempts = (state) =>
    getResults(
        selectMentorSubmissionAttemptsState(state).data
    );

export const selectMentorSubmissionAttemptsCount = (state) =>
    getCount(
        selectMentorSubmissionAttemptsState(state).data
    );

export const selectMentorSubmissionAttemptsLoading = (state) =>
    selectMentorSubmissionAttemptsState(state).status ===
    LOADING;

export const selectMentorSubmissionAttemptsError = (state) =>
    selectMentorSubmissionAttemptsState(state).error;


// =========================================================
// IMMUTABLE ATTEMPT SELECTORS
// =========================================================

export const selectMentorSubmissionAttempt = (state) =>
    selectMentorSubmissionAttemptState(state).data;

export const selectMentorSubmissionAttemptLoading = (state) =>
    selectMentorSubmissionAttemptState(state).status ===
    LOADING;

export const selectMentorSubmissionAttemptError = (state) =>
    selectMentorSubmissionAttemptState(state).error;

export const selectMentorAttemptSourceCode = (state) =>
    selectMentorSubmissionAttempt(state)?.source_code ??
    null;


// =========================================================
// REVIEW HISTORY SELECTORS
// =========================================================

export const selectMentorSubmissionReviews = (state) =>
    getResults(
        selectMentorSubmissionReviewsState(state).data
    );

export const selectMentorSubmissionReviewsCount = (state) =>
    getCount(
        selectMentorSubmissionReviewsState(state).data
    );

export const selectMentorSubmissionReviewsLoading = (state) =>
    selectMentorSubmissionReviewsState(state).status ===
    LOADING;

export const selectMentorSubmissionReviewsError = (state) =>
    selectMentorSubmissionReviewsState(state).error;


// =========================================================
// REVIEW DETAIL SELECTORS
// =========================================================

export const selectMentorAttemptReview = (state) =>
    selectMentorAttemptReviewState(state).data;

export const selectMentorAttemptReviewLoading = (state) =>
    selectMentorAttemptReviewState(state).status ===
    LOADING;

export const selectMentorAttemptReviewError = (state) =>
    selectMentorAttemptReviewState(state).error;

export const selectMentorAttemptReviewNotes = (state) => {
    const notes =
        selectMentorAttemptReview(state)?.notes;

    return Array.isArray(notes)
        ? notes
        : EMPTY_ARRAY;
};


// =========================================================
// MUTATION SELECTORS
// =========================================================

export const selectMentorMutationLoading = (state) =>
    selectMentorMutationState(state).status === LOADING;

export const selectMentorMutationSucceeded = (state) =>
    selectMentorMutationState(state).status === SUCCEEDED;

export const selectMentorMutationError = (state) =>
    selectMentorMutationState(state).error;

export const selectMentorMutationResult = (state) =>
    selectMentorMutationState(state).data;

export const selectMentorMutationOperation = (state) =>
    selectMentorMutationState(state).operation;

export const selectMentorMutationConflict = (state) => {
    const error =
        selectMentorMutationError(state);

    return error?.isConflict
        ? error
        : null;
};

export const selectMentorMutationUncertain = (state) =>
    selectMentorMutationError(state)?.isUncertain === true;


// =========================================================
// OPERATION-SPECIFIC LOADING SELECTORS
// =========================================================

const isOperationLoading = (
    state,
    operation
) => {
    const mutation =
        selectMentorMutationState(state);

    return (
        mutation.status === LOADING &&
        mutation.operation === operation
    );
};

export const selectMentorAssignmentCreating = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.CREATE
    );

export const selectMentorAssignmentUpdating = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.UPDATE
    );

export const selectMentorAssignmentPublishing = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.PUBLISH
    );

export const selectMentorAssignmentClosing = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.CLOSE
    );

export const selectMentorAssignmentArchiving = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.ARCHIVE
    );

export const selectMentorReviewStarting = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.START_REVIEW
    );

export const selectMentorReviewFinalizing = (state) =>
    isOperationLoading(
        state,
        MENTOR_OPERATION.FINALIZE_REVIEW
    );


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default assignmentMentorSlice.reducer;