// src/hooks/fcoin/useFCoinWallet.js

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useSelector,
    useStore,
} from "react-redux";

// =========================================================
// REDUX AUTHENTICATION
// =========================================================

import {
    syncWalletBalance,
} from "../../features/auth/Auth";

// =========================================================
// COIN SERVICE
// =========================================================

import CoinService, {
    isCoinRequestCanceled,
    normalizeCoinBalance,
} from "../../services/coin";

// =========================================================
// FCOIN UTILITIES
// =========================================================

import {
    FCOIN_DEFAULT_PAGE,
    FCOIN_DEFAULT_PAGE_SIZE,
    FCOIN_DEFAULT_FILTER,
    FCOIN_PAGE_SIZES,
    FCOIN_WALLET_STATUS,

    isPositiveInteger,
    isValidFCoinFilter,
    isValidFCoinPageSize,

    getFCoinOwnerKey,
    normalizeFCoinUsername,

    createFCoinQuery,
    isSameFCoinQuery,
    createFCoinRequestKey,

    validateFCoinWalletResponse,
    supportsFCoinDirectionFiltering,

    getFCoinHttpStatus,
    normalizeFCoinError,
    createFCoinAuthError,
} from "../../utils/fcoin/fcoinUtils";

// =========================================================
// CONSTANTS
// =========================================================

const EMPTY_TRANSACTIONS = Object.freeze([]);

const {
    IDLE,
    LOADING,
    SUCCESS,
    ERROR,
} = FCOIN_WALLET_STATUS;

// =========================================================
// PRIVATE HISTORY STATE
// =========================================================

function createHistoryState(
    ownerKey = null
) {
    return {
        ownerKey,

        requestKey: null,

        status: IDLE,

        error: null,

        data: null,

        lastBalance: null,

        balanceAuthSnapshot: null,

        directionFilteringEnabled: false,
    };
}

// =========================================================
// AUTHENTICATION SELECTORS
// =========================================================

const selectAuthUser = (state) =>
    state.auth?.user ?? null;

const selectAuthLoading = (state) =>
    state.auth?.isLoading ?? false;

const selectWalletOwnerKey = (state) =>
    getFCoinOwnerKey(state.auth);

// =========================================================
// MAIN FCOIN WALLET HOOK
// =========================================================

