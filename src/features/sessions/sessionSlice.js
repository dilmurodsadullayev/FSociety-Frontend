
// src/features/sessions/sessionSlice.js

import {
    createAsyncThunk,
    createSlice,
} from "@reduxjs/toolkit";

import SessionService, {
    normalizeSessionUserId,
    normalizeSessionError,
} from "../../services/sessions/sessionService";


// =========================================================
// FSOCIETY — SESSION REDUX SLICE
// =========================================================
//
// Responsibilities:
//
// - Manage authenticated session metadata.
// - Fetch authoritative session status.
// - Register explicit user activity.
// - Prevent concurrent session requests per store.
// - Reject stale responses after account switching.
// - Preserve session metadata during network failures.
// - Keep JWT tokens outside Redux.
//
// No localStorage or sessionStorage persistence.
//
// =========================================================


// =========================================================
// INITIAL STATE
// =========================================================

const createInitialState = (
    generation = 0
) => ({

    ownerId: null,

    generation,

    phase: "idle",

    session: null,

    pendingRequestId: null,

    pendingOperation: null,

    error: null,
});


// =========================================================
// GET AUTHENTICATED USER ID
// =========================================================

const getAuthenticatedUserId = (state) => {

    if (!state.auth?.isLoggedIn) {
        return null;
    }

    return normalizeSessionUserId(
        state.auth?.user?.id
    );
};


// =========================================================
// VERIFY REQUEST CONTEXT
// =========================================================

const isCurrentContext = (
    state,
    context
) => {

    const sessionState = state.session;

    if (!sessionState) {
        return false;
    }

    const ownerId = normalizeSessionUserId(
        context?.ownerId
    );

    if (!ownerId) {
        return false;
    }

    return (

        sessionState.ownerId === ownerId &&

        sessionState.generation ===
            context?.generation &&

        getAuthenticatedUserId(state) === ownerId
    );
};


// =========================================================
// SESSION CHANGED ERROR
// =========================================================

const createSessionChangedError = () => {

    const error = new Error(
        "Joriy sessiya o‘zgargan."
    );

    error.code = "session_changed";

    return error;
};


// =========================================================
// VERIFY RESPONSE IDENTITY
// =========================================================

const verifyResponseIdentity = (
    session,
    context,
    expectedSessionId
) => {

    const expectedOwnerId =
        normalizeSessionUserId(
            context.ownerId
        );

    if (
        !expectedOwnerId ||
        session.userId !== expectedOwnerId
    ) {
        throw createSessionChangedError();
    }

    if (
        expectedSessionId &&
        session.sessionId !== expectedSessionId
    ) {
        throw createSessionChangedError();
    }

    return session;
};


// =========================================================
// FETCH SESSION STATUS
// =========================================================

export const fetchSessionStatus =
    createAsyncThunk(

        "session/fetchStatus",

        async (
            context,
            {
                getState,
                signal,
                rejectWithValue,
            }
        ) => {

            if (
                !isCurrentContext(
                    getState(),
                    context
                )
            ) {

                return rejectWithValue(
                    normalizeSessionError(
                        createSessionChangedError()
                    )
                );
            }

            const expectedSessionId =
                getState().session.session?.sessionId ??
                null;

            try {

                const session =
                    await SessionService.getStatus({
                        signal,
                    });

                if (
                    !isCurrentContext(
                        getState(),
                        context
                    )
                ) {
                    throw createSessionChangedError();
                }

                return verifyResponseIdentity(
                    session,
                    context,
                    expectedSessionId
                );

            } catch (error) {

                return rejectWithValue(
                    normalizeSessionError(error)
                );
            }
        },

        {
            condition: (
                context,
                { getState }
            ) => {

                const state = getState();

                if (
                    !isCurrentContext(
                        state,
                        context
                    )
                ) {
                    return false;
                }

                const sessionState = state.session;

                if (sessionState.pendingRequestId) {
                    return false;
                }

                if (
                    sessionState.phase === "unauthorized" ||
                    sessionState.phase === "session_changed"
                ) {
                    return false;
                }

                return true;
            },
        }
    );


// =========================================================
// REGISTER SESSION ACTIVITY
// =========================================================

