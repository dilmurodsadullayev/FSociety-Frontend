
// src/features/sessions/sessionLifecycle.js

import {
    logoutUser,
    signUserSuccess,
    signUserFailure,
    signUserFailer,
    checkAuthSuccess,
    checkAuthFailure,
} from "../auth/Auth";

import sessionReducer, {
    bindSessionOwner,
    resetSession,
} from "./sessionSlice";

import {
    normalizeSessionUserId,
} from "../../services/sessions/sessionService";


// =========================================================
// FSOCIETY — SESSION LIFECYCLE
// =========================================================
//
// Responsibilities:
//
// - Bind session state to authenticated users.
// - Create a new generation after login.
// - Reset session state after logout.
// - Preserve session metadata during user updates.
// - Prevent stale responses after account switching.
// - Keep authentication and session state synchronized.
//
// This module is a pure Redux state transformation.
//
// No HTTP requests.
// No localStorage.
// No sessionStorage.
// No timers.
// No browser events.
//
// =========================================================


// =========================================================
// AUTHENTICATION ACTION GROUPS
// =========================================================

const AUTH_FAILURE_TYPES = new Set([

    logoutUser.type,

    signUserFailure.type,

    signUserFailer.type,

    checkAuthFailure.type,
]);


const AUTH_SUCCESS_TYPES = new Set([

    signUserSuccess.type,

    checkAuthSuccess.type,
]);


// =========================================================
// GET AUTHENTICATED OWNER ID
// =========================================================
//
// Read the final authentication state instead of
// trusting the original action payload.
//
// =========================================================

export const getAuthenticatedSessionOwnerId = (
    state
) => {

    if (!state?.auth?.isLoggedIn) {
        return null;
    }

    return normalizeSessionUserId(
        state.auth.user?.id
    );
};


// =========================================================
// REPLACE SESSION STATE
// =========================================================
//
// Preserve every other application state key.
//
// Never initialize session state with undefined,
// because its generation must remain monotonic.
//
// =========================================================

const replaceSessionState = (
    state,
    nextSession
) => {

    if (state.session === nextSession) {
        return state;
    }

    return {

        ...state,

        session: nextSession,
    };
};


// =========================================================
// RESET AUTHENTICATED SESSION
// =========================================================

const invalidateSession = (
    state
) => {

    const nextSession = sessionReducer(

        state.session,

        resetSession()
    );

    return replaceSessionState(

        state,

        nextSession
    );
};


// =========================================================
// BIND NEW AUTHENTICATION SESSION
// =========================================================

const establishSession = (
    state,
    ownerId
) => {

    const nextSession = sessionReducer(

        state.session,

        bindSessionOwner(ownerId)
    );

    return replaceSessionState(

        state,

        nextSession
    );
};


// =========================================================
// SYNCHRONIZE SESSION LIFECYCLE
// =========================================================
//
// Must run after the application reducers have
// processed the original Redux action.
//
// This guarantees that state.auth contains
// the final authentication result.
//
// =========================================================

export const syncSessionLifecycle = (
    state,
    action
) => {

    if (
        !state ||
        !state.session ||
        !action
    ) {
        return state;
    }

    const actionType = action.type;


    // =====================================================
    // 1. LOGOUT / AUTHENTICATION FAILURE
    // =====================================================
    //
    // Immediately invalidate the current generation.
    //
    // Any pending session response belonging to the
    // previous generation must be ignored.
    //
    // =====================================================

    if (
        AUTH_FAILURE_TYPES.has(actionType)
    ) {

        return invalidateSession(
            state
        );
    }


    // =====================================================
    // 2. IGNORE UNRELATED APPLICATION ACTIONS
    // =====================================================
    //
    // Examples:
    //
    // - Notification updates.
    // - Coin balance updates.
    // - Profile updates.
    // - Gift status updates.
    // - Assignment updates.
    //
    // =====================================================

    if (
        !AUTH_SUCCESS_TYPES.has(actionType)
    ) {

        return state;
    }


    // =====================================================
    // 3. GET FINAL AUTHENTICATED USER
    // =====================================================

    const ownerId =
        getAuthenticatedSessionOwnerId(
            state
        );

    if (!ownerId) {

        return invalidateSession(
            state
        );
    }


    // =====================================================
    // 4. EXPLICIT LOGIN SUCCESS
    // =====================================================
    //
    // Always establish a new generation after login,
    // even when the same user logs in again.
    //
    // Applies to username/password login and any
    // registration or OAuth flow that dispatches
    // signUserSuccess.
    //
    // =====================================================

    if (
        actionType === signUserSuccess.type
    ) {

        return establishSession(

            state,

            ownerId
        );
    }


    // =====================================================
    // 5. AUTHENTICATION BOOTSTRAP
    // =====================================================
    //
    // The browser may already have valid HttpOnly
    // authentication cookies after a page reload.
    //
    // Bind the authenticated user to Session Redux.
    //
    // =====================================================

    if (!state.session.ownerId) {

        return establishSession(

            state,

            ownerId
        );
    }


    // =====================================================
    // 6. ACCOUNT SWITCHING
    // =====================================================
    //
    // Reset session metadata when the authenticated
    // account changes.
    //
    // =====================================================

    if (
        state.session.ownerId !== ownerId
    ) {

        return establishSession(

            state,

            ownerId
        );
    }


    // =====================================================
    // 7. EXISTING ACCOUNT UPDATE
    // =====================================================
    //
    // A checkAuthSuccess action for the same user
    // must not reset the current session.
    //
    // Examples:
    //
    // - F Coin synchronization.
    // - Seasonal gift synchronization.
    // - Current user profile refresh.
    //
    // A same-owner update is not proof of a new
    // server-side authentication session.
    //
    // =====================================================

    return state;
};
