// src/features/assignmentSubmissions.js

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
// Responsibilities:
//
// - Student submission history
// - Private workspace
// - Start submission
// - Save private draft
// - Submit immutable attempt
// - Attempt history
// - Attempt source code
// - Review history
// - Mentor feedback
// - Revision conflict handling
// - Concurrent write protection
// - Stale response protection
// - Authentication session isolation
//
// Private source code must not be persisted in
// localStorage or sessionStorage.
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
// STATE FACTORIES
// =========================================================

const createRequestState = () => ({
    data: null,
    status: IDLE,
    error: null,
    requestId: null,
    params: {},
});

const createWorkspaceState = (slug = null) => ({
    ...createRequestState(),

    slug,
});

const createWriteState = () => ({
    status: IDLE,

    operation: null,

    slug: null,

    requestId: null,

    error: null,

    created: null,
});


// =========================================================
// INITIAL STATE
// =========================================================

const createInitialState = (ownerId = null) => ({
    ownerId,

    // Student submission list.

    list: createRequestState(),

    // Student private code workspace.

    workspace: createWorkspaceState(),

    // Shared lock for workspace mutations.

    write: createWriteState(),

    // Student submission detail.

    detail: createRequestState(),

    // Immutable attempt history.

    attempts: createRequestState(),

    // Selected immutable source code.

    attempt: createRequestState(),

    // Mentor review history.

    reviews: createRequestState(),

    // Selected review and line-level notes.

    review: createRequestState(),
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
// WORKSPACE SLUG HELPER
// =========================================================

const getSlug = (value) => {
    try {
        return normalizeAssignmentSlug(value);
    } catch {
        return null;
    }
};

const isCurrentWorkspace = (state, slug) => {
    const normalized = getSlug(slug);

    return (
        normalized !== null &&
        state.workspace.slug === normalized
    );
};


// =========================================================
// ERROR NORMALIZATION
// =========================================================
//
// DRF exception details can represent numeric values
// as strings.
//
// Preserve the actual current revision when available.
//
// =========================================================

const normalizeSubmissionError = (error) => {
    const normalized = getAssignmentError(error);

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
// GENERIC REQUEST THUNK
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
// FETCH CURRENT ASSIGNMENT WORKSPACE
// =========================================================
//
// This request must not compete with a pending write
// operation for the selected workspace.
//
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
// FETCH ATTEMPT REVIEW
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
// WORKSPACE WRITE GUARD
// =========================================================
//
// Only one workspace write can run at a time.
//
// Prevent:
//
// - Double start
// - Simultaneous draft saves
// - Submit during draft save
// - Duplicate submit clicks
//
// The backend remains responsible for authorization,
// idempotency and optimistic revision validation.
//
// =========================================================

const canWriteWorkspace = (state, slug) =>
    isCurrentWorkspace(state, slug) &&
    state.write.status !== LOADING;


// =========================================================
// START SUBMISSION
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
// SAVE PRIVATE DRAFT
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

export const submitAssignmentSolution =
    createSubmissionThunk(
        "assignmentSubmissions/submit",

        (
            {
                slug,
                expected_revision,
                student_note = "",
            },
            signal
        ) =>
            AssignmentService.submitSolution(
                slug,

                {
                    expected_revision,
                    student_note,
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
// REQUEST REDUCER HELPERS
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

const isCurrentRequest = (
    request,
    action
) =>
    request.requestId ===
    action.meta.requestId;


// =========================================================
// COMPLETE READ REQUEST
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
// DEFAULT REJECTED REQUEST ERROR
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

    request.error = getRejectedError(action);
};


// =========================================================
// REGISTER READ REQUEST REDUCERS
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

    state.write = {
        ...createWriteState(),

        slug,

        operation,

        status: LOADING,

        requestId: action.meta.requestId,
    };

    // Invalidate an older workspace GET response.
    //
    // Preserve the existing saved submission data.

    if (
        isCurrentWorkspace(
            state,
            slug
        )
    ) {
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
//
// Preserve no stale submission snapshots after a write.
//
// The corresponding page can fetch fresh data
// when it becomes active.
//
// =========================================================

const invalidateHistory = (
    state,
    operation
) => {
    state.detail = createRequestState();

    if (
        operation === WORKSPACE_OPERATION.START ||
        operation === WORKSPACE_OPERATION.SUBMIT
    ) {
        state.list = createRequestState();
    }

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
    if (
        state.write.requestId !==
        action.meta.requestId
    ) {
        return;
    }

    const slug = state.write.slug;

    const isSubmit =
        operation === WORKSPACE_OPERATION.SUBMIT;

    const submission = isSubmit
        ? action.payload?.submission
        : action.payload;

    state.write.status = SUCCEEDED;

    state.write.error = null;

    state.write.requestId = null;

    state.write.created =
        isSubmit &&
        typeof action.payload?.created === "boolean"
            ? action.payload.created
            : null;

    // Do not overwrite a different workspace
    // if the user navigated while the request ran.

    if (
        isCurrentWorkspace(
            state,
            slug
        )
    ) {
        state.workspace.data =
            submission ?? null;

        state.workspace.status = SUCCEEDED;

        state.workspace.error = null;

        state.workspace.requestId = null;
    }

    invalidateHistory(
        state,
        operation
    );
};


// =========================================================
// FAILED WORKSPACE WRITE
// =========================================================
//
// An aborted HTTP write is not proof that the server
// rolled back the operation.
//
// Before another write, the UI should reconcile with
// the server after an uncertain result.
//
// =========================================================

const failWorkspaceWrite = (
    state,
    action
) => {
    if (
        state.write.requestId !==
        action.meta.requestId
    ) {
        return;
    }

    state.write.requestId = null;

    state.write.status = FAILED;

    state.write.error =
        getRejectedError(action);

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

    const status = state.write.error.status;

    state.write.error.isUncertain =
        status === null ||
        status >= 500;
};


// =========================================================
// REGISTER WORKSPACE WRITE REDUCERS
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
// AUTH SESSION RESET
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
// SUBMISSION SLICE
// =========================================================

export const assignmentSubmissionsSlice = createSlice({
    name: "assignmentSubmissions",

    initialState,

    reducers: {

        // =================================================
        // OPEN WORKSPACE
        // =================================================

        openSubmissionWorkspace: {
            prepare: (slug) => ({
                payload: normalizeAssignmentSlug(
                    slug
                ),
            }),

            reducer: (state, action) => {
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

                // Keep an in-flight write locked.
                //
                // Changing routes does not cancel a
                // potentially committed server operation.

                if (
                    state.write.status !== LOADING
                ) {
                    state.write =
                        createWriteState();
                }
            },
        },


        // =================================================
        // CLOSE WORKSPACE
        // =================================================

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


        // =================================================
        // CLEAR WRITE ERROR
        // =================================================

        clearSubmissionWriteError: (state) => {
            if (
                state.write.status === LOADING
            ) {
                return;
            }

            state.write =
                createWriteState();
        },


        // =================================================
        // CLEAR SUBMISSION DETAIL
        // =================================================

        clearMySubmissionDetail: (state) => {
            state.detail =
                createRequestState();
        },


        // =================================================
        // CLEAR ATTEMPT HISTORY
        // =================================================

        clearMySubmissionAttempts: (state) => {
            state.attempts =
                createRequestState();

            state.attempt =
                createRequestState();
        },


        // =================================================
        // CLEAR REVIEW HISTORY
        // =================================================

        clearMySubmissionReviews: (state) => {
            state.reviews =
                createRequestState();

            state.review =
                createRequestState();
        },


        // =================================================
        // INVALIDATE SUBMISSIONS
        // =================================================

        invalidateMySubmissions: (state) => {
            state.list =
                createRequestState();

            state.detail =
                createRequestState();
        },


        // =================================================
        // RESET PRIVATE SUBMISSION CACHE
        // =================================================

        resetAssignmentSubmissions: (state) => {
            const nextState =
                createInitialState(
                    state.ownerId
                );

            // Do not release an active write lock
            // just because the UI clears its cache.

            if (
                state.write.status === LOADING
            ) {
                nextState.write =
                    state.write;
            }

            return nextState;
        },
    },


    extraReducers: (builder) => {

        // =================================================
        // MY SUBMISSIONS
        // =================================================

        registerReadRequest(
            builder,
            fetchMySubmissions,
            "list",

            (params = {}) => ({
                ...params,
            })
        );


        // =================================================
        // SUBMISSION DETAIL
        // =================================================

        registerReadRequest(
            builder,
            fetchMySubmissionDetail,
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


        // =================================================
        // ATTEMPT DETAIL
        // =================================================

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


        // =================================================
        // REVIEW HISTORY
        // =================================================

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


        // =================================================
        // REVIEW DETAIL
        // =================================================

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


        // =================================================
        // WORKSPACE READ
        // =================================================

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

                    // Preserve the last saved server data
                    // during a reconciliation request.

                    state.workspace.status = LOADING;

                    state.workspace.error = null;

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


        // =================================================
        // WORKSPACE WRITE OPERATIONS
        // =================================================

        registerWorkspaceWrite(
            builder,

            startAssignmentSubmission,

            WORKSPACE_OPERATION.START
        );

        registerWorkspaceWrite(
            builder,

            saveAssignmentDraft,

            WORKSPACE_OPERATION.SAVE
        );

        registerWorkspaceWrite(
            builder,

            submitAssignmentSolution,

            WORKSPACE_OPERATION.SUBMIT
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
    if (
        Number.isSafeInteger(
            data?.count
        )
    ) {
        return data.count;
    }

    return Array.isArray(data)
        ? data.length
        : 0;
};


// =========================================================
// BASE SELECTORS
// =========================================================

export const selectAssignmentSubmissionsState = (state) =>
    state.assignmentSubmissions ??
    initialState;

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
// SUBMISSION LIST SELECTORS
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
// NORMALIZE WORKSPACE RESPONSE
// =========================================================
//
// Accept the direct student submission representation
// or an envelope containing a submission object.
//
// Do not treat an empty workspace as a saved submission.
//
// =========================================================

export const selectWorkspaceSubmission = (state) => {
    const data =
        selectSubmissionWorkspaceResponse(
            state
        );

    if (
        !data ||
        typeof data !== "object"
    ) {
        return null;
    }

    const submission =
        Object.prototype.hasOwnProperty.call(
            data,
            "submission"
        )
            ? data.submission
            : data;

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

export const selectSubmissionStarting = (state) => {
    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&
        write.operation === WORKSPACE_OPERATION.START
    );
};

export const selectSubmissionDraftSaving = (state) => {
    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&
        write.operation === WORKSPACE_OPERATION.SAVE
    );
};

export const selectSubmissionSending = (state) => {
    const write =
        selectSubmissionWriteState(state);

    return (
        write.status === LOADING &&
        write.operation === WORKSPACE_OPERATION.SUBMIT
    );
};

export const selectSubmissionWriteError = (state) => {
    const write =
        selectSubmissionWriteState(state);

    const slug =
        selectSubmissionWorkspaceSlug(state);

    return write.slug === slug
        ? write.error
        : null;
};

export const selectSubmissionRevisionConflict = (state) => {
    const error =
        selectSubmissionWriteError(state);

    return error?.isConflict
        ? error
        : null;
};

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
// ATTEMPT HISTORY SELECTORS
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
// IMMUTABLE ATTEMPT DETAIL SELECTORS
// =========================================================

export const selectMySubmissionAttempt = (state) =>
    selectMySubmissionAttemptState(state).data;

export const selectMySubmissionAttemptLoading = (state) =>
    selectMySubmissionAttemptState(state).status ===
    LOADING;

export const selectMySubmissionAttemptError = (state) =>
    selectMySubmissionAttemptState(state).error;


// =========================================================
// REVIEW HISTORY SELECTORS
// =========================================================

export const selectMySubmissionReviews = (state) =>
    getResults(
        selectMySubmissionReviewsState(state).data
    );

export const selectMySubmissionReviewsCount = (state) =>
    getCount(
        selectMySubmissionReviewsState(state).data
    );

export const selectMySubmissionReviewsLoading = (state) =>
    selectMySubmissionReviewsState(state).status ===
    LOADING;

export const selectMySubmissionReviewsError = (state) =>
    selectMySubmissionReviewsState(state).error;


// =========================================================
// ATTEMPT REVIEW SELECTORS
// =========================================================

export const selectMyAttemptReview = (state) =>
    selectMyAttemptReviewState(state).data;

export const selectMyAttemptReviewLoading = (state) =>
    selectMyAttemptReviewState(state).status ===
    LOADING;

export const selectMyAttemptReviewError = (state) =>
    selectMyAttemptReviewState(state).error;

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