export const registerSessionActivity =
    createAsyncThunk(

        "session/registerActivity",

        async (
            context,
            {
                getState,
                signal,
                rejectWithValue,
            }
        ) => {

            const state = getState();

            if (
                !isCurrentContext(
                    state,
                    context
                ) ||
                !state.session.session
            ) {

                return rejectWithValue(
                    normalizeSessionError(
                        createSessionChangedError()
                    )
                );
            }

            const expectedSessionId =
                state.session.session.sessionId;

            try {

                const session =
                    await SessionService.registerActivity(
                        expectedSessionId,
                        { signal }
                    );

                if (
                    !isCurrentContext(
                        getState(),
                        context
                    )
                ) {
                    throw createSessionChangedError();
                }

                return verifyResponseIdentity(
                    session,
                    context,
                    expectedSessionId
                );

            } catch (error) {

                return rejectWithValue(
                    normalizeSessionError(error)
                );
            }
        },

        {
            condition: (
                context,
                { getState }
            ) => {

                const state = getState();

                if (
                    !isCurrentContext(
                        state,
                        context
                    )
                ) {
                    return false;
                }

                const sessionState = state.session;

                if (
                    sessionState.pendingRequestId ||
                    !sessionState.session ||
                    sessionState.phase !== "ready"
                ) {
                    return false;
                }

                const now = Date.now();

                // Do not automatically revive a session
                // whose local deadline has been reached.
                //
                // The controller must verify its status.

                if (
                    now >=
                    sessionState.session.localExpiresAt
                ) {
                    return false;
                }

                // Prevent unnecessary activity requests.

                if (
                    now <
                    sessionState.session.nextActivityRequestAt
                ) {
                    return false;
                }

                return true;
            },
        }
    );


// =========================================================
// REDUCER — VERIFY OWNER AND GENERATION
// =========================================================

const matchesActionContext = (
    state,
    action
) => {

    const context = action.meta.arg;

    return (

        state.ownerId ===
            normalizeSessionUserId(
                context?.ownerId
            ) &&

        state.generation ===
            context?.generation
    );
};


// =========================================================
// REDUCER — VERIFY CURRENT REQUEST
// =========================================================

const isCurrentRequest = (
    state,
    action
) => {

    return (

        matchesActionContext(
            state,
            action
        ) &&

        state.pendingRequestId ===
            action.meta.requestId
    );
};


// =========================================================
// REDUCER — CLEAR PENDING REQUEST
// =========================================================

const clearPendingRequest = (state) => {

    state.pendingRequestId = null;

    state.pendingOperation = null;
};


// =========================================================
// REDUCER — REQUEST PENDING
// =========================================================

const requestPending = (
    state,
    action,
    operation
) => {

    if (
        !matchesActionContext(
            state,
            action
        )
    ) {
        return;
    }

    state.pendingRequestId =
        action.meta.requestId;

    state.pendingOperation = operation;

    state.error = null;

    if (!state.session) {
        state.phase = "loading";
    }
};


// =========================================================
// REDUCER — REQUEST FULFILLED
// =========================================================

const requestFulfilled = (
    state,
    action
) => {

    if (
        !isCurrentRequest(
            state,
            action
        )
    ) {
        return;
    }

    clearPendingRequest(state);

    const session = action.payload;

    if (
        session.userId !== state.ownerId ||
        (
            state.session &&
            state.session.sessionId !==
                session.sessionId
        )
    ) {

        state.phase = "session_changed";

        state.session = null;

        state.error = {
            kind: "session_changed",
            code: "session_changed",
            message:
                "Joriy sessiya o‘zgargan.",
            status: null,
            retryable: false,
        };

        return;
    }

    state.session = session;

    state.phase = "ready";

    state.error = null;
};


// =========================================================
// REDUCER — REQUEST REJECTED
// =========================================================

const requestRejected = (
    state,
    action
) => {

    if (
        !isCurrentRequest(
            state,
            action
        )
    ) {
        return;
    }

    clearPendingRequest(state);

    // =====================================================
    // CANCELLED REQUEST
    // =====================================================

    if (
        action.meta.aborted ||
        action.payload?.kind === "cancelled"
    ) {

        state.phase = state.session
            ? "ready"
            : "idle";

        state.error = null;

        return;
    }

    const error = action.payload ?? {
        kind: "request_error",
        code: "session_request_error",
        status: null,
        message:
            "Sessiya so‘rovida xatolik yuz berdi.",
        retryable: false,
    };

    state.error = error;

    // =====================================================
    // AUTHENTICATION REJECTED
    // =====================================================

    if (error.kind === "unauthorized") {

        state.phase = "unauthorized";

        state.session = null;

        return;
    }

    // =====================================================
    // SESSION IDENTITY CHANGED
    // =====================================================

    if (error.kind === "session_changed") {

        state.phase = "session_changed";

        state.session = null;

        return;
    }

    // =====================================================
    // OTHER ERRORS
    // =====================================================
    //
    // Temporary network errors are not proof
    // that the user has been logged out.
    //
    // Keep the last known metadata for recovery.
    // Backend remains authoritative.
    //
    // =====================================================

    state.phase = "error";
};