export default function useFCoinWallet() {
    const store = useStore();

    // =====================================================
    // SUCCESSFUL REQUEST REFERENCE
    //
    // Prevent duplicate requests caused by the wallet's
    // own Redux balance synchronization.
    // =====================================================

    const completedRequestRef = useRef(null);

    // =====================================================
    // AUTHENTICATED USER
    // =====================================================

    const authUser = useSelector(
        selectAuthUser
    );

    const authLoading = useSelector(
        selectAuthLoading
    );

    const ownerKey = useSelector(
        selectWalletOwnerKey
    );

    const canRequest =
        Boolean(ownerKey) &&
        !authLoading;

    const username = ownerKey
        ? normalizeFCoinUsername(
            authUser?.username
        )
        : "";

    const authBalance = ownerKey
        ? normalizeCoinBalance(
            authUser?.coins
        )
        : null;

    // =====================================================
    // LOCAL QUERY STATE
    // =====================================================

    const [
        storedQuery,
        setStoredQuery,
    ] = useState(
        () => createFCoinQuery(ownerKey)
    );

    const query =
        storedQuery.ownerKey === ownerKey
            ? storedQuery
            : createFCoinQuery(ownerKey);

    const {
        filter,
        page,
        pageSize,
        revision,
    } = query;

    // =====================================================
    // PRIVATE HISTORY STATE
    // =====================================================

    const [
        history,
        setHistory,
    ] = useState(
        () => createHistoryState(ownerKey)
    );

    const ownedHistory =
        history.ownerKey === ownerKey
            ? history
            : null;

    // =====================================================
    // RESET QUERY WHEN ACCOUNT CHANGES
    // =====================================================

    useEffect(() => {
        setStoredQuery((previous) => {
            if (
                previous.ownerKey === ownerKey
            ) {
                return previous;
            }

            return createFCoinQuery(
                ownerKey
            );
        });
    }, [ownerKey]);

    // =====================================================
    // UNIQUE REQUEST KEY
    //
    // External Redux balance changes trigger a fresh
    // history request.
    // =====================================================

    const requestKey = createFCoinRequestKey({
        ownerKey,
        filter,
        page,
        pageSize,
        revision,
        authBalance,
    });

    const currentHistory =
        ownedHistory?.requestKey === requestKey
            ? ownedHistory
            : null;

    // =====================================================
    // LOAD PRIVATE TRANSACTION HISTORY
    // =====================================================

    useEffect(() => {
        // ================================================
        // AUTHENTICATION GUARD
        // ================================================

        if (!canRequest) {
            completedRequestRef.current = null;

            setHistory((previous) => {
                if (
                    previous.ownerKey === ownerKey &&
                    previous.requestKey === null &&
                    previous.lastBalance === null &&
                    previous.data === null &&
                    previous.status === IDLE
                ) {
                    return previous;
                }

                return createHistoryState(
                    ownerKey
                );
            });

            return undefined;
        }

        // ================================================
        // DUPLICATE REQUEST GUARD
        //
        // If the wallet itself updated Redux, its
        // successful response is already available.
        // ================================================

        if (
            completedRequestRef.current ===
            requestKey
        ) {
            return undefined;
        }

        completedRequestRef.current = null;

        // ================================================
        // REQUEST LIFECYCLE
        // ================================================

        const controller =
            new AbortController();

        let active = true;

        const requestedQuery = {
            ownerKey,
            filter,
            page,
            pageSize,
            revision,
        };

        // ================================================
        // VERIFY LIVE AUTHENTICATION CONTEXT
        // ================================================

        const isCurrentRequest = () => {
            if (
                !active ||
                controller.signal.aborted
            ) {
                return false;
            }

            const latestAuth =
                store.getState().auth;

            if (
                latestAuth?.isLoading ||
                getFCoinOwnerKey(latestAuth) !==
                    ownerKey
            ) {
                return false;
            }

            const latestBalance =
                normalizeCoinBalance(
                    latestAuth?.user?.coins
                );

            return latestBalance === authBalance;
        };

        // ================================================
        // ACCOUNT CHANGE GUARD
        //
        // Invalidate the request immediately if the
        // authenticated account changes before React's
        // effect cleanup runs.
        // ================================================

        const unsubscribe = store.subscribe(() => {
            const latestAuth =
                store.getState().auth;

            if (
                latestAuth?.isLoading ||
                getFCoinOwnerKey(latestAuth) !==
                    ownerKey
            ) {
                active = false;

                controller.abort();
            }
        });

        // ================================================
        // REQUEST START
        // ================================================

        setHistory((previous) => {
            const base =
                previous.ownerKey === ownerKey
                    ? previous
                    : createHistoryState(ownerKey);

            return {
                ...base,

                ownerKey,

                requestKey,

                status: LOADING,

                error: null,

                data: null,
            };
        });

        // ================================================
        // ASYNC API REQUEST
        // ================================================

        async function loadHistory() {
            try {
                const response =
                    await CoinService.getCoins(
                        page,
                        pageSize,
                        {
                            direction: filter,

                            signal:
                                controller.signal,
                        }
                    );

                if (!isCurrentRequest()) {
                    return;
                }

                // ========================================
                // VALIDATE SERVER RESPONSE
                // ========================================

                const data =
                    validateFCoinWalletResponse(
                        response,
                        {
                            filter,
                            page,
                            pageSize,
                        }
                    );

                const serverBalance =
                    normalizeCoinBalance(
                        data.balance
                    );

                const filterSupported =
                    supportsFCoinDirectionFiltering(
                        data
                    );

                // ========================================
                // SYNCHRONIZE AUTH WALLET BALANCE
                //
                // Update only the authenticated user's
                // coin balance.
                //
                // Never call signUserSuccess here.
                // ========================================

                if (
                    serverBalance !== null &&
                    serverBalance !== authBalance
                ) {
                    const latestUser =
                        store.getState()
                            .auth?.user;

                    store.dispatch(
                        syncWalletBalance({
                            ownerId:
                                latestUser?.id,

                            expectedBalance:
                                authBalance,

                            balance:
                                serverBalance,
                        })
                    );
                }

                // ========================================
                // VERIFY ACCOUNT AFTER DISPATCH
                // ========================================

                const synchronizedAuth =
                    store.getState().auth;

                if (
                    !active ||
                    controller.signal.aborted ||
                    synchronizedAuth?.isLoading ||
                    getFCoinOwnerKey(
                        synchronizedAuth
                    ) !== ownerKey
                ) {
                    return;
                }

                const synchronizedBalance =
                    normalizeCoinBalance(
                        synchronizedAuth
                            ?.user?.coins
                    );

                // Ignore a response if another update
                // changed the balance during dispatch.

                if (
                    serverBalance !== null &&
                    synchronizedBalance !==
                        serverBalance
                ) {
                    setHistory((previous) => {
                        if (
                            previous.ownerKey !== ownerKey ||
                            previous.requestKey !== requestKey
                        ) {
                            return previous;
                        }

                        return {
                            ...previous,

                            status: ERROR,

                            data: null,

                            error: {
                                status: null,

                                code:
                                    "COIN_BALANCE_SYNC_CONFLICT",

                                isNetworkError: false,
                            },
                        };
                    });

                    return;
                }

                // ========================================
                // REBUILD REQUEST KEY AFTER SYNC
                //
                // Redux balance may have changed.
                // Mark the corresponding successful
                // request as already completed.
                // ========================================

                const completedKey =
                    createFCoinRequestKey({
                        ownerKey,
                        filter,
                        page,
                        pageSize,
                        revision,

                        authBalance:
                            synchronizedBalance,
                    });

                completedRequestRef.current =
                    completedKey;

                // ========================================
                // REQUEST SUCCESS
                // ========================================

                setHistory((previous) => {
                    if (
                        previous.ownerKey !==
                            ownerKey ||
                        previous.requestKey !==
                            requestKey
                    ) {
                        return previous;
                    }

                    return {
                        ...previous,

                        requestKey:
                            completedKey,

                        status: SUCCESS,

                        error: null,

                        data,

                        lastBalance:
                            serverBalance ??
                            previous.lastBalance,

                        balanceAuthSnapshot:
                            serverBalance !== null
                                ? synchronizedBalance
                                : previous
                                    .balanceAuthSnapshot,

                        directionFilteringEnabled:
                            filterSupported,
                    };
                });

            } catch (error) {
                // ========================================
                // IGNORE REPLACED REQUESTS
                // ========================================

                if (!isCurrentRequest()) {
                    return;
                }

                const status =
                    getFCoinHttpStatus(error);

                // ========================================
                // INVALID PAGE RECOVERY
                //
                // If a page no longer exists, recover
                // by loading page one.
                // ========================================

                if (
                    status === 404 &&
                    page > 1
                ) {
                    setStoredQuery((previous) => {
                        if (
                            !isSameFCoinQuery(
                                previous,
                                requestedQuery
                            )
                        ) {
                            return previous;
                        }

                        return {
                            ...previous,

                            page:
                                FCOIN_DEFAULT_PAGE,

                            revision:
                                previous.revision + 1,
                        };
                    });

                    return;
                }

                // ========================================
                // SAFE REQUEST ERROR
                // ========================================

                const safeError =
                    isCoinRequestCanceled(error)
                        ? {
                            status: null,

                            code:
                                "COIN_REQUEST_CANCELED",

                            isNetworkError: false,
                        }
                        : normalizeFCoinError(
                            error
                        );

                const unauthorized =
                    status === 401 ||
                    status === 403;

                // ========================================
                // REQUEST FAILURE
                // ========================================

                setHistory((previous) => {
                    if (
                        previous.ownerKey !==
                            ownerKey ||
                        previous.requestKey !==
                            requestKey
                    ) {
                        return previous;
                    }

                    return {
                        ...previous,

                        status: ERROR,

                        error: safeError,

                        data: null,

                        lastBalance:
                            unauthorized
                                ? null
                                : previous.lastBalance,

                        balanceAuthSnapshot:
                            unauthorized
                                ? null
                                : previous
                                    .balanceAuthSnapshot,

                        directionFilteringEnabled:
                            unauthorized
                                ? false
                                : previous
                                    .directionFilteringEnabled,
                    };
                });
            }
        }

        void loadHistory();

        // ================================================
        // CLEANUP
        // ================================================

        return () => {
            active = false;

            unsubscribe();

            controller.abort();
        };

    }, [
        store,

        canRequest,
        ownerKey,

        filter,
        page,
        pageSize,
        revision,

        authBalance,
        requestKey,
    ]);

    // =====================================================
    // REQUEST STATUS
    // =====================================================

    let status = IDLE;

    let error = null;

    if (authLoading) {
        status = LOADING;

    } else if (!ownerKey) {
        status = ERROR;

        error = createFCoinAuthError();

    } else if (!currentHistory) {
        status = LOADING;

    } else {
        status = currentHistory.status;

        error = currentHistory.error;
    }

    const isLoading =
        status === IDLE ||
        status === LOADING;

    const isReady =
        status === SUCCESS;

    const hasError =
        status === ERROR;

    const accessDenied =
        hasError &&
        [401, 403].includes(
            getFCoinHttpStatus(error)
        );

    // =====================================================
    // CURRENT RESPONSE
    // =====================================================

    const data =
        isReady && canRequest
            ? currentHistory?.data ?? null
            : null;

    const transactions =
        data?.results ??
        EMPTY_TRANSACTIONS;

    const count =
        data?.count ?? 0;

    const currentPage =
        data?.page ?? page;

    const totalPages =
        data?.total_pages ?? 0;

    const next =
        data?.next ?? null;

    const previous =
        data?.previous ?? null;

    const hasTransactions =
        transactions.length > 0;

    // =====================================================
    // DIRECTION FILTER SUPPORT
    // =====================================================

    const directionFilteringEnabled =
        canRequest &&
        !accessDenied &&
        ownedHistory?.directionFilteringEnabled === true;

    // =====================================================
    // WALLET BALANCE
    // =====================================================

    const lastServerBalance =
        ownedHistory?.lastBalance ?? null;

    const reduxBalanceChanged =
        authBalance !== null &&
        ownedHistory?.balanceAuthSnapshot !==
            authBalance;

    let balance = null;

    if (
        canRequest &&
        !accessDenied
    ) {
        if (
            lastServerBalance !== null &&
            !reduxBalanceChanged
        ) {
            balance = lastServerBalance;
        } else {
            balance =
                authBalance ??
                lastServerBalance;
        }
    }

    const confirmedCurrentBalance =
        normalizeCoinBalance(
            data?.balance
        );

    const balanceLoading =
        authLoading ||
        (
            isLoading &&
            canRequest
        );

    const balanceStale =
        balance !== null &&
        (
            hasError ||
            (
                isReady &&
                confirmedCurrentBalance === null
            )
        );

    const isInitialLoading =
        isLoading &&
        lastServerBalance === null;

    const isRefreshing =
        isLoading &&
        lastServerBalance !== null;

    // =====================================================
    // NAVIGATION STATE
    // =====================================================

    const disabled =
        !canRequest ||
        accessDenied;

    const canGoPrevious =
        isReady &&
        currentPage > 1 &&
        Boolean(previous);

    const canGoNext =
        isReady &&
        currentPage < totalPages &&
        Boolean(next);

    // =====================================================
    // GUARDED QUERY UPDATE
    // =====================================================

    const updateQuery = useCallback(
        (updater) => {
            const latestAuth =
                store.getState().auth;

            if (
                !ownerKey ||
                latestAuth?.isLoading ||
                getFCoinOwnerKey(latestAuth) !==
                    ownerKey
            ) {
                return;
            }

            setStoredQuery((previousQuery) => {
                const base =
                    previousQuery.ownerKey ===
                        ownerKey
                        ? previousQuery
                        : createFCoinQuery(
                            ownerKey
                        );

                return updater(base);
            });
        },
        [
            store,
            ownerKey,
        ]
    );

    // =====================================================
    // CHANGE TRANSACTION FILTER
    // =====================================================

    const handleFilterChange = useCallback(
        (nextFilter) => {
            if (
                disabled ||
                isLoading ||
                !directionFilteringEnabled ||
                !isValidFCoinFilter(nextFilter)
            ) {
                return;
            }

            updateQuery((previousQuery) => {
                if (
                    previousQuery.filter ===
                    nextFilter
                ) {
                    return previousQuery;
                }

                return {
                    ...previousQuery,

                    filter: nextFilter,

                    page: FCOIN_DEFAULT_PAGE,

                    revision:
                        previousQuery.revision + 1,
                };
            });
        },
        [
            disabled,
            isLoading,
            directionFilteringEnabled,
            updateQuery,
        ]
    );

    // =====================================================
    // CHANGE PAGE SIZE
    // =====================================================

    const handlePageSizeChange = useCallback(
        (nextPageSize) => {
            if (
                disabled ||
                isLoading ||
                !isValidFCoinPageSize(
                    nextPageSize
                )
            ) {
                return;
            }

            updateQuery((previousQuery) => {
                if (
                    previousQuery.pageSize ===
                    nextPageSize
                ) {
                    return previousQuery;
                }

                return {
                    ...previousQuery,

                    pageSize:
                        nextPageSize,

                    page:
                        FCOIN_DEFAULT_PAGE,

                    revision:
                        previousQuery.revision + 1,
                };
            });
        },
        [
            disabled,
            isLoading,
            updateQuery,
        ]
    );

    // =====================================================
    // CHANGE CURRENT PAGE
    // =====================================================

    const handlePageChange = useCallback(
        (nextPage) => {
            if (
                disabled ||
                isLoading ||
                !isPositiveInteger(nextPage) ||
                nextPage === currentPage
            ) {
                return;
            }

            if (
                nextPage !== FCOIN_DEFAULT_PAGE
            ) {
                if (
                    !isReady ||
                    nextPage > totalPages
                ) {
                    return;
                }
            }

            updateQuery((previousQuery) => ({
                ...previousQuery,

                page: nextPage,

                revision:
                    previousQuery.revision + 1,
            }));
        },
        [
            disabled,
            isLoading,
            isReady,

            currentPage,
            totalPages,

            updateQuery,
        ]
    );

    // =====================================================
    // PREVIOUS PAGE
    // =====================================================

    const handlePreviousPage = useCallback(() => {
        if (canGoPrevious) {
            handlePageChange(
                currentPage - 1
            );
        }
    }, [
        canGoPrevious,
        currentPage,
        handlePageChange,
    ]);

    // =====================================================
    // NEXT PAGE
    // =====================================================

    const handleNextPage = useCallback(() => {
        if (canGoNext) {
            handlePageChange(
                currentPage + 1
            );
        }
    }, [
        canGoNext,
        currentPage,
        handlePageChange,
    ]);

    // =====================================================
    // REFRESH WALLET
    // =====================================================

    const handleRefresh = useCallback(() => {
        if (
            disabled ||
            isLoading
        ) {
            return;
        }

        updateQuery((previousQuery) => ({
            ...previousQuery,

            revision:
                previousQuery.revision + 1,
        }));
    }, [
        disabled,
        isLoading,
        updateQuery,
    ]);

    // =====================================================
    // RESET FILTERS AND PAGINATION
    // =====================================================

    const handleReset = useCallback(() => {
        if (
            disabled ||
            isLoading
        ) {
            return;
        }

        updateQuery((previousQuery) => ({
            ...previousQuery,

            filter:
                FCOIN_DEFAULT_FILTER,

            page:
                FCOIN_DEFAULT_PAGE,

            pageSize:
                FCOIN_DEFAULT_PAGE_SIZE,

            revision:
                previousQuery.revision + 1,
        }));
    }, [
        disabled,
        isLoading,
        updateQuery,
    ]);

    // =====================================================
    // PUBLIC WALLET INTERFACE
    //
    // Preserve compatibility with FCoin.jsx and all
    // existing wallet and transaction components.
    // =====================================================

    return {
        // Authentication.

        authUser:
            ownerKey
                ? authUser
                : null,

        username,

        isAuthenticated:
            Boolean(ownerKey),

        authLoading,

        disabled,

        // Wallet balance.

        balance,

        balanceLoading,

        balanceStale,

        // Transaction data.

        transactions,

        items: transactions,

        count,

        hasTransactions,

        // Request state.

        status,

        error,

        isLoading,

        isInitialLoading,

        isRefreshing,

        isReady,

        hasError,

        // Filters.

        filter,

        directionFilteringEnabled,

        // Pagination.

        currentPage,

        pageSize,

        totalPages,

        next,

        previous,

        canGoPrevious,

        canGoNext,

        pageSizeOptions:
            FCOIN_PAGE_SIZES,

        // Actions.

        handleFilterChange,

        handlePageSizeChange,

        handlePageChange,

        handlePreviousPage,

        handleNextPage,

        handleRefresh,

        handleReset,
    };
}