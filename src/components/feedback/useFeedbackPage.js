
// src/components/feedback/useFeedbackPage.js

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    useNavigate,
} from "react-router-dom";


// =========================================================
// SERVICES
// =========================================================

import FeedbackService, {
    getFeedbackServiceErrorMessage,
    isFeedbackRequestCanceled,
} from "../../services/feedback";


// =========================================================
// REDUX
// =========================================================

import {
    FEEDBACK_DEFAULT_PAGE_SIZE,

    clearMyFeedbackData,

    deleteFeedbackFailure,
    deleteFeedbackStart,
    deleteFeedbackSuccess,

    getFeedbackFailure,
    getFeedbackStart,
    getFeedbackSuccess,

    getFeedbackStatsFailure,
    getFeedbackStatsStart,
    getFeedbackStatsSuccess,

    getMyFeedbackFailure,
    getMyFeedbackStart,
    getMyFeedbackSuccess,

    postFeedbackSuccess,

    selectFeedbackState,

    updateFeedbackFailure,
    updateFeedbackStart,
    updateFeedbackSuccess,
} from "../../features/feedback";


// =========================================================
// SHARED UI
// =========================================================

import {
    siteToast,
} from "../ui/AuthToast";


// =========================================================
// FEEDBACK HELPERS
// =========================================================

import {
    FEEDBACK_STATUS_FILTERS,
    canModifyFeedback,
} from "./feedbackHelpers";


// =========================================================
// CONSTANTS
// =========================================================

const DEFAULT_STATUS = "all";

const EMPTY_FEEDBACKS = Object.freeze([]);

const REQUEST_PHASE = Object.freeze({
    IDLE: "idle",
    LOADING: "loading",
    SUCCESS: "success",
    ERROR: "error",
});


// =========================================================
// DEFAULT PAGINATION
// =========================================================

const createPaginationState = () => ({
    count: 0,

    page: 1,

    pageSize: FEEDBACK_DEFAULT_PAGE_SIZE,

    totalPages: 1,

    next: null,

    previous: null,

    hasNext: false,

    hasPrevious: false,
});


// =========================================================
// DEFAULT QUERY STATE
// =========================================================

const createMyQueryState = () => ({
    status: null,

    phase: REQUEST_PHASE.IDLE,

    error: null,
});


// =========================================================
// POSITIVE INTEGER
// =========================================================

const toPositiveInteger = (
    value,
    fallback = null
) => {
    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number <= 0
    ) {
        return fallback;
    }

    return number;
};


// =========================================================
// NON-NEGATIVE INTEGER
// =========================================================

const toNonNegativeInteger = (
    value,
    fallback = 0
) => {
    if (
        value === null ||
        value === undefined ||
        (
            typeof value !== "number" &&
            typeof value !== "string"
        ) ||
        (
            typeof value === "string" &&
            !value.trim()
        )
    ) {
        return fallback;
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
        return fallback;
    }

    return Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.trunc(number)
    );
};


// =========================================================
// NORMALIZE PAGINATION
// =========================================================

const normalizePagination = (
    response,
    requestedPage = 1
) => {
    if (Array.isArray(response)) {
        return {
            count: response.length,

            page: 1,

            pageSize: FEEDBACK_DEFAULT_PAGE_SIZE,

            totalPages: 1,

            next: null,

            previous: null,

            hasNext: false,

            hasPrevious: false,
        };
    }

    const source =
        response &&
        typeof response === "object"

            ? response

            : {};

    const results =
        Array.isArray(source.results)

            ? source.results

            : EMPTY_FEEDBACKS;

    const count = toNonNegativeInteger(
        source.count,
        results.length
    );

    const pageSize = toPositiveInteger(
        source.page_size,

        FEEDBACK_DEFAULT_PAGE_SIZE
    );

    const calculatedTotalPages = Math.max(
        1,

        Math.ceil(count / pageSize)
    );

    const totalPages = toPositiveInteger(
        source.total_pages,

        calculatedTotalPages
    );

    const page = Math.min(
        toPositiveInteger(
            source.page,

            requestedPage
        ),

        totalPages
    );

    const next =
        source.next ?? null;

    const previous =
        source.previous ?? null;

    return {
        count,

        page,

        pageSize,

        totalPages,

        next,

        previous,

        hasNext:
            Boolean(next) ||
            page < totalPages,

        hasPrevious:
            Boolean(previous) ||
            page > 1,
    };
};


// =========================================================
// VALIDATE FEEDBACK STATUS
//
// All supported frontend statuses remain available:
//
// all
// pending
// in_progress
// approved
// rejected
// =========================================================

const isValidFeedbackStatus = (value) => {
    return FEEDBACK_STATUS_FILTERS.some(
        (item) => item.value === value
    );
};


// =========================================================
// NORMALIZE STATUS
// =========================================================

const normalizeFeedbackStatus = (value) => {
    const status = String(
        value ?? DEFAULT_STATUS
    ).trim().toLowerCase();

    return isValidFeedbackStatus(status)

        ? status

        : DEFAULT_STATUS;
};


// =========================================================
// API STATUS
//
// "all" is a frontend-only filter.
//
// Other statuses are passed without modification.
// =========================================================