// =========================================================
// SESSION SLICE
// =========================================================

const sessionSlice = createSlice({

    name: "session",

    initialState: createInitialState(),

    reducers: {

        // =================================================
        // BIND AUTHENTICATED USER
        // =================================================
        //
        // Called on a new authentication lifecycle.
        //
        // Do not call on every user profile update.
        //
        // Even if the same user logs in again,
        // the generation must change.
        //
        // =================================================

        bindSessionOwner: (
            state,
            action
        ) => {

            const ownerId =
                normalizeSessionUserId(
                    action.payload
                );

            return {

                ...createInitialState(
                    state.generation + 1
                ),

                ownerId,
            };
        },


        // =================================================
        // RESET SESSION
        // =================================================

        resetSession: (state) => {

            return createInitialState(
                state.generation + 1
            );
        },


        // =================================================
        // CLEAR SESSION ERROR
        // =================================================

        clearSessionError: (state) => {

            state.error = null;

            // Do not change unauthorized or changed
            // sessions into an authenticated state.
        },
    },

    extraReducers: (builder) => {

        builder

            // =============================================
            // SESSION STATUS
            // =============================================

            .addCase(
                fetchSessionStatus.pending,

                (state, action) => {

                    requestPending(
                        state,
                        action,
                        "status"
                    );
                }
            )

            .addCase(
                fetchSessionStatus.fulfilled,
                requestFulfilled
            )

            .addCase(
                fetchSessionStatus.rejected,
                requestRejected
            )

            // =============================================
            // SESSION ACTIVITY
            // =============================================

            .addCase(
                registerSessionActivity.pending,

                (state, action) => {

                    requestPending(
                        state,
                        action,
                        "activity"
                    );
                }
            )

            .addCase(
                registerSessionActivity.fulfilled,
                requestFulfilled
            )

            .addCase(
                registerSessionActivity.rejected,
                requestRejected
            );
    },
});


// =========================================================
// ACTIONS
// =========================================================

export const {

    bindSessionOwner,

    resetSession,

    clearSessionError,

} = sessionSlice.actions;


// =========================================================
// SELECTORS
// =========================================================

export const selectSessionState = (state) =>
    state.session;


export const selectCurrentSession = (state) =>
    state.session?.session ?? null;


export const selectSessionOwnerId = (state) =>
    state.session?.ownerId ?? null;


export const selectSessionGeneration = (state) =>
    state.session?.generation ?? 0;


export const selectSessionPhase = (state) =>
    state.session?.phase ?? "idle";


export const selectSessionError = (state) =>
    state.session?.error ?? null;


export const selectSessionLoading = (state) =>
    Boolean(
        state.session?.pendingRequestId
    );


export const selectSessionContext = (state) => {

    if (!state.session?.ownerId) {
        return null;
    }

    return {

        ownerId: state.session.ownerId,

        generation: state.session.generation,
    };
};


// =========================================================
// SESSION REMAINING TIME
// =========================================================
//
// Pass a current timestamp from the controller.
//
// Avoid putting Date.now() inside Redux reducers.
//
// =========================================================

export const selectSessionRemainingSeconds = (
    state,
    now
) => {

    const session = selectCurrentSession(state);

    if (
        !session ||
        !Number.isFinite(now)
    ) {
        return 0;
    }

    return Math.max(
        0,
        Math.ceil(
            (session.localExpiresAt - now) / 1000
        )
    );
};


// =========================================================
// SESSION ACTIVITY ELIGIBILITY
// =========================================================

export const selectCanRegisterSessionActivity = (
    state,
    now
) => {

    const sessionState = state.session;

    if (
        !sessionState ||
        !sessionState.session ||
        sessionState.phase !== "ready" ||
        sessionState.pendingRequestId ||
        !Number.isFinite(now)
    ) {
        return false;
    }

    if (
        getAuthenticatedUserId(state) !==
        sessionState.ownerId
    ) {
        return false;
    }

    return (

        now <
            sessionState.session.localExpiresAt &&

        now >=
            sessionState.session.nextActivityRequestAt
    );
};


export default sessionSlice.reducer;
