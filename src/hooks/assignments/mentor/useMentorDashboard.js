// src/hooks/assignments/mentor/useMentorDashboard.js

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

// ============================================================
// DASHBOARD API CONFIGURATION
// ============================================================

import {
    DASHBOARD_OVERVIEW_DEFAULTS,
    DASHBOARD_MATRIX_DEFAULTS,
    DASHBOARD_ACTIVITY_PERIODS,
    DASHBOARD_LIMITS,
    normalizeDashboardOverviewParams,
    normalizeDashboardMatrixParams,
} from "../../../services/assignments/mentorDashboardApi";

// ============================================================
// DASHBOARD REDUX
// ============================================================

import {
    MENTOR_DASHBOARD_REQUEST_STATUS,

    fetchMentorDashboardOverview,
    fetchMentorDashboardMatrix,

    selectMentorDashboardOverview,
    selectMentorDashboardOverviewParams,
    selectMentorDashboardOverviewStatus,
    selectMentorDashboardOverviewError,

    selectMentorDashboardMatrix,
    selectMentorDashboardMatrixParams,
    selectMentorDashboardMatrixStatus,
    selectMentorDashboardMatrixError,
} from "../../../features/assignments/mentorDashboardSlice";

// ============================================================
// ASSIGNMENT REFERENCE CATALOGS
// ============================================================

import {
    fetchAssignmentTopics,
    fetchAssignmentLanguages,

    selectAssignmentTopics,
    selectAssignmentTopicsState,
    selectAssignmentTopicsError,
    selectAssignmentTopicsLoading,

    selectAssignmentLanguages,
    selectAssignmentLanguagesState,
    selectAssignmentLanguagesError,
    selectAssignmentLanguagesLoading,
} from "../../../features/assignments/assignmentsSlice";

// ============================================================
// FSOCIETY — USE MENTOR DASHBOARD
// ============================================================
//
// Responsibilities:
//
// - Mentor authentication validation
// - Dashboard overview requests
// - Student progress matrix requests
// - Assignment topic and language catalogs
// - Activity period selection
// - Search and filter management
// - Independent assignment pagination
// - Independent student pagination
// - Request cancellation
// - Account isolation
// - Initial loading and refreshing states
// - Independent retry operations
//
// Dashboard components do not make direct API requests.
//
// ============================================================


// ============================================================
// REQUEST STATUS
// ============================================================

const {
    IDLE,
    LOADING,
    SUCCEEDED,
    FAILED,
} = MENTOR_DASHBOARD_REQUEST_STATUS;


// ============================================================
// DEFAULT VALUES
// ============================================================

const DEFAULT_DAYS =
    DASHBOARD_OVERVIEW_DEFAULTS.days;

const DEFAULT_MATRIX_PARAMS = Object.freeze(
    normalizeDashboardMatrixParams(
        DASHBOARD_MATRIX_DEFAULTS
    )
);

const EMPTY_ARRAY = Object.freeze([]);


// ============================================================
// AUTHENTICATION HELPERS
// ============================================================

const normalizeUserId = (value) => {
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return null;
    }

    return String(value);
};

const getUserId = (user) =>
    normalizeUserId(
        user?.id ?? user?.pk
    );

const hasMentorAccess = (auth) => {
    if (!auth) {
        return false;
    }

    return (
        auth.isLoggedIn === true &&

        auth.isLoading === false &&

        getUserId(auth.user) !== null &&

        auth.user?.is_superuser === true &&

        auth.user?.is_active !== false
    );
};


// ============================================================
// ACTIVITY PERIOD VALIDATION
// ============================================================

const normalizeActivityDays = (value) => {
    const days = Number(value);

    const isSupported =
        DASHBOARD_ACTIVITY_PERIODS.some(
            (period) =>
                period.value === days
        );

    return isSupported
        ? days
        : DEFAULT_DAYS;
};


// ============================================================
// PAGE VALIDATION
// ============================================================

const normalizePageNumber = (value) => {
    const page = Number(value);

    if (
        !Number.isSafeInteger(page) ||
        page < 1
    ) {
        return null;
    }

    return page;
};