const getApiFeedbackStatus = (status) => {
    const normalizedStatus =
        normalizeFeedbackStatus(status);

    return normalizedStatus === DEFAULT_STATUS

        ? ""

        : normalizedStatus;
};


// =========================================================
// FEEDBACK ID
// =========================================================

const getFeedbackId = (feedback) => {
    const id = Number(
        feedback?.id ?? feedback
    );

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        return null;
    }

    return id;
};


// =========================================================
// PAGE VALIDATION
// =========================================================

const getValidPage = (value) => (
    toPositiveInteger(value, null)
);


// =========================================================
// ABORT REQUEST
//
// Clear the reference before aborting.
//
// An aborted request must never update the current
// request's Redux state.
// =========================================================

const abortRequest = (controllerRef) => {
    const controller =
        controllerRef.current;

    controllerRef.current = null;

    if (controller) {
        controller.abort();
    }
};


// =========================================================
// CURRENT REQUEST VALIDATION
// =========================================================

const isCurrentRequest = (
    controllerRef,
    controller
) => {
    return (
        controllerRef.current === controller &&

        !controller.signal.aborted
    );
};


// =========================================================
// REQUEST ERROR
// =========================================================

const resolveRequestError = (
    error,
    fallback
) => {
    if (isFeedbackRequestCanceled(error)) {
        return "So‘rov bekor qilindi. Qayta urinib ko‘ring.";
    }

    return getFeedbackServiceErrorMessage(
        error,
        fallback
    );
};


// =========================================================
// FSOCIETY — FEEDBACK PAGE CONTROLLER
//
// Responsibilities:
//
// - Authentication
// - Public feedback list
// - Personal feedback list
// - Query-aware status filtering
// - Pagination
// - Statistics
// - Create / Edit / Delete
// - Request cancellation
// - Stale request protection
// - Independent loading states
// - Error handling
//
// No UI components.
// No direct DOM manipulation.
// =========================================================

