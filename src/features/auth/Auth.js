
// src/features/auth/Auth.js

import {
    createSlice,
} from "@reduxjs/toolkit";


// =========================================================
// FSOCIETY — AUTH REDUX SLICE
// =========================================================


// =========================================================
// INITIAL STATE
// =========================================================

const initialState = {

    isLoading: true,

    isLoggedIn: false,

    error: null,

    user: null,

    isRegisterLoading: false,

    registerError: null,
};


// =========================================================
// ERROR MESSAGE HELPER
// =========================================================

const getErrorMessage = (
    payload,
    fallback
) => {

    if (
        typeof payload === "string" &&
        payload.trim()
    ) {
        return payload.trim();
    }

    if (
        typeof payload?.message === "string" &&
        payload.message.trim()
    ) {
        return payload.message.trim();
    }

    return fallback;
};


// =========================================================
// USER PAYLOAD HELPER
// =========================================================

const getUserFromPayload = (
    payload
) => {

    const candidate =
        payload?.user ??
        payload ??
        null;

    if (
        candidate !== null &&
        typeof candidate === "object" &&
        !Array.isArray(candidate)
    ) {
        return candidate;
    }

    return null;
};


// =========================================================
// WALLET USER ID NORMALIZER
// =========================================================

const normalizeWalletUserId = (
    value
) => {

    if (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    if (
        typeof value === "string" &&
        /^[1-9]\d*$/.test(value)
    ) {
        return value;
    }

    return null;
};


// =========================================================
// WALLET BALANCE NORMALIZER
// =========================================================

const normalizeWalletBalance = (
    value
) => {

    if (typeof value === "number") {

        return Number.isSafeInteger(value)
            ? value
            : null;
    }

    if (typeof value !== "string") {
        return null;
    }

    const raw = value.trim();

    if (!/^[+-]?\d+$/.test(raw)) {
        return null;
    }

    const digits = raw
        .replace(/^[+-]/, "")
        .replace(/^0+(?=\d)/, "");

    const normalized =
        raw.startsWith("-") &&
        digits !== "0"
            ? `-${digits}`
            : digits;

    const number = Number(normalized);

    return Number.isSafeInteger(number)
        ? number
        : normalized;
};


// =========================================================
// SHARED LEGACY FAILURE REDUCER
// =========================================================

const signUserFailureReducer = (
    state,
    action
) => {

    state.isLoading = false;

    state.isLoggedIn = false;

    state.user = null;

    state.error = getErrorMessage(
        action.payload,
        "Autentifikatsiya xatosi."
    );
};


// =========================================================
// AUTH SLICE
// =========================================================

export const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {

        // =================================================
        // FCOIN WALLET BALANCE SYNCHRONIZATION
        // =================================================
        //
        // Updates only the authenticated user's balance.
        //
        // Does not replace the entire user object.
        // Does not modify authentication loading state.
        // Does not reset authentication errors.
        //
        // ownerId:
        //     Expected authenticated user.
        //
        // expectedBalance:
        //     Previous balance before the API request.
        //
        // balance:
        //     Authoritative backend balance.
        //
        // =================================================

        syncWalletBalance: (
            state,
            action
        ) => {

            if (
                !state.isLoggedIn ||
                state.isLoading ||
                !state.user
            ) {
                return;
            }

            const payload = action.payload;

            if (
                !payload ||
                typeof payload !== "object" ||
                Array.isArray(payload)
            ) {
                return;
            }


            // =============================================
            // VERIFY CURRENT ACCOUNT
            // =============================================

            const currentUserId =
                normalizeWalletUserId(
                    state.user.id
                );

            const requestedOwnerId =
                normalizeWalletUserId(
                    payload.ownerId
                );

            if (
                currentUserId === null ||
                currentUserId !== requestedOwnerId
            ) {
                return;
            }


            // =============================================
            // EXPECTED BALANCE IS REQUIRED
            // =============================================

            if (
                !Object.prototype.hasOwnProperty.call(
                    payload,
                    "expectedBalance"
                )
            ) {
                return;
            }


            // =============================================
            // NORMALIZE BALANCES
            // =============================================

            const currentBalance =
                normalizeWalletBalance(
                    state.user.coins
                );

            const expectedBalance =
                normalizeWalletBalance(
                    payload.expectedBalance
                );

            const nextBalance =
                normalizeWalletBalance(
                    payload.balance
                );


            // =============================================
            // INVALID EXPECTED BALANCE
            // =============================================

            if (
                payload.expectedBalance !== null &&
                expectedBalance === null
            ) {
                return;
            }


            // =============================================
            // STALE RESPONSE PROTECTION
            // =============================================

            if (
                nextBalance === null ||
                currentBalance !== expectedBalance ||
                currentBalance === nextBalance
            ) {
                return;
            }


            // =============================================
            // UPDATE BALANCE ONLY
            // =============================================

            state.user.coins = nextBalance;
        },


        // =================================================
        // LOGIN START
        // =================================================

        signUserStart: (
            state
        ) => {

            state.isLoading = true;

            state.error = null;
        },


        // =================================================
        // LOGIN / AUTH SUCCESS
        // =================================================

        signUserSuccess: (
            state,
            action
        ) => {

            const user = getUserFromPayload(
                action.payload
            );

            state.isLoading = false;

            state.isLoggedIn = Boolean(user);

            state.user = user;

            state.error = null;

            state.isRegisterLoading = false;

            state.registerError = null;
        },


        // =================================================
        // LOGIN FAILURE
        // =================================================

        signUserFailure:
            signUserFailureReducer,


        // =================================================
        // LEGACY TYPO ACTION
        // =================================================

        signUserFailer:
            signUserFailureReducer,


        // =================================================
        // CHECK AUTH START
        // =================================================

        checkAuthStart: (
            state
        ) => {

            state.isLoading = true;

            state.error = null;
        },


        // =================================================
        // CHECK AUTH SUCCESS
        // =================================================

        checkAuthSuccess: (
            state,
            action
        ) => {

            const user = getUserFromPayload(
                action.payload
            );

            state.isLoading = false;

            state.isLoggedIn = Boolean(user);

            state.user = user;

            state.error = null;
        },


        // =================================================
        // CHECK AUTH FAILURE
        // =================================================

        checkAuthFailure: (
            state
        ) => {

            state.isLoading = false;

            state.isLoggedIn = false;

            state.user = null;

            state.error = null;
        },


        // =================================================
        // REGISTER REQUEST START
        // =================================================
        //
        // Does not modify auth.isLoading.
        //
        // =================================================

        registerRequestStart: (
            state
        ) => {

            state.isRegisterLoading = true;

            state.registerError = null;
        },


        // =================================================
        // REGISTER REQUEST SUCCESS
        // =================================================
        //
        // Does not automatically authenticate the user.
        //
        // =================================================

        registerRequestSuccess: (
            state
        ) => {

            state.isRegisterLoading = false;

            state.registerError = null;
        },


        // =================================================
        // REGISTER REQUEST FAILURE
        // =================================================

        registerRequestFailure: (
            state,
            action
        ) => {

            state.isRegisterLoading = false;

            state.registerError = getErrorMessage(
                action.payload,
                "Ro‘yxatdan o‘tishda xatolik yuz berdi."
            );
        },


        // =================================================
        // CLEAR REGISTER ERROR
        // =================================================

        clearRegisterError: (
            state
        ) => {

            state.registerError = null;
        },


        // =================================================
        // LOGOUT
        // =================================================

        logoutUser: (
            state
        ) => {

            state.user = null;

            state.isLoggedIn = false;

            state.isLoading = false;

            state.error = null;

            state.isRegisterLoading = false;

            state.registerError = null;
        },


        // =================================================
        // CLEAR AUTH ERROR
        // =================================================

        clearAuthError: (
            state
        ) => {

            state.error = null;
        },
    },
});


// =========================================================
// EXPORT ACTIONS
// =========================================================

export const {

    syncWalletBalance,

    signUserStart,

    signUserSuccess,

    signUserFailure,

    signUserFailer,

    checkAuthStart,

    checkAuthSuccess,

    checkAuthFailure,

    registerRequestStart,

    registerRequestSuccess,

    registerRequestFailure,

    clearRegisterError,

    logoutUser,

    clearAuthError,

} = authSlice.actions;


// =========================================================
// SELECTORS
// =========================================================

export const selectAuthState = (
    state
) => state.auth;


export const selectIsLoggedIn = (
    state
) => state.auth?.isLoggedIn ?? false;


export const selectAuthUser = (
    state
) => state.auth?.user ?? null;


export const selectAuthLoading = (
    state
) => state.auth?.isLoading ?? false;


export const selectRegisterLoading = (
    state
) => state.auth?.isRegisterLoading ?? false;


export const selectRegisterError = (
    state
) => state.auth?.registerError ?? null;


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default authSlice.reducer;