// ============================================================
// PAGE SIZE VALIDATION
// ============================================================

const normalizePageSize = (value) => {
    const pageSize = Number(value);

    if (
        !Number.isSafeInteger(pageSize) ||
        pageSize < 1
    ) {
        return null;
    }

    return pageSize;
};


// ============================================================
// QUERY COMPARISON
// ============================================================
//
// Query objects contain normalized scalar values.
//
// Sorting keys ensures that equivalent queries do
// not cause unnecessary requests.
//
// ============================================================

const getParamsKey = (params) => {
    if (
        !params ||
        typeof params !== "object"
    ) {
        return "";
    }

    return JSON.stringify(
        Object.keys(params)
            .sort()
            .map(
                (key) => [
                    key,
                    params[key],
                ]
            )
    );
};

const areParamsEqual = (
    first,
    second
) =>
    getParamsKey(first) ===
    getParamsKey(second);


// ============================================================
// OVERVIEW PARAM COMPARISON
// ============================================================

const matchesOverviewParams = (
    current,
    requested
) => {
    if (!requested) {
        return false;
    }

    return areParamsEqual(
        normalizeDashboardOverviewParams(
            current
        ),

        normalizeDashboardOverviewParams(
            requested
        )
    );
};


// ============================================================
// MATRIX PARAM COMPARISON
// ============================================================

const matchesMatrixParams = (
    current,
    requested
) => {
    if (!requested) {
        return false;
    }

    return areParamsEqual(
        normalizeDashboardMatrixParams(
            current
        ),

        normalizeDashboardMatrixParams(
            requested
        )
    );
};


// ============================================================
// LOCAL QUERY STATE
// ============================================================
//
// Search values and pagination belong to the
// authenticated mentor's local dashboard state.
//
// Previous account filters must never be reused.
//
// ============================================================

const createQueryState = (
    ownerId = null
) => ({
    ownerId,

    days: DEFAULT_DAYS,

    matrixParams: DEFAULT_MATRIX_PARAMS,
});


// ============================================================
// REFRESH STATE
// ============================================================

const createRefreshState = () => ({
    overview: 0,

    matrix: 0,

    catalogs: 0,
});


// ============================================================
// ARRAY HELPER
// ============================================================

const getArray = (value) =>
    Array.isArray(value)
        ? value
        : EMPTY_ARRAY;


// ============================================================
// REQUEST STATE BUILDER
// ============================================================
//
// When the selected filters change, old data must
// not be displayed as the new filter's result.
//
// Same-query refreshes may preserve existing data.
//
// ============================================================

const buildRequestState = ({
    enabled,

    matches,

    data,

    status,

    error,
}) => {
    const currentData =
        enabled && matches
            ? data ?? null
            : null;

    const hasData =
        currentData !== null;

    const currentStatus =
        enabled && matches
            ? status ?? IDLE
            : IDLE;

    const loading =
        enabled &&
        (
            !matches ||
            currentStatus === IDLE ||
            currentStatus === LOADING
        );

    return {
        data: currentData,

        status: currentStatus,

        error:
            enabled && matches
                ? error ?? null
                : null,

        loading,

        initialLoading:
            loading && !hasData,

        refreshing:
            loading && hasData,

        loaded:
            enabled &&
            matches &&
            currentStatus === SUCCEEDED,

        failed:
            enabled &&
            matches &&
            currentStatus === FAILED,

        hasData,
    };
};


// ============================================================
// MAIN HOOK
// ============================================================