const useFeedbackPage = () => {

    // =====================================================
    // ROUTER AND REDUX
    // =====================================================

    const dispatch = useDispatch();

    const navigate = useNavigate();


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const isLoggedIn = useSelector(
        (state) => Boolean(
            state?.auth?.isLoggedIn
        )
    );


    // =====================================================
    // REDUX FEEDBACK STATE
    // =====================================================

    const feedbackState = useSelector(
        selectFeedbackState
    );

    const {
        // PUBLIC FEEDBACKS

        feedbacks: publicFeedbacks,

        count: publicCountFromRedux,

        isLoading: isPublicLoading,

        error: publicError,

        hasLoaded: hasPublicLoaded,


        // MY FEEDBACKS

        myFeedbacks: myFeedbacksFromRedux,

        myCount: myCountFromRedux,

        isMyLoading: isMyReduxLoading,


        // STATISTICS

        stats,

        isStatsLoading,

        statsError,

        hasStatsLoaded,


        // MUTATIONS

        isUpdating,

        isDeleting,

        updatingId,

        deletingId,

        mutationError,

    } = feedbackState;


    // =====================================================
    // PAGINATION STATE
    // =====================================================

    const [
        publicPagination,
        setPublicPagination,
    ] = useState(
        createPaginationState
    );

    const [
        myPaginationState,
        setMyPagination,
    ] = useState(
        createPaginationState
    );


    // =====================================================
    // ACTIVE STATUS FILTER
    // =====================================================

    const [
        activeStatus,
        setActiveStatusState,
    ] = useState(DEFAULT_STATUS);


    // =====================================================
    // MY FEEDBACK QUERY STATE
    //
    // Tracks which filter is currently loading,
    // successful or failed.
    // =====================================================

    const [
        myQuery,
        setMyQuery,
    ] = useState(
        createMyQueryState
    );


    // =====================================================
    // RESOLVED STATUS
    //
    // Only a successful API response may update
    // this value.
    //
    // Redux data is displayed only when its status
    // matches the currently selected filter.
    // =====================================================

    const [
        resolvedMyStatus,
        setResolvedMyStatus,
    ] = useState(null);


    // =====================================================
    // CREATE MODAL
    // =====================================================

    const [
        isCreateModalOpen,
        setIsCreateModalOpen,
    ] = useState(false);


    // =====================================================
    // EDIT MODAL
    // =====================================================

    const [
        editingFeedback,
        setEditingFeedback,
    ] = useState(null);

    const isEditModalOpen =
        Boolean(editingFeedback);


    // =====================================================
    // MANUAL REFRESH
    // =====================================================

    const [
        isRefreshing,
        setIsRefreshing,
    ] = useState(false);


    // =====================================================
    // REQUEST CONTROLLERS
    // =====================================================

    const publicControllerRef =
        useRef(null);

    const myControllerRef =
        useRef(null);

    const statsControllerRef =
        useRef(null);


    // =====================================================
    // MUTATION LOCKS
    //
    // Protect against duplicate requests before
    // the next React render.
    // =====================================================

    const mutationLockRef =
        useRef(false);

    const refreshLockRef =
        useRef(false);


    // =====================================================
    // LIFECYCLE REFS
    // =====================================================

    const mountedRef =
        useRef(false);

    const authRef =
        useRef(isLoggedIn);

    const activeStatusRef =
        useRef(activeStatus);

    authRef.current =
        Boolean(isLoggedIn);

    activeStatusRef.current =
        activeStatus;


    // =====================================================
    // SAFE REDUX FEEDBACKS
    // =====================================================

    const safeMyFeedbacks =
        Array.isArray(myFeedbacksFromRedux)

            ? myFeedbacksFromRedux

            : EMPTY_FEEDBACKS;


    // =====================================================
    // QUERY MATCHING
    //
    // Example:
    //
    // Resolved status: pending
    // Active status: in_progress
    //
    // Result:
    // Previous pending cards must not be displayed.
    // =====================================================

    const isMyQueryResolved = Boolean(
        isLoggedIn &&

        resolvedMyStatus === activeStatus
    );

    const isCurrentMyQuery = Boolean(
        isLoggedIn &&

        myQuery.status === activeStatus
    );


    // =====================================================
    // VISIBLE MY FEEDBACKS
    // =====================================================

    const myFeedbacks =
        isMyQueryResolved

            ? safeMyFeedbacks

            : EMPTY_FEEDBACKS;


    // =====================================================
    // VISIBLE MY PAGINATION
    //
    // Do not show pagination from another filter.
    // =====================================================

    const emptyMyPagination = useMemo(
        () => createPaginationState(),

        []
    );

    const myPagination =
        isMyQueryResolved

            ? myPaginationState

            : emptyMyPagination;


    // =====================================================
    // CURRENT PAGINATION REFS
    //
    // Mutation refreshes should use the latest page.
    // =====================================================

    const myPaginationRef =
        useRef(myPagination);

    myPaginationRef.current =
        myPagination;


    // =====================================================
    // CURRENT MY FEEDBACK ERROR
    //
    // Errors from previous filters are not displayed
    // under a new filter.
    // =====================================================

    const myError =
        isCurrentMyQuery &&
        myQuery.phase === REQUEST_PHASE.ERROR

            ? myQuery.error

            : null;


    // =====================================================
    // MY LOADING STATE
    //
    // A changed filter enters loading immediately,
    // before the effect starts the API request.
    // =====================================================

    const isMyLoading = Boolean(
        isLoggedIn &&

        (
            !isCurrentMyQuery ||

            myQuery.phase === REQUEST_PHASE.IDLE ||

            myQuery.phase === REQUEST_PHASE.LOADING ||

            (
                Boolean(isMyReduxLoading) &&

                myQuery.phase !== REQUEST_PHASE.ERROR
            )
        )
    );


    // =====================================================
    // MY LOADED STATE
    // =====================================================

    const hasMyLoaded =
        isMyQueryResolved;


    // =====================================================
    // REQUEST ABORT HELPERS
    // =====================================================

    const abortPublicRequest = useCallback(
        () => {
            abortRequest(
                publicControllerRef
            );
        },

        []
    );

    const abortMyRequest = useCallback(
        () => {
            abortRequest(
                myControllerRef
            );
        },

        []
    );

    const abortStatsRequest = useCallback(
        () => {
            abortRequest(
                statsControllerRef
            );
        },

        []
    );


    // =====================================================
    // COMPONENT LIFECYCLE
    // =====================================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            abortPublicRequest();

            abortMyRequest();

            abortStatsRequest();
        };

    }, [
        abortPublicRequest,

        abortMyRequest,

        abortStatsRequest,
    ]);


    // =====================================================
    // LOAD PUBLIC FEEDBACKS
    // =====================================================

    const loadPublicFeedbacks = useCallback(
        async (pageOverride = 1) => {
            const requestedPage =
                getValidPage(pageOverride);

            if (
                !mountedRef.current ||

                !requestedPage
            ) {
                return false;
            }


            // CANCEL PREVIOUS REQUEST

            abortPublicRequest();

            const controller =
                new AbortController();

            publicControllerRef.current =
                controller;


            // REDUX START

            dispatch(
                getFeedbackStart()
            );


            try {
                const response =
                    await FeedbackService.getFeedbacks({
                        page: requestedPage,

                        pageSize:
                            FEEDBACK_DEFAULT_PAGE_SIZE,

                        signal:
                            controller.signal,
                    });


                // IGNORE OUTDATED RESPONSE

                if (
                    !mountedRef.current ||

                    !isCurrentRequest(
                        publicControllerRef,

                        controller
                    )
                ) {
                    return false;
                }


                // REDUX SUCCESS

                dispatch(
                    getFeedbackSuccess(
                        response
                    )
                );


                // UPDATE PAGINATION

                setPublicPagination(
                    normalizePagination(
                        response,

                        requestedPage
                    )
                );

                return true;

            } catch (error) {

                // IGNORE OUTDATED ERRORS

                if (
                    !mountedRef.current ||

                    !isCurrentRequest(
                        publicControllerRef,

                        controller
                    )
                ) {
                    return false;
                }

                const message =
                    resolveRequestError(
                        error,

                        "Tasdiqlangan feedbacklarni yuklashda xatolik yuz berdi."
                    );

                dispatch(
                    getFeedbackFailure(
                        message
                    )
                );

                return false;

            } finally {

                if (
                    publicControllerRef.current ===
                    controller
                ) {
                    publicControllerRef.current =
                        null;
                }
            }
        },

        [
            abortPublicRequest,

            dispatch,
        ]
    );


    // =====================================================
    // LOAD MY FEEDBACKS
    //
    // Main status filter fix:
    //
    // - New filter starts its own request.
    // - Old filter responses cannot overwrite new data.
    // - Failed requests do not resolve the new filter.
    // - Existing data is retained only when it belongs
    //   to the currently selected filter.
    // =====================================================

    const loadMyFeedbacks = useCallback(
        async ({
            status = DEFAULT_STATUS,

            page = 1,
        } = {}) => {

            // AUTH VALIDATION

            if (
                !mountedRef.current ||

                !authRef.current
            ) {
                return false;
            }


            // PAGE VALIDATION

            const requestedPage =
                getValidPage(page);

            if (!requestedPage) {
                return false;
            }


            // STATUS NORMALIZATION

            const normalizedStatus =
                normalizeFeedbackStatus(
                    status
                );


            // A delayed action must not start a request
            // for a filter the user has already left.

            if (
                activeStatusRef.current !==
                normalizedStatus
            ) {
                return false;
            }


            // ABORT PREVIOUS REQUEST

            abortMyRequest();

            const controller =
                new AbortController();

            myControllerRef.current =
                controller;


            // START QUERY

            setMyQuery({
                status:
                    normalizedStatus,

                phase:
                    REQUEST_PHASE.LOADING,

                error:
                    null,
            });

            dispatch(
                getMyFeedbackStart()
            );


            // CURRENT REQUEST CHECK

            const canApplyResponse = () => (
                mountedRef.current &&

                authRef.current &&

                activeStatusRef.current ===
                    normalizedStatus &&

                isCurrentRequest(
                    myControllerRef,

                    controller
                )
            );


            try {
                const response =
                    await FeedbackService.getMyFeedbacks({
                        status:
                            getApiFeedbackStatus(
                                normalizedStatus
                            ),

                        page:
                            requestedPage,

                        pageSize:
                            FEEDBACK_DEFAULT_PAGE_SIZE,

                        signal:
                            controller.signal,
                    });


                // IGNORE STALE RESPONSE

                if (!canApplyResponse()) {
                    return false;
                }


                // NORMALIZE PAGINATION

                const pagination =
                    normalizePagination(
                        response,

                        requestedPage
                    );


                // STORE SUCCESSFUL RESULTS

                dispatch(
                    getMyFeedbackSuccess(
                        response
                    )
                );

                setMyPagination(
                    pagination
                );


                // IMPORTANT:
                //
                // Mark this filter as resolved only
                // after a successful server response.

                setResolvedMyStatus(
                    normalizedStatus
                );


                // QUERY SUCCESS

                setMyQuery({
                    status:
                        normalizedStatus,

                    phase:
                        REQUEST_PHASE.SUCCESS,

                    error:
                        null,
                });

                return true;

            } catch (error) {

                // OLD REQUEST ERRORS MUST NOT
                // OVERWRITE THE CURRENT QUERY.

                if (!canApplyResponse()) {
                    return false;
                }


                const message =
                    resolveRequestError(
                        error,

                        "Feedbacklaringizni yuklashda xatolik yuz berdi."
                    );


                // REDUX FAILURE

                dispatch(
                    getMyFeedbackFailure(
                        message
                    )
                );


                // QUERY FAILURE

                setMyQuery({
                    status:
                        normalizedStatus,

                    phase:
                        REQUEST_PHASE.ERROR,

                    error:
                        message,
                });


                // IMPORTANT:
                //
                // Do not update resolvedMyStatus here.
                //
                // A failed filter must never make old
                // feedbacks appear as its own results.

                return false;

            } finally {

                if (
                    myControllerRef.current ===
                    controller
                ) {
                    myControllerRef.current =
                        null;
                }
            }
        },

        [
            abortMyRequest,

            dispatch,
        ]
    );


    // =====================================================
    // LOAD FEEDBACK STATISTICS
    // =====================================================

    const loadStats = useCallback(
        async () => {
            if (
                !mountedRef.current ||

                !authRef.current
            ) {
                return false;
            }


            // ABORT PREVIOUS STATISTICS REQUEST

            abortStatsRequest();

            const controller =
                new AbortController();

            statsControllerRef.current =
                controller;


            // REDUX START

            dispatch(
                getFeedbackStatsStart()
            );


            const canApplyResponse = () => (
                mountedRef.current &&

                authRef.current &&

                isCurrentRequest(
                    statsControllerRef,

                    controller
                )
            );


            try {
                const response =
                    await FeedbackService.getMyFeedbackStats({
                        signal:
                            controller.signal,
                    });


                // IGNORE STALE STATISTICS

                if (!canApplyResponse()) {
                    return false;
                }


                dispatch(
                    getFeedbackStatsSuccess(
                        response
                    )
                );

                return true;

            } catch (error) {

                if (!canApplyResponse()) {
                    return false;
                }

                const message =
                    resolveRequestError(
                        error,

                        "Feedback statistikasini yuklashda xatolik yuz berdi."
                    );

                dispatch(
                    getFeedbackStatsFailure(
                        message
                    )
                );

                return false;

            } finally {

                if (
                    statsControllerRef.current ===
                    controller
                ) {
                    statsControllerRef.current =
                        null;
                }
            }
        },

        [
            abortStatsRequest,

            dispatch,
        ]
    );


    // =====================================================
    // INITIAL PUBLIC FEEDBACKS
    // =====================================================

    useEffect(() => {
        loadPublicFeedbacks(1);

        return () => {
            abortPublicRequest();
        };

    }, [
        abortPublicRequest,

        loadPublicFeedbacks,
    ]);


    // =====================================================
    // MY FEEDBACKS — AUTH AND FILTER CHANGE
    // =====================================================

    useEffect(() => {

        // LOGOUT CLEANUP

        if (!isLoggedIn) {

            abortMyRequest();

            abortStatsRequest();


            // CLEAR PRIVATE REDUX DATA

            dispatch(
                clearMyFeedbackData()
            );


            // RESET LOCAL PAGINATION

            setMyPagination(
                createPaginationState()
            );


            // RESET QUERY STATE

            setMyQuery(
                createMyQueryState()
            );

            setResolvedMyStatus(null);


            // RESET FILTER

            setActiveStatusState(
                DEFAULT_STATUS
            );


            // CLOSE PRIVATE MODALS

            setEditingFeedback(null);

            setIsCreateModalOpen(false);

            return undefined;
        }


        // FETCH THE SELECTED FILTER

        loadMyFeedbacks({
            status:
                activeStatus,

            page:
                1,
        });


        // CANCEL REQUEST WHEN FILTER OR AUTH CHANGES

        return () => {
            abortMyRequest();
        };

    }, [
        abortMyRequest,

        abortStatsRequest,

        activeStatus,

        dispatch,

        isLoggedIn,

        loadMyFeedbacks,
    ]);


    // =====================================================
    // INITIAL STATISTICS
    // =====================================================

    useEffect(() => {
        if (!isLoggedIn) {
            abortStatsRequest();

            return undefined;
        }

        loadStats();

        return () => {
            abortStatsRequest();
        };

    }, [
        abortStatsRequest,

        isLoggedIn,

        loadStats,
    ]);


    // =====================================================
    // CHANGE STATUS FILTER
    //
    // Do not wait for the network request to complete.
    // The UI immediately switches to the new filter.
    // =====================================================

    const setActiveStatus = useCallback(
        (nextStatus) => {
            if (
                !authRef.current ||

                mutationLockRef.current
            ) {
                return;
            }

            const normalizedStatus =
                String(
                    nextStatus ?? ""
                ).trim().toLowerCase();


            // INVALID FILTER

            if (
                !isValidFeedbackStatus(
                    normalizedStatus
                )
            ) {
                return;
            }


            // SAME FILTER

            if (
                normalizedStatus ===
                activeStatusRef.current
            ) {
                return;
            }


            // CANCEL THE OLD FILTER REQUEST

            abortMyRequest();


            // UPDATE REF IMMEDIATELY

            activeStatusRef.current =
                normalizedStatus;


            // MARK NEW QUERY AS LOADING

            setMyQuery({
                status:
                    normalizedStatus,

                phase:
                    REQUEST_PHASE.LOADING,

                error:
                    null,
            });


            // INVALIDATE PREVIOUS FILTER RESULTS

            setResolvedMyStatus(null);

            setMyPagination(
                createPaginationState()
            );


            // UPDATE ACTIVE FILTER
            //
            // The effect will fetch page 1.

            setActiveStatusState(
                normalizedStatus
            );
        },

        [
            abortMyRequest,
        ]
    );


    // =====================================================
    // RETRY MY FEEDBACK REQUEST
    // =====================================================

    const retryMyFeedbacks = useCallback(
        () => {
            if (!authRef.current) {
                return Promise.resolve(false);
            }

            return loadMyFeedbacks({
                status:
                    activeStatusRef.current,

                page:
                    myPaginationRef.current.page,
            });
        },

        [
            loadMyFeedbacks,
        ]
    );


    // =====================================================
    // PUBLIC PAGE CHANGE
    // =====================================================

    const handlePublicPageChange = useCallback(
        async (nextPage) => {
            const page =
                getValidPage(nextPage);

            if (
                !page ||

                page > publicPagination.totalPages ||

                page === publicPagination.page ||

                isPublicLoading ||

                publicControllerRef.current
            ) {
                return false;
            }

            return loadPublicFeedbacks(page);
        },

        [
            isPublicLoading,

            loadPublicFeedbacks,

            publicPagination.page,

            publicPagination.totalPages,
        ]
    );


    // =====================================================
    // MY PAGE CHANGE
    // =====================================================

    const handleMyPageChange = useCallback(
        async (nextPage) => {

            if (!authRef.current) {
                return false;
            }

            const page =
                getValidPage(nextPage);


            // PREVENT PAGINATION USING OLD FILTER DATA

            if (
                !page ||

                !isMyQueryResolved ||

                isMyLoading ||

                isUpdating ||

                isDeleting ||

                mutationLockRef.current ||

                myControllerRef.current ||

                page > myPagination.totalPages ||

                page === myPagination.page
            ) {
                return false;
            }

            return loadMyFeedbacks({
                status:
                    activeStatusRef.current,

                page,
            });
        },

        [
            isMyQueryResolved,

            isMyLoading,

            isUpdating,

            isDeleting,

            loadMyFeedbacks,

            myPagination.page,

            myPagination.totalPages,
        ]
    );


    // =====================================================
    // MANUAL REFRESH
    //
    // Existing results remain visible when the
    // current filter is refreshed successfully.
    // =====================================================

    const handleRefresh = useCallback(
        async () => {
            if (
                !mountedRef.current ||

                refreshLockRef.current ||

                mutationLockRef.current
            ) {
                return false;
            }

            refreshLockRef.current =
                true;

            setIsRefreshing(true);

            try {
                const requests = [
                    loadPublicFeedbacks(
                        publicPagination.page
                    ),
                ];


                // PRIVATE REQUESTS

                if (authRef.current) {
                    requests.push(
                        loadMyFeedbacks({
                            status:
                                activeStatusRef.current,

                            page:
                                myPaginationRef.current.page,
                        })
                    );

                    requests.push(
                        loadStats()
                    );
                }


                const results =
                    await Promise.all(requests);

                return results.every(Boolean);

            } finally {

                refreshLockRef.current =
                    false;

                if (mountedRef.current) {
                    setIsRefreshing(false);
                }
            }
        },

        [
            loadMyFeedbacks,

            loadPublicFeedbacks,

            loadStats,

            publicPagination.page,
        ]
    );


    // =====================================================
    // FEEDBACK CREATED
    //
    // New feedback normally starts as pending.
    //
    // Return to the "all" filter and first page.
    //
    // Do not close the success modal here.
    // =====================================================

    const handleCreated = useCallback(
        async (createdFeedback) => {

            // PREVENT PRIVATE DATA UPDATES AFTER LOGOUT

            if (
                !mountedRef.current ||

                !authRef.current
            ) {
                return false;
            }


            // UPDATE REDUX

            if (createdFeedback) {
                dispatch(
                    postFeedbackSuccess(
                        createdFeedback
                    )
                );
            }


            // RESET TO ALL FEEDBACKS

            if (
                activeStatusRef.current !==
                DEFAULT_STATUS
            ) {
                setActiveStatus(
                    DEFAULT_STATUS
                );

                return loadStats();
            }


            // ALREADY ON THE ALL FILTER
            //
            // Reload its first page.

            const results =
                await Promise.all([
                    loadMyFeedbacks({
                        status:
                            DEFAULT_STATUS,

                        page:
                            1,
                    }),

                    loadStats(),
                ]);

            return results.every(Boolean);
        },

        [
            dispatch,

            loadMyFeedbacks,

            loadStats,

            setActiveStatus,
        ]
    );


    // =====================================================
    // OPEN CREATE MODAL
    // =====================================================

    const handleOpenCreate = useCallback(
        () => {
            if (!authRef.current) {
                navigate("/login");

                return;
            }

            setIsCreateModalOpen(true);
        },

        [
            navigate,
        ]
    );


    // =====================================================
    // CLOSE CREATE MODAL
    // =====================================================

    const handleCloseCreate = useCallback(
        () => {
            setIsCreateModalOpen(false);
        },

        []
    );


    // =====================================================
    // OPEN EDIT MODAL
    // =====================================================

    const handleOpenEdit = useCallback(
        (feedback) => {

            if (!authRef.current) {
                navigate("/login");

                return;
            }


            // PREVENT CONCURRENT MUTATIONS

            if (
                mutationLockRef.current ||

                isUpdating ||

                isDeleting
            ) {
                return;
            }


            // FEEDBACK PERMISSION

            if (
                !feedback ||

                !getFeedbackId(feedback) ||

                !canModifyFeedback(feedback)
            ) {
                siteToast.warning(
                    "Bu feedbackni tahrirlash mumkin emas."
                );

                return;
            }

            setEditingFeedback(
                feedback
            );
        },

        [
            isUpdating,

            isDeleting,

            navigate,
        ]
    );


    // =====================================================
    // CLOSE EDIT MODAL
    // =====================================================

    const handleCloseEdit = useCallback(
        () => {
            if (
                isUpdating ||

                mutationLockRef.current
            ) {
                return;
            }

            setEditingFeedback(null);
        },

        [
            isUpdating,
        ]
    );


    // =====================================================
    // UPDATE FEEDBACK
    // =====================================================

    const handleUpdateFeedback = useCallback(
        async (
            feedbackId,

            values
        ) => {

            // AUTH VALIDATION

            if (
                !mountedRef.current ||

                !authRef.current
            ) {
                return false;
            }


            // ID VALIDATION

            const id =
                getFeedbackId(feedbackId);

            if (!id) {
                siteToast.error(
                    "Feedback ID noto‘g‘ri."
                );

                return false;
            }


            // MUTATION VALIDATION

            if (
                isUpdating ||

                isDeleting ||

                mutationLockRef.current
            ) {
                return false;
            }


            // EDIT PERMISSION

            const editingId =
                getFeedbackId(
                    editingFeedback
                );

            if (
                !editingFeedback ||

                editingId !== id ||

                !canModifyFeedback(
                    editingFeedback
                )
            ) {
                siteToast.warning(
                    "Bu feedbackni tahrirlash mumkin emas."
                );

                return false;
            }


            // LOCK MUTATION

            mutationLockRef.current =
                true;


            // REDUX START

            dispatch(
                updateFeedbackStart(id)
            );


            const toastId =
                siteToast.loading(
                    "Feedback yangilanmoqda..."
                );


            try {
                const response =
                    await FeedbackService.updateFeedback(
                        id,

                        values
                    );


                // NORMALIZE RESPONSE

                const updatedFeedback =
                    response?.feedback ??
                    response;


                // DO NOT RESTORE PRIVATE DATA AFTER LOGOUT

                if (
                    !mountedRef.current ||

                    !authRef.current
                ) {
                    siteToast.update(
                        toastId,

                        "success",

                        "Feedback muvaffaqiyatli yangilandi."
                    );

                    return true;
                }


                // REDUX SUCCESS

                dispatch(
                    updateFeedbackSuccess(
                        updatedFeedback
                    )
                );


                // CLOSE EDIT MODAL

                setEditingFeedback(null);


                // SUCCESS TOAST

                siteToast.update(
                    toastId,

                    "success",

                    "Feedback muvaffaqiyatli yangilandi."
                );


                // REFRESH CURRENT FILTER AND STATS

                await Promise.all([
                    loadMyFeedbacks({
                        status:
                            activeStatusRef.current,

                        page:
                            myPaginationRef.current.page,
                    }),

                    loadStats(),
                ]);

                return true;

            } catch (error) {

                const canceled =
                    isFeedbackRequestCanceled(
                        error
                    );

                const message =
                    canceled

                        ? "Feedbackni yangilash bekor qilindi."

                        : getFeedbackServiceErrorMessage(
                            error,

                            "Feedbackni yangilashda xatolik yuz berdi."
                        );


                // RESET MUTATION STATE

                if (
                    mountedRef.current &&

                    authRef.current
                ) {
                    dispatch(
                        updateFeedbackFailure(
                            message
                        )
                    );
                }


                // ERROR TOAST

                siteToast.update(
                    toastId,

                    canceled
                        ? "info"
                        : "error",

                    message
                );

                return false;

            } finally {

                mutationLockRef.current =
                    false;
            }
        },

        [
            dispatch,

            editingFeedback,

            isDeleting,

            isUpdating,

            loadMyFeedbacks,

            loadStats,
        ]
    );


    // =====================================================
    // DELETE FEEDBACK
    // =====================================================

    const handleDeleteFeedback = useCallback(
        async (feedback) => {

            // AUTH VALIDATION

            if (
                !mountedRef.current ||

                !authRef.current
            ) {
                return false;
            }


            // ID VALIDATION

            const id =
                getFeedbackId(
                    feedback
                );

            if (!id) {
                siteToast.error(
                    "Feedback ID noto‘g‘ri."
                );

                return false;
            }


            // DELETE PERMISSION

            if (
                !canModifyFeedback(
                    feedback
                )
            ) {
                siteToast.warning(
                    "Bu feedbackni o‘chirish mumkin emas."
                );

                return false;
            }


            // MUTATION VALIDATION

            if (
                isDeleting ||

                isUpdating ||

                mutationLockRef.current
            ) {
                return false;
            }


            // CURRENT PAGE

            const currentPage =
                myPaginationRef.current.page;


            // LAST ITEM ON CURRENT PAGE

            const isLastItemOnCurrentPage =

                currentPage > 1 &&

                myFeedbacks.length === 1 &&

                getFeedbackId(
                    myFeedbacks[0]
                ) === id;


            // PREVENT EMPTY LAST PAGE

            const pageAfterDelete =

                isLastItemOnCurrentPage

                    ? currentPage - 1

                    : currentPage;


            // LOCK MUTATION

            mutationLockRef.current =
                true;


            // REDUX START

            dispatch(
                deleteFeedbackStart(id)
            );


            const toastId =
                siteToast.loading(
                    "Feedback o‘chirilmoqda..."
                );


            try {
                const deletedId =
                    await FeedbackService.deleteFeedback(
                        id
                    );


                // PREVENT PRIVATE DATA UPDATES AFTER LOGOUT

                if (
                    !mountedRef.current ||

                    !authRef.current
                ) {
                    siteToast.update(
                        toastId,

                        "success",

                        "Feedback muvaffaqiyatli o‘chirildi."
                    );

                    return true;
                }


                // REDUX SUCCESS

                dispatch(
                    deleteFeedbackSuccess(
                        deletedId ?? id
                    )
                );


                // SUCCESS TOAST

                siteToast.update(
                    toastId,

                    "success",

                    "Feedback muvaffaqiyatli o‘chirildi."
                );


                // REFRESH DATA

                await Promise.all([
                    loadMyFeedbacks({
                        status:
                            activeStatusRef.current,

                        page:
                            pageAfterDelete,
                    }),

                    loadStats(),
                ]);

                return true;

            } catch (error) {

                const canceled =
                    isFeedbackRequestCanceled(
                        error
                    );

                const message =
                    canceled

                        ? "Feedbackni o‘chirish bekor qilindi."

                        : getFeedbackServiceErrorMessage(
                            error,

                            "Feedbackni o‘chirishda xatolik yuz berdi."
                        );


                // REDUX FAILURE

                if (
                    mountedRef.current &&

                    authRef.current
                ) {
                    dispatch(
                        deleteFeedbackFailure(
                            message
                        )
                    );
                }


                // ERROR TOAST

                siteToast.update(
                    toastId,

                    canceled
                        ? "info"
                        : "error",

                    message
                );

                return false;

            } finally {

                mutationLockRef.current =
                    false;
            }
        },

        [
            dispatch,

            isDeleting,

            isUpdating,

            loadMyFeedbacks,

            loadStats,

            myFeedbacks,
        ]
    );


    // =====================================================
    // COMBINED ERROR
    //
    // Errors from old status filters are excluded.
    // =====================================================

    const error = useMemo(
        () => (
            publicError ||

            (
                isLoggedIn

                    ? (
                        myError ||

                        statsError ||

                        mutationError
                    )

                    : null
            ) ||

            null
        ),

        [
            isLoggedIn,

            mutationError,

            myError,

            publicError,

            statsError,
        ]
    );


    // =====================================================
    // PUBLIC INITIAL LOADING
    // =====================================================

    const isInitialLoading = Boolean(
        isPublicLoading &&

        !hasPublicLoaded
    );


    // =====================================================
    // MY INITIAL LOADING
    //
    // True when entering a new filter for which
    // no successful response exists yet.
    // =====================================================

    const isMyInitialLoading = Boolean(
        isLoggedIn &&

        isMyLoading &&

        !isMyQueryResolved
    );


    // =====================================================
    // STATISTICS INITIAL LOADING
    // =====================================================

    const isStatsInitialLoading = Boolean(
        isLoggedIn &&

        isStatsLoading &&

        !hasStatsLoaded
    );


    // =====================================================
    // ANY REQUEST LOADING
    // =====================================================

    const isAnyLoading = Boolean(
        isPublicLoading ||

        isMyLoading ||

        isStatsLoading ||

        isUpdating ||

        isDeleting ||

        isRefreshing
    );


    // =====================================================
    // PUBLIC COUNT
    // =====================================================

    const publicCount = Math.max(
        publicPagination.count,

        toNonNegativeInteger(
            publicCountFromRedux
        )
    );


    // =====================================================
    // MY COUNT
    //
    // Counts from previous filters are hidden.
    // =====================================================

    const myCount =
        isMyQueryResolved

            ? Math.max(
                myPagination.count,

                toNonNegativeInteger(
                    myCountFromRedux
                )
            )

            : 0;


    // =====================================================
    // MY QUERY ERROR STATE
    // =====================================================

    const isMyQueryError = Boolean(
        isLoggedIn &&

        isCurrentMyQuery &&

        myQuery.phase === REQUEST_PHASE.ERROR
    );


    // =====================================================
    // PUBLIC CONTROLLER API
    //
    // Existing props and handlers are preserved.
    //
    // Additional query-aware properties are exposed
    // for improved UI error handling.
    // =====================================================

    return {

        // ================================================
        // AUTHENTICATION
        // ================================================

        isLoggedIn,


        // ================================================
        // PUBLIC FEEDBACKS
        // ================================================

        publicFeedbacks,

        publicCount,

        publicPagination,

        isPublicLoading,

        hasPublicLoaded,

        publicError,

        handlePublicPageChange,


        // ================================================
        // MY FEEDBACKS
        // ================================================

        myFeedbacks,

        myCount,

        myPagination,

        isMyLoading,

        hasMyLoaded,

        myError,

        handleMyPageChange,

        retryMyFeedbacks,


        // ================================================
        // MY QUERY STATE
        // ================================================

        isMyQueryResolved,

        isMyQueryError,

        resolvedMyStatus,

        myQueryStatus:
            myQuery.status,

        myQueryPhase:
            myQuery.phase,


        // ================================================
        // STATISTICS
        // ================================================

        stats,

        isStatsLoading,

        hasStatsLoaded,

        statsError,


        // ================================================
        // STATUS FILTER
        // ================================================

        activeStatus,

        statusFilters:
            FEEDBACK_STATUS_FILTERS,

        setActiveStatus,


        // ================================================
        // CREATE
        // ================================================

        isCreateModalOpen,

        handleOpenCreate,

        handleCloseCreate,

        handleCreated,


        // ================================================
        // EDIT
        // ================================================

        editingFeedback,

        isEditModalOpen,

        isUpdating,

        updatingId,

        handleOpenEdit,

        handleCloseEdit,

        handleUpdateFeedback,


        // ================================================
        // DELETE
        // ================================================

        isDeleting,

        deletingId,

        handleDeleteFeedback,


        // ================================================
        // REQUEST STATE
        // ================================================

        isRefreshing,

        isInitialLoading,

        isMyInitialLoading,

        isStatsInitialLoading,

        isAnyLoading,

        mutationError,

        error,


        // ================================================
        // LOADERS AND ACTIONS
        // ================================================

        handleRefresh,

        loadPublicFeedbacks,

        loadMyFeedbacks,

        loadStats,
    };
};


// =========================================================
// EXPORT
// =========================================================

export default useFeedbackPage;
