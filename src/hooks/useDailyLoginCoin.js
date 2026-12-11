
// src/hooks/useDailyLoginCoin.js

import { useEffect } from "react";
import { useStore } from "react-redux";

import DailyLoginCoinService, {
    isDailyLoginRequestCanceled,
    isDailyLoginAccountChanged,
    createDailyLoginAccountChangedError,
} from "../services/dailyLoginCoin";

import AuthService from "../services/auth";

import {
    getDailyLoginCache,
    saveDailyLoginCache,
    normalizeDailyLoginUserId,
} from "../utils/dailyLoginCoin";

import {
    syncWalletBalance,
} from "../features/auth/Auth";

import {
    setCoinBalance,
} from "../features/coins";

import {
    syncProfileCoins,
} from "../features/profile";

import {
    siteToast,
} from "../components/ui/AuthToast";


// =========================================================
// CONFIGURATION
// =========================================================

const RETRY_COOLDOWN_MS = 60 * 1000;

const TIMER_BUFFER_MS = 1000;

const MAX_TIMEOUT_MS = 2147483647;


// =========================================================
// AUTH HELPERS
// =========================================================

const getAuthUserId = (state) => {

    if (!state?.auth?.isLoggedIn) {
        return null;
    }

    const user = state.auth.user;

    return normalizeDailyLoginUserId(
        user?.id ?? user?.pk
    );
};


const isAuthReady = (state) => {

    return Boolean(
        getAuthUserId(state) &&
        !state.auth.isLoading
    );
};


// =========================================================
// PAGE VISIBILITY
// =========================================================

const isPageVisible = () => {

    return document.visibilityState !== "hidden";
};


// =========================================================
// WALLET BALANCE NORMALIZER
// =========================================================

const normalizeBalance = (value) => {

    if (typeof value === "number") {

        return Number.isSafeInteger(value)
            ? value
            : null;
    }

    if (typeof value !== "string") {
        return null;
    }

    const normalized = value.trim();

    if (!/^[+-]?\d+$/.test(normalized)) {
        return null;
    }

    const number = Number(normalized);

    return Number.isSafeInteger(number)
        ? number
        : null;
};


// =========================================================
// BALANCE COMPARISON
// =========================================================

const hasExpectedBalance = (
    current,
    expected
) => {

    if (Object.is(current, expected)) {
        return true;
    }

    const currentBalance = normalizeBalance(
        current
    );

    const expectedBalance = normalizeBalance(
        expected
    );

    return (
        currentBalance !== null &&
        expectedBalance !== null &&
        currentBalance === expectedBalance
    );
};


// =========================================================
// DAILY LOGIN COIN HOOK
// =========================================================