export const useMentorDashboard = ({
    userId = null,

    enabled = true,

    matrixEnabled = true,
} = {}) => {
    const dispatch = useDispatch();


    // ========================================================
    // AUTHENTICATION STATE
    // ========================================================

    const auth = useSelector(
        (state) => state.auth
    );

    const currentUserId = getUserId(
        auth?.user
    );

    const expectedUserId = normalizeUserId(
        userId
    );

    const canFetch =
        enabled &&
        hasMentorAccess(auth) &&
        (
            expectedUserId === null ||
            expectedUserId === currentUserId
        );

    const canFetchMatrix =
        canFetch && matrixEnabled;


    // ========================================================
    // LOCAL QUERY STATE
    // ========================================================

    const [
        queryState,
        setQueryState,
    ] = useState(
        () => createQueryState(currentUserId)
    );

    const queryBelongsToUser =
        queryState.ownerId === currentUserId;

    const days =
        queryBelongsToUser
            ? queryState.days
            : DEFAULT_DAYS;

    const matrixParams =
        queryBelongsToUser
            ? queryState.matrixParams
            : DEFAULT_MATRIX_PARAMS;


    // ========================================================
    // REFRESH STATE
    // ========================================================

    const [
        refreshState,
        setRefreshState,
    ] = useState(
        createRefreshState
    );

    const {
        overview: overviewVersion,

        matrix: matrixVersion,

        catalogs: catalogsVersion,
    } = refreshState;


    // ========================================================
    // OVERVIEW REQUEST PARAMETERS
    // ========================================================

    const overviewParams = useMemo(
        () =>
            normalizeDashboardOverviewParams({
                days,
            }),

        [days]
    );


    // ========================================================
    // OVERVIEW REDUX STATE
    // ========================================================

    const overviewData = useSelector(
        selectMentorDashboardOverview
    );

    const requestedOverviewParams = useSelector(
        selectMentorDashboardOverviewParams
    );

    const overviewStatus = useSelector(
        selectMentorDashboardOverviewStatus
    );

    const overviewError = useSelector(
        selectMentorDashboardOverviewError
    );


    // ========================================================
    // MATRIX REDUX STATE
    // ========================================================

    const matrixData = useSelector(
        selectMentorDashboardMatrix
    );

    const requestedMatrixParams = useSelector(
        selectMentorDashboardMatrixParams
    );

    const matrixStatus = useSelector(
        selectMentorDashboardMatrixStatus
    );

    const matrixError = useSelector(
        selectMentorDashboardMatrixError
    );


    // ========================================================
    // ASSIGNMENT TOPICS
    // ========================================================

    const topicsData = useSelector(
        selectAssignmentTopics
    );

    const topicsState = useSelector(
        selectAssignmentTopicsState
    );

    const topicsRequestError = useSelector(
        selectAssignmentTopicsError
    );

    const topicsRequestLoading = useSelector(
        selectAssignmentTopicsLoading
    );


    // ========================================================
    // PROGRAMMING LANGUAGES
    // ========================================================

    const languagesData = useSelector(
        selectAssignmentLanguages
    );

    const languagesState = useSelector(
        selectAssignmentLanguagesState
    );

    const languagesRequestError = useSelector(
        selectAssignmentLanguagesError
    );

    const languagesRequestLoading = useSelector(
        selectAssignmentLanguagesLoading
    );


    // ========================================================
    // FETCH DASHBOARD OVERVIEW
    // ========================================================
    //
    // The overview is available in every dashboard section.
    //
    // React cleanup cancels an outdated request when:
    //
    // - Activity period changes
    // - Mentor manually refreshes
    // - Authenticated user changes
    // - Dashboard unmounts
    //
    // ========================================================

    useEffect(() => {
        if (!canFetch) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorDashboardOverview(
                overviewParams
            )
        );

        return () => {
            request.abort();
        };

    }, [
        dispatch,

        canFetch,

        currentUserId,

        overviewParams,

        overviewVersion,
    ]);


    // ========================================================
    // FETCH STUDENT PROGRESS MATRIX
    // ========================================================
    //
    // Fetch the matrix only when its dashboard section
    // is enabled.
    //
    // A change in overview activity period does not
    // cause a matrix request.
    //
    // ========================================================

    useEffect(() => {
        if (!canFetchMatrix) {
            return undefined;
        }

        const request = dispatch(
            fetchMentorDashboardMatrix(
                matrixParams
            )
        );

        return () => {
            request.abort();
        };

    }, [
        dispatch,

        canFetchMatrix,

        currentUserId,

        matrixParams,

        matrixVersion,
    ]);


    // ========================================================
    // FETCH FILTER REFERENCE CATALOGS
    // ========================================================
    //
    // Topics and languages are independent from
    // matrix pagination and search.
    //
    // ========================================================

    useEffect(() => {
        if (!canFetchMatrix) {
            return undefined;
        }

        const topicsRequest = dispatch(
            fetchAssignmentTopics()
        );

        const languagesRequest = dispatch(
            fetchAssignmentLanguages()
        );

        return () => {
            topicsRequest.abort();

            languagesRequest.abort();
        };

    }, [
        dispatch,

        canFetchMatrix,

        currentUserId,

        catalogsVersion,
    ]);


    // ========================================================
    // UPDATE LOCAL QUERY
    // ========================================================

    const updateQueryState = useCallback(
        (updater) => {
            setQueryState(
                (previousState) => {
                    const currentState =
                        previousState.ownerId ===
                        currentUserId

                            ? previousState

                            : createQueryState(
                                currentUserId
                            );

                    return updater(
                        currentState
                    );
                }
            );
        },
        [currentUserId]
    );


    // ========================================================
    // SET ACTIVITY PERIOD
    // ========================================================

    const setActivityDays = useCallback(
        (value) => {
            if (!canFetch) {
                return;
            }

            const nextDays =
                normalizeActivityDays(
                    value
                );

            updateQueryState(
                (previousState) => {
                    if (
                        previousState.days ===
                        nextDays
                    ) {
                        return previousState;
                    }

                    return {
                        ...previousState,

                        days: nextDays,
                    };
                }
            );
        },
        [
            canFetch,

            updateQueryState,
        ]
    );


    // ========================================================
    // SET COMPLETE MATRIX PARAMETERS
    // ========================================================
    //
    // MentorProgressFilters returns the complete
    // normalized query object.
    //
    // Replacing instead of merging prevents deleted
    // filters from remaining in the request.
    //
    // ========================================================

    const setMatrixParams = useCallback(
        (nextParams = {}) => {
            if (!canFetch) {
                return;
            }

            const normalizedParams =
                normalizeDashboardMatrixParams({
                    ...DASHBOARD_MATRIX_DEFAULTS,

                    ...nextParams,
                });

            updateQueryState(
                (previousState) => {
                    if (
                        areParamsEqual(
                            previousState.matrixParams,

                            normalizedParams
                        )
                    ) {
                        return previousState;
                    }

                    return {
                        ...previousState,

                        matrixParams:
                            normalizedParams,
                    };
                }
            );
        },
        [
            canFetch,

            updateQueryState,
        ]
    );


    // ========================================================
    // UPDATE PARTIAL MATRIX PARAMETERS
    // ========================================================

    const updateMatrixParams = useCallback(
        (changes) => {
            if (
                !canFetch ||
                !changes ||
                typeof changes !== "object"
            ) {
                return;
            }

            updateQueryState(
                (previousState) => {
                    const nextParams =
                        normalizeDashboardMatrixParams({
                            ...previousState.matrixParams,

                            ...changes,
                        });

                    if (
                        areParamsEqual(
                            previousState.matrixParams,

                            nextParams
                        )
                    ) {
                        return previousState;
                    }

                    return {
                        ...previousState,

                        matrixParams: nextParams,
                    };
                }
            );
        },
        [
            canFetch,

            updateQueryState,
        ]
    );


    // ========================================================
    // ASSIGNMENT PAGINATION
    // ========================================================
    //
    // Changing the assignment page must not reset
    // the current student page.
    //
    // ========================================================

    const setAssignmentPage = useCallback(
        (value) => {
            const page =
                normalizePageNumber(value);

            if (page === null) {
                return;
            }

            updateMatrixParams({
                assignment_page: page,
            });
        },
        [updateMatrixParams]
    );


    // ========================================================
    // STUDENT PAGINATION
    // ========================================================
    //
    // Changing the student page must not reset
    // the current assignment page.
    //
    // ========================================================

    const setStudentPage = useCallback(
        (value) => {
            const page =
                normalizePageNumber(value);

            if (page === null) {
                return;
            }

            updateMatrixParams({
                student_page: page,
            });
        },
        [updateMatrixParams]
    );


    // ========================================================
    // ASSIGNMENT PAGE SIZE
    // ========================================================

    const setAssignmentPageSize = useCallback(
        (value) => {
            const pageSize =
                normalizePageSize(value);

            if (pageSize === null) {
                return;
            }

            updateMatrixParams({
                assignment_page_size:
                    pageSize,

                assignment_page: 1,
            });
        },
        [updateMatrixParams]
    );


    // ========================================================
    // STUDENT PAGE SIZE
    // ========================================================

    const setStudentPageSize = useCallback(
        (value) => {
            const pageSize =
                normalizePageSize(value);

            if (pageSize === null) {
                return;
            }

            updateMatrixParams({
                student_page_size:
                    pageSize,

                student_page: 1,
            });
        },
        [updateMatrixParams]
    );


    // ========================================================
    // RESET MATRIX FILTERS
    // ========================================================

    const resetMatrixFilters = useCallback(
        () => {
            setMatrixParams(
                DASHBOARD_MATRIX_DEFAULTS
            );
        },
        [setMatrixParams]
    );


    // ========================================================
    // REFRESH OVERVIEW
    // ========================================================

    const refreshOverview = useCallback(
        () => {
            if (!canFetch) {
                return;
            }

            setRefreshState(
                (previous) => ({
                    ...previous,

                    overview:
                        previous.overview + 1,
                })
            );
        },
        [canFetch]
    );


    // ========================================================
    // REFRESH MATRIX
    // ========================================================

    const refreshMatrix = useCallback(
        () => {
            if (!canFetch) {
                return;
            }

            setRefreshState(
                (previous) => ({
                    ...previous,

                    matrix:
                        previous.matrix + 1,
                })
            );
        },
        [canFetch]
    );


    // ========================================================
    // REFRESH FILTER CATALOGS
    // ========================================================

    const refreshReferenceData = useCallback(
        () => {
            if (!canFetch) {
                return;
            }

            setRefreshState(
                (previous) => ({
                    ...previous,

                    catalogs:
                        previous.catalogs + 1,
                })
            );
        },
        [canFetch]
    );


    // ========================================================
    // REFRESH ENTIRE DASHBOARD
    // ========================================================
    //
    // Also used when an assignment is created,
    // published, closed or archived.
    //
    // Requests for inactive matrix sections will
    // resume when those sections are opened.
    //
    // ========================================================

    const refreshDashboard = useCallback(
        () => {
            if (!canFetch) {
                return;
            }

            setRefreshState(
                (previous) => ({
                    overview:
                        previous.overview + 1,

                    matrix:
                        previous.matrix + 1,

                    catalogs:
                        previous.catalogs + 1,
                })
            );
        },
        [canFetch]
    );


    // ========================================================
    // CURRENT OVERVIEW REQUEST
    // ========================================================

    const overviewMatches =
        matchesOverviewParams(
            overviewParams,

            requestedOverviewParams
        );

    const overviewRequest = buildRequestState({
        enabled: canFetch,

        matches: overviewMatches,

        data: overviewData,

        status: overviewStatus,

        error: overviewError,
    });


    // ========================================================
    // CURRENT MATRIX REQUEST
    // ========================================================

    const matrixMatches =
        matchesMatrixParams(
            matrixParams,

            requestedMatrixParams
        );

    const matrixRequest = buildRequestState({
        enabled: canFetchMatrix,

        matches: matrixMatches,

        data: matrixData,

        status: matrixStatus,

        error: matrixError,
    });


    // ========================================================
    // CURRENT DATA
    // ========================================================

    const overview =
        overviewRequest.data;

    const matrix =
        matrixRequest.data;


    // ========================================================
    // STATISTICS
    // ========================================================

    const assignmentStatistics =
        overview?.assignments ?? null;

    const studentStatistics =
        overview?.students ?? null;

    const submissionStatistics =
        overview?.submissions ?? null;

    const rewardStatistics =
        overview?.rewards ?? null;

    const pendingReviewCount =
        submissionStatistics?.pending_review ??
        null;


    // ========================================================
    // ACTIVITY DATA
    // ========================================================

    const activity =
        overview?.activity ?? null;

    const activityResults =
        getArray(activity?.results);


    // ========================================================
    // REVIEW QUEUE
    // ========================================================

    const reviewQueue =
        overview === null

            ? null

            : (
                Array.isArray(
                    overview.review_queue
                )

                    ? overview.review_queue

                    : null
            );


    // ========================================================
    // MATRIX DATA
    // ========================================================

    const matrixAssignments =
        getArray(matrix?.assignments);

    const matrixStudents =
        getArray(matrix?.students);

    const assignmentPagination =
        matrix?.assignment_pagination ??
        null;

    const studentPagination =
        matrix?.student_pagination ??
        null;

    const matrixFilters =
        matrix?.filters ??
        null;


    // ========================================================
    // REFERENCE CATALOG DATA
    // ========================================================

    const topics =
        canFetch
            ? getArray(topicsData)
            : EMPTY_ARRAY;

    const languages =
        canFetch
            ? getArray(languagesData)
            : EMPTY_ARRAY;

    const topicsLoading =
        canFetchMatrix &&
        (
            topicsRequestLoading ||

            topicsState.status === IDLE
        );

    const languagesLoading =
        canFetchMatrix &&
        (
            languagesRequestLoading ||

            languagesState.status === IDLE
        );

    const topicsError =
        canFetchMatrix

            ? topicsRequestError

            : null;

    const languagesError =
        canFetchMatrix

            ? languagesRequestError

            : null;


    // ========================================================
    // DASHBOARD REQUEST STATE
    // ========================================================

    const loading =
        overviewRequest.loading ||

        matrixRequest.loading;

    const refreshing =
        overviewRequest.refreshing ||

        matrixRequest.refreshing;

    const initialLoading =
        overviewRequest.initialLoading ||

        matrixRequest.initialLoading;

    const catalogsLoading =
        topicsLoading ||

        languagesLoading;

    const busy =
        loading || catalogsLoading;


    // ========================================================
    // PUBLIC HOOK API
    // ========================================================

    return {
        // Authentication

        userId: currentUserId,

        user: canFetch
            ? auth?.user ?? null
            : null,

        canFetch,

        canFetchMatrix,


        // Dashboard requests

        loading,

        refreshing,

        initialLoading,

        busy,


        // Overview

        overview,

        overviewParams,

        overviewRequest,

        overviewLoading:
            overviewRequest.loading,

        overviewInitialLoading:
            overviewRequest.initialLoading,

        overviewRefreshing:
            overviewRequest.refreshing,

        overviewError:
            overviewRequest.error,

        overviewLoaded:
            overviewRequest.loaded,


        // Statistics

        assignmentStatistics,

        studentStatistics,

        submissionStatistics,

        rewardStatistics,

        pendingReviewCount,


        // Activity

        days,

        activity,

        activityResults,

        setActivityDays,


        // Review queue

        reviewQueue,


        // Matrix

        matrix,

        matrixParams,

        matrixRequest,

        matrixLoading:
            matrixRequest.loading,

        matrixInitialLoading:
            matrixRequest.initialLoading,

        matrixRefreshing:
            matrixRequest.refreshing,

        matrixError:
            matrixRequest.error,

        matrixLoaded:
            matrixRequest.loaded,

        matrixAssignments,

        matrixStudents,

        matrixFilters,


        // Matrix filters

        setMatrixParams,

        updateMatrixParams,

        resetMatrixFilters,


        // Independent pagination

        assignmentPagination,

        studentPagination,

        setAssignmentPage,

        setStudentPage,

        setAssignmentPageSize,

        setStudentPageSize,


        // Reference catalogs

        topics,

        topicsLoading,

        topicsError,

        languages,

        languagesLoading,

        languagesError,

        catalogsLoading,

        limits: DASHBOARD_LIMITS,


        // Refresh operations

        refreshOverview,

        refreshMatrix,

        refreshReferenceData,

        refreshDashboard,


        // Retry operations

        retryOverview:
            refreshOverview,

        retryMatrix:
            refreshMatrix,

        retryReferenceData:
            refreshReferenceData,
    };
};


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default useMentorDashboard;