const useDailyLoginCoin = () => {

    const store = useStore();

    useEffect(() => {

        // =================================================
        // SESSION STATE
        // =================================================

        let disposed = false;

        let ownerId = null;

        let authReady = false;

        let sessionVersion = 0;

        let blockedOwnerId = null;


        // =================================================
        // REQUEST STATE
        // =================================================

        let pendingRequest = null;

        let retryAfter = 0;


        // =================================================
        // TIMER STATE
        // =================================================

        let nextCheckTimer = null;

        let scheduledTimestamp = null;


        // =================================================
        // WALLET REVISION TRACKING
        // =================================================
        //
        // Balance changes during a request are detected
        // even if the balance later returns to its
        // original value.
        //
        // This does not make any database or API requests.
        // =================================================

        const initialState = store.getState();

        let observedAuthBalance =
            initialState.auth?.user?.coins;

        let observedCoinBalance =
            initialState.coin?.balance;

        let walletRevision = 0;


        const observeWalletChanges = (state) => {

            const authBalance =
                state.auth?.user?.coins;

            const coinBalance =
                state.coin?.balance;

            if (
                !Object.is(
                    authBalance,
                    observedAuthBalance
                ) ||
                !Object.is(
                    coinBalance,
                    observedCoinBalance
                )
            ) {

                walletRevision += 1;

                observedAuthBalance = authBalance;

                observedCoinBalance = coinBalance;
            }
        };


        // =================================================
        // CLEAR TIMER
        // =================================================

        const clearNextCheck = () => {

            if (nextCheckTimer !== null) {

                window.clearTimeout(
                    nextCheckTimer
                );

                nextCheckTimer = null;
            }

            scheduledTimestamp = null;
        };


        // =================================================
        // CANCEL PENDING REQUEST
        // =================================================

        const cancelPendingRequest = () => {

            const request = pendingRequest;

            pendingRequest = null;

            if (request) {
                request.controller.abort();
            }
        };


        // =================================================
        // SESSION VALIDATION
        // =================================================

        const isCurrentSession = (
            expectedOwnerId,
            expectedVersion
        ) => {

            if (
                disposed ||
                ownerId !== expectedOwnerId ||
                sessionVersion !== expectedVersion ||
                blockedOwnerId === expectedOwnerId
            ) {
                return false;
            }

            const state = store.getState();

            return (
                isAuthReady(state) &&
                getAuthUserId(state) === expectedOwnerId
            );
        };


        const isCurrentRequest = (request) => {

            return (
                pendingRequest === request &&
                !request.controller.signal.aborted &&
                isCurrentSession(
                    request.userId,
                    request.version
                )
            );
        };


        // =================================================
        // ACCOUNT MISMATCH PROTECTION
        // =================================================

        const blockCurrentAccount = (request) => {

            if (!isCurrentRequest(request)) {
                return;
            }

            blockedOwnerId = request.userId;

            clearNextCheck();

            cancelPendingRequest();

            siteToast.warning(
                "Akkaunt o‘zgargan. Sahifani yangilang."
            );
        };


        // =================================================
        // SCHEDULE NEXT DAILY CHECK
        // =================================================

        const scheduleNextCheck = (timestamp) => {

            if (
                disposed ||
                !ownerId ||
                !authReady ||
                blockedOwnerId === ownerId ||
                !isPageVisible() ||
                !Number.isFinite(timestamp)
            ) {

                clearNextCheck();

                return;
            }

            if (
                nextCheckTimer !== null &&
                scheduledTimestamp === timestamp
            ) {
                return;
            }

            clearNextCheck();

            scheduledTimestamp = timestamp;

            const delay = Math.min(
                MAX_TIMEOUT_MS,
                Math.max(
                    TIMER_BUFFER_MS,
                    timestamp -
                        Date.now() +
                        TIMER_BUFFER_MS
                )
            );

            nextCheckTimer = window.setTimeout(

                () => {

                    nextCheckTimer = null;

                    scheduledTimestamp = null;

                    void checkDailyLogin();
                },

                delay
            );
        };


        // =================================================
        // CAPTURE WALLET SNAPSHOT
        // =================================================

        const getWalletSnapshot = () => {

            const state = store.getState();

            return {

                revision: walletRevision,

                authBalance:
                    state.auth?.user?.coins,

                coinBalance:
                    state.coin?.balance,
            };
        };


        // =================================================
        // VERIFY WALLET SNAPSHOT
        // =================================================

        const isWalletSnapshotCurrent = (snapshot) => {

            const state = store.getState();

            return (
                snapshot.revision === walletRevision &&

                hasExpectedBalance(
                    state.auth?.user?.coins,
                    snapshot.authBalance
                ) &&

                hasExpectedBalance(
                    state.coin?.balance,
                    snapshot.coinBalance
                )
            );
        };


        // =================================================
        // APPLY AUTHORITATIVE WALLET BALANCE
        // =================================================

        const applyWalletBalance = (
            balance,
            snapshot,
            request
        ) => {

            if (
                !isCurrentRequest(request) ||
                !Number.isSafeInteger(balance) ||
                balance < 0 ||
                !isWalletSnapshotCurrent(snapshot)
            ) {
                return false;
            }


            // =============================================
            // AUTH WALLET
            // =============================================

            store.dispatch(
                syncWalletBalance({

                    ownerId: request.userId,

                    expectedBalance:
                        snapshot.authBalance ?? null,

                    balance,
                })
            );


            if (!isCurrentRequest(request)) {
                return false;
            }

            const updatedState = store.getState();

            if (
                !hasExpectedBalance(
                    updatedState.auth?.user?.coins,
                    balance
                )
            ) {
                return false;
            }


            // =============================================
            // GLOBAL COIN WALLET
            // =============================================

            if (
                !hasExpectedBalance(
                    updatedState.coin?.balance,
                    balance
                )
            ) {

                if (
                    !hasExpectedBalance(
                        updatedState.coin?.balance,
                        snapshot.coinBalance
                    )
                ) {
                    return false;
                }

                store.dispatch(
                    setCoinBalance(balance)
                );
            }


            // =============================================
            // PROFILE BALANCE
            // =============================================

            if (!isCurrentRequest(request)) {
                return false;
            }

            const latestState = store.getState();

            const latestUser =
                latestState.auth?.user;

            if (
                !hasExpectedBalance(
                    latestUser?.coins,
                    balance
                ) ||
                !hasExpectedBalance(
                    latestState.coin?.balance,
                    balance
                )
            ) {
                return false;
            }

            if (latestUser?.username) {

                store.dispatch(
                    syncProfileCoins({

                        username: latestUser.username,

                        coins: balance,
                    })
                );
            }

            return true;
        };


        // =================================================
        // REFRESH AUTHORITATIVE WALLET
        // =================================================
        //
        // Only used when another wallet operation
        // changed Redux during the daily login request.
        //
        // Normal daily login does not call this function.
        //
        // Maximum: one additional user request per claim.
        // =================================================

        const refreshWalletBalance = async (request) => {

            if (!isCurrentRequest(request)) {
                return false;
            }

            const snapshot = getWalletSnapshot();

            try {

                const response = await AuthService.getUser({

                    signal: request.controller.signal,
                });

                if (!isCurrentRequest(request)) {
                    return false;
                }

                const user = response?.user ?? response;

                const responseUserId =
                    normalizeDailyLoginUserId(
                        user?.id ?? user?.pk
                    );

                if (responseUserId !== request.userId) {

                    throw createDailyLoginAccountChangedError();
                }

                const balance = normalizeBalance(
                    user?.coins
                );

                if (
                    balance === null ||
                    balance < 0
                ) {
                    return false;
                }


                // =========================================
                // DO NOT OVERWRITE A NEWER WALLET UPDATE
                // =========================================

                return applyWalletBalance(
                    balance,
                    snapshot,
                    request
                );

            } catch (error) {

                if (
                    !isCurrentRequest(request) ||
                    isDailyLoginRequestCanceled(error)
                ) {
                    return false;
                }

                if (isDailyLoginAccountChanged(error)) {

                    blockCurrentAccount(request);

                    return false;
                }

                if (process.env.NODE_ENV !== "production") {

                    console.warn(
                        "Daily F Coin wallet refresh failed."
                    );
                }

                return false;
            }
        };


        // =================================================
        // REWARD TOAST
        // =================================================

        const showRewardToast = (response) => {

            if (
                response.awarded !== true ||
                !Number.isSafeInteger(response.amount) ||
                response.amount <= 0
            ) {
                return;
            }

            siteToast.success(
                `🎁 Kunlik bonus olindi! +${response.amount} F Coin`
            );
        };


        // =================================================
        // DAILY LOGIN CHECK
        // =================================================

        async function checkDailyLogin() {

            // =============================================
            // BASIC GUARDS
            // =============================================

            if (
                disposed ||
                !ownerId ||
                !authReady ||
                blockedOwnerId === ownerId ||
                !isPageVisible() ||
                pendingRequest
            ) {
                return;
            }

            const userId = ownerId;

            const version = sessionVersion;

            if (!isCurrentSession(userId, version)) {
                return;
            }


            // =============================================
            // CACHE FIRST
            // =============================================

            const cache = getDailyLoginCache(
                userId
            );

            if (cache) {

                scheduleNextCheck(
                    cache.nextEligibleAt
                );

                return;
            }


            // =============================================
            // RETRY COOLDOWN
            // =============================================

            if (Date.now() < retryAfter) {
                return;
            }


            // =============================================
            // REQUEST CONTEXT
            // =============================================

            const controller = new AbortController();

            const request = {

                userId,

                version,

                controller,

                walletSnapshot:
                    getWalletSnapshot(),
            };

            pendingRequest = request;


            try {

                // =========================================
                // BACKEND CLAIM
                // =========================================

                const response = await (
                    DailyLoginCoinService.claimDailyLogin({

                        expectedUserId: userId,

                        signal: controller.signal,
                    })
                );


                // =========================================
                // VERIFY CURRENT REQUEST
                // =========================================

                if (!isCurrentRequest(request)) {
                    return;
                }


                // =========================================
                // RESPONSE OWNER PROTECTION
                // =========================================

                if (response.user_id !== userId) {

                    throw createDailyLoginAccountChangedError();
                }


                // =========================================
                // SAVE CONFIRMED REWARD
                // =========================================

                const cacheSaved = saveDailyLoginCache(
                    userId,
                    response
                );

                retryAfter = cacheSaved
                    ? 0
                    : Date.now() + RETRY_COOLDOWN_MS;


                // =========================================
                // NORMAL WALLET SYNCHRONIZATION
                // =========================================

                const balanceApplied = applyWalletBalance(
                    response.balance,
                    request.walletSnapshot,
                    request
                );


                // =========================================
                // PARALLEL WALLET UPDATE RECOVERY
                // =========================================

                if (
                    !balanceApplied &&
                    isCurrentRequest(request)
                ) {

                    await refreshWalletBalance(
                        request
                    );
                }


                // =========================================
                // VERIFY SESSION AFTER WALLET REFRESH
                // =========================================

                if (!isCurrentRequest(request)) {
                    return;
                }


                // =========================================
                // SUCCESS TOAST
                // =========================================

                showRewardToast(
                    response
                );


                // =========================================
                // NEXT DAILY REWARD
                // =========================================

                if (cacheSaved) {

                    scheduleNextCheck(
                        response.next_eligible_timestamp
                    );
                }

            } catch (error) {

                // =========================================
                // IGNORE OUTDATED OR CANCELED REQUESTS
                // =========================================

                if (
                    !isCurrentRequest(request) ||
                    isDailyLoginRequestCanceled(error)
                ) {
                    return;
                }


                // =========================================
                // CROSS-TAB ACCOUNT MISMATCH
                // =========================================

                if (isDailyLoginAccountChanged(error)) {

                    blockCurrentAccount(
                        request
                    );

                    return;
                }


                // =========================================
                // NON-BLOCKING REQUEST FAILURE
                // =========================================

                retryAfter =
                    Date.now() +
                    RETRY_COOLDOWN_MS;

                if (process.env.NODE_ENV !== "production") {

                    console.warn(
                        "Daily F Coin request failed.",
                        error?.response?.status ??
                        error?.code ??
                        "UNKNOWN_ERROR"
                    );
                }

            } finally {

                if (pendingRequest === request) {

                    pendingRequest = null;
                }
            }
        }


        // =================================================
        // REDUX STATE CHANGES
        // =================================================

        const handleAuthChange = () => {

            if (disposed) {
                return;
            }

            const state = store.getState();


            // =============================================
            // OBSERVE WALLET WITHOUT NETWORK REQUESTS
            // =============================================

            observeWalletChanges(
                state
            );

            const nextOwnerId = getAuthUserId(
                state
            );

            const nextAuthReady = isAuthReady(
                state
            );

            const ownerChanged =
                nextOwnerId !== ownerId;

            const readinessChanged =
                nextAuthReady !== authReady;


            // =============================================
            // IGNORE UNRELATED REDUX CHANGES
            // =============================================

            if (
                !ownerChanged &&
                !readinessChanged
            ) {
                return;
            }


            // =============================================
            // INVALIDATE PREVIOUS AUTH SESSION
            // =============================================

            if (
                ownerChanged ||
                !nextAuthReady
            ) {

                sessionVersion += 1;

                cancelPendingRequest();

                clearNextCheck();

                retryAfter = 0;
            }


            // =============================================
            // RESET ACCOUNT BLOCK ON OWNER CHANGE
            // =============================================

            if (ownerChanged) {

                blockedOwnerId = null;
            }

            ownerId = nextOwnerId;

            authReady = nextAuthReady;


            // =============================================
            // NEW AUTHENTICATED SESSION
            // =============================================

            if (
                ownerId &&
                authReady &&
                blockedOwnerId !== ownerId
            ) {

                const expectedOwner = ownerId;

                const expectedVersion =
                    sessionVersion;

                Promise.resolve().then(() => {

                    if (
                        isCurrentSession(
                            expectedOwner,
                            expectedVersion
                        )
                    ) {

                        void checkDailyLogin();
                    }
                });
            }
        };


        // =================================================
        // WINDOW FOCUS
        // =================================================

        const handleWindowFocus = () => {

            if (isPageVisible()) {

                void checkDailyLogin();
            }
        };


        // =================================================
        // DOCUMENT VISIBILITY
        // =================================================

        const handleVisibilityChange = () => {

            if (!isPageVisible()) {

                clearNextCheck();

                return;
            }

            void checkDailyLogin();
        };


        // =================================================
        // NETWORK RESTORED
        // =================================================

        const handleOnline = () => {

            retryAfter = 0;

            if (isPageVisible()) {

                void checkDailyLogin();
            }
        };


        // =================================================
        // REDUX SUBSCRIPTION
        // =================================================

        const unsubscribe = store.subscribe(
            handleAuthChange
        );


        // =================================================
        // GLOBAL EVENT LISTENERS
        // =================================================

        window.addEventListener(
            "focus",
            handleWindowFocus
        );

        window.addEventListener(
            "online",
            handleOnline
        );

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );


        // =================================================
        // INITIAL AUTH CHECK
        // =================================================

        handleAuthChange();


        // =================================================
        // CLEANUP
        // =================================================

        return () => {

            disposed = true;

            sessionVersion += 1;

            unsubscribe();

            clearNextCheck();

            cancelPendingRequest();

            window.removeEventListener(
                "focus",
                handleWindowFocus
            );

            window.removeEventListener(
                "online",
                handleOnline
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };

    }, [store]);
};


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default useDailyLoginCoin;
