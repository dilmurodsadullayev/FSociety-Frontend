// src/hooks/dailyTasks/useMentorDailyPlanner.js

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

import {

    fetchMentorPlans,

    fetchMentorPlan,

    fetchMentorPlannerSummary,

    clearMentorPlan,

    selectMentorDailyTasksState,

    selectMentorPlans,

    selectMentorPlan,

    selectMentorMutation,

    selectMentorPlannerSummary,

    selectMentorPlanResults,

    selectMentorPlansCount,

    selectMentorPlansNext,

    selectMentorPlansPrevious,

    selectMentorPlannerStatistics,

    selectMentorPlannerCalendar,

    MENTOR_DAILY_TASK_REQUEST_STATUS,

    MENTOR_DAILY_PLAN_DEFAULT_PAGE,

    MENTOR_DAILY_PLAN_DEFAULT_PAGE_SIZE,

} from "../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// FSOCIETY — MENTOR DAILY PLANNER HOOK
// =========================================================
//
// Responsibilities:
//
// - Server-side daily plan catalog
// - Debounced search
// - Status filtering
// - Date filtering
// - Pagination
// - Monthly calendar
// - Selected plan details
// - Overall planner statistics
// - Manual refresh
// - Request cancellation
// - Authentication isolation
//
// The hook does not perform write operations.
//
// Plan creation, publication, cancellation and item
// mutations remain inside the existing Redux thunks.
//
// =========================================================


// =========================================================
// REQUEST STATUS
// =========================================================

const {

    IDLE,

    LOADING,

    SUCCEEDED,

    FAILED,

    UNCERTAIN,

} = MENTOR_DAILY_TASK_REQUEST_STATUS;


// =========================================================
// CONFIGURATION
// =========================================================

const SEARCH_DEBOUNCE = 350;

const MAX_SEARCH_LENGTH = 200;

const MAX_PAGE_SIZE = 24;

const TIMEZONE = "Asia/Tashkent";


// =========================================================
// SUPPORTED PLAN STATUS FILTERS
// =========================================================

export const DAILY_PLANNER_STATUS = Object.freeze({

    ALL: "all",

    DRAFT: "draft",

    SCHEDULED: "scheduled",

    ACTIVE: "active",

    PUBLISHED: "published",

    COMPLETED: "completed",

    CANCELLED: "cancelled",

});

const VALID_STATUSES = new Set(

    Object.values(

        DAILY_PLANNER_STATUS

    )

);


// =========================================================
// EMPTY RESULTS
// =========================================================

const EMPTY_ARRAY = Object.freeze([]);

const EMPTY_DAY_COUNTS = Object.freeze({});


// =========================================================
// DEFAULT FILTER STATE
// =========================================================

function createDefaultFilters(
    pageSize = MENTOR_DAILY_PLAN_DEFAULT_PAGE_SIZE
) {

    return {

        search: "",

        status: DAILY_PLANNER_STATUS.ALL,

        date: "",

        page: MENTOR_DAILY_PLAN_DEFAULT_PAGE,

        page_size: pageSize,

    };

}


// =========================================================
// TASHKENT DATE FORMATTER
// =========================================================

const dateFormatter = new Intl.DateTimeFormat(

    "en-CA",

    {

        timeZone: TIMEZONE,

        year: "numeric",

        month: "2-digit",

        day: "2-digit",

    }

);


// =========================================================
// GET CURRENT TASHKENT DATE
// =========================================================
//
// Returns:
//
// YYYY-MM-DD
//
// Avoids using the browser's local timezone.
//
// =========================================================

export function getPlannerToday() {

    const parts = dateFormatter.formatToParts(

        new Date()

    );

    const values = {};

    for (const part of parts) {

        if (

            part.type !== "literal"

        ) {

            values[part.type] = part.value;

        }

    }

    return (

        `${values.year}-` +

        `${values.month}-` +

        `${values.day}`

    );

}


// =========================================================
// GET CURRENT PLANNER MONTH
// =========================================================
//
// Returns:
//
// YYYY-MM
//
// =========================================================

export function getPlannerCurrentMonth() {

    return getPlannerToday().slice(

        0,

        7

    );

}


// =========================================================
// VALIDATE MONTH
// =========================================================

function isValidMonth(value) {

    return (

        typeof value === "string" &&

        /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&

        value.slice(0, 4) !== "0000"

    );

}


// =========================================================
// VALIDATE DATE
// =========================================================

function isValidDate(value) {

    if (

        typeof value !== "string" ||

        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||

        value.startsWith("0000-")

    ) {

        return false;

    }

    const parsed = new Date(

        `${value}T00:00:00.000Z`

    );

    if (

        !Number.isFinite(

            parsed.getTime()

        )

    ) {

        return false;

    }

    return (

        parsed.toISOString().slice(0, 10)

        ===

        value

    );

}


// =========================================================
// SHIFT CALENDAR MONTH
// =========================================================
//
// Supports:
//
// - Previous month
// - Next month
// - Year boundaries
//
// =========================================================

export function shiftPlannerMonth(
    month,
    offset
) {

    if (

        !isValidMonth(month) ||

        !Number.isSafeInteger(offset)

    ) {

        return month;

    }

    const [

        year,

        monthNumber,

    ] = month.split("-").map(Number);

    const totalMonths =

        year * 12 +

        monthNumber -

        1 +

        offset;

    const nextYear = Math.floor(

        totalMonths / 12

    );

    if (

        nextYear < 1 ||

        nextYear > 9999

    ) {

        return month;

    }

    const nextMonth =

        totalMonths % 12 + 1;

    return (

        String(nextYear).padStart(4, "0") +

        "-" +

        String(nextMonth).padStart(2, "0")

    );

}


// =========================================================
// NORMALIZE SEARCH
// =========================================================

function normalizeSearch(value) {

    return String(

        value ?? ""

    )

        .trim()

        .slice(

            0,

            MAX_SEARCH_LENGTH

        );

}


// =========================================================
// NORMALIZE PLAN ID
// =========================================================
//
// Supports:
//
// - Plan ID
// - Plan object containing plan_id
// - Plan object containing id or pk
//
// =========================================================

function normalizePlanId(value) {

    const id =

        typeof value === "object" &&

        value !== null

            ? (

                value.plan_id ??

                value.id ??

                value.pk

            )

            : value;

    const normalized = String(

        id ?? ""

    ).trim();

    return /^[1-9]\d*$/.test(normalized)

        ? normalized

        : null;

}


// =========================================================
// NORMALIZE POSITIVE INTEGER
// =========================================================

function positiveInteger(value) {

    if (

        typeof value !== "number" &&

        typeof value !== "string"

    ) {

        return null;

    }

    const normalized = String(

        value

    ).trim();

    if (

        !/^[1-9]\d*$/.test(normalized)

    ) {

        return null;

    }

    const number = Number(

        normalized

    );

    return (

        Number.isSafeInteger(number) &&

        number > 0

    )

        ? number

        : null;

}


// =========================================================
// NORMALIZE OWNER ID
// =========================================================

function getOwnerId(user) {

    const id =

        user?.id ??

        user?.pk;

    return normalizePlanId(id);

}


// =========================================================
// BUILD SERVER QUERY
// =========================================================

function buildListParams(filters) {

    const params = {

        page: filters.page,

        page_size: filters.page_size,

    };

    // =====================================================
    // SEARCH
    // =====================================================

    if (filters.search) {

        params.search = filters.search;

    }

    // =====================================================
    // STATUS
    // =====================================================

    if (

        filters.status &&

        filters.status !== DAILY_PLANNER_STATUS.ALL

    ) {

        params.status = filters.status;

    }

    // =====================================================
    // SELECTED DATE
    // =====================================================

    if (filters.date) {

        params.date = filters.date;

    }

    return params;

}


// =========================================================
// MENTOR DAILY PLANNER HOOK
// =========================================================

export default function useMentorDailyPlanner({

    enabled = true,

} = {}) {

    const dispatch = useDispatch();


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const auth = useSelector(

        (state) => state.auth

    );

    const authenticatedOwnerId = getOwnerId(

        auth?.user

    );


    // =====================================================
    // REDUX STATE
    // =====================================================

    const dailyTasksState = useSelector(

        selectMentorDailyTasksState

    );

    const ownerId =

        dailyTasksState.ownerId;

    const list = useSelector(

        selectMentorPlans

    );

    const detail = useSelector(

        selectMentorPlan

    );

    const mutation = useSelector(

        selectMentorMutation

    );

    const summary = useSelector(

        selectMentorPlannerSummary

    );


    // =====================================================
    // REDUX DATA SELECTORS
    // =====================================================

    const planResults = useSelector(

        selectMentorPlanResults

    );

    const plansCount = useSelector(

        selectMentorPlansCount

    );

    const nextPage = useSelector(

        selectMentorPlansNext

    );

    const previousPage = useSelector(

        selectMentorPlansPrevious

    );

    const plannerStatistics = useSelector(

        selectMentorPlannerStatistics

    );

    const plannerCalendar = useSelector(

        selectMentorPlannerCalendar

    );


    // =====================================================
    // LOCAL SESSION OWNER
    // =====================================================

    const [

        sessionOwner,

        setSessionOwner,

    ] = useState(ownerId);


    // =====================================================
    // FILTER STATE
    // =====================================================

    const [

        filters,

        setFilters,

    ] = useState(

        () => createDefaultFilters()

    );


    // =====================================================
    // SEARCH INPUT
    // =====================================================

    const [

        search,

        setSearchInput,

    ] = useState("");


    // =====================================================
    // CALENDAR MONTH
    // =====================================================

    const [

        month,

        setCalendarMonth,

    ] = useState(

        getPlannerCurrentMonth

    );


    // =====================================================
    // SELECTED PLAN
    // =====================================================

    const [

        selectedPlanId,

        setSelectedPlanId,

    ] = useState(null);


    // =====================================================
    // MANUAL REFRESH VERSION
    // =====================================================

    const [

        refreshVersion,

        setRefreshVersion,

    ] = useState(0);


    // =====================================================
    // REQUEST AVAILABILITY
    // =====================================================

    const canFetch = (

        enabled === true &&

        auth?.isLoggedIn === true &&

        auth?.isLoading === false &&

        ownerId !== null &&

        ownerId === authenticatedOwnerId &&

        sessionOwner === ownerId

    );


    // =====================================================
    // AUTHENTICATION SESSION RESET
    // =====================================================

    useEffect(() => {

        if (

            sessionOwner === ownerId

        ) {

            return;

        }

        setSessionOwner(ownerId);

        setFilters(

            createDefaultFilters()

        );

        setSearchInput("");

        setCalendarMonth(

            getPlannerCurrentMonth()

        );

        setSelectedPlanId(null);

        setRefreshVersion(0);

    }, [

        ownerId,

        sessionOwner,

    ]);


    // =====================================================
    // SERVER REQUEST PARAMETERS
    // =====================================================

    const listParams = useMemo(

        () => buildListParams(filters),

        [filters]

    );


    // =====================================================
    // SUMMARY REQUEST PARAMETERS
    // =====================================================

    const summaryParams = useMemo(

        () => ({

            month,

        }),

        [month]

    );


    // =====================================================
    // DEBOUNCED SEARCH
    // =====================================================

    useEffect(() => {

        if (!canFetch) {

            return;

        }

        const normalized = normalizeSearch(

            search

        );

        if (

            normalized === filters.search

        ) {

            return;

        }

        const timer = setTimeout(() => {

            setFilters((current) => {

                if (

                    current.search === normalized

                ) {

                    return current;

                }

                return {

                    ...current,

                    search: normalized,

                    page: 1,

                };

            });

        }, SEARCH_DEBOUNCE);

        return () => {

            clearTimeout(timer);

        };

    }, [

        canFetch,

        search,

        filters.search,

    ]);


    // =====================================================
    // FETCH DAILY PLAN CATALOG
    // =====================================================

    useEffect(() => {

        if (!canFetch) {

            return;

        }

        const request = dispatch(

            fetchMentorPlans(

                listParams

            )

        );

        // =============================================
        // CANCEL PREVIOUS LIST REQUEST
        // =============================================

        return () => {

            request.abort();

        };

    }, [

        dispatch,

        canFetch,

        ownerId,

        listParams,

        refreshVersion,

    ]);


    // =====================================================
    // FETCH PLANNER SUMMARY
    // =====================================================
    //
    // Search and pagination do not reload statistics.
    //
    // This request runs when:
    //
    // - The planner opens
    // - The calendar month changes
    // - The authenticated account changes
    // - Manual refresh is requested
    //
    // =====================================================

    useEffect(() => {

        if (!canFetch) {

            return;

        }

        const request = dispatch(

            fetchMentorPlannerSummary(

                summaryParams

            )

        );

        return () => {

            request.abort();

        };

    }, [

        dispatch,

        canFetch,

        ownerId,

        summaryParams,

        refreshVersion,

    ]);


    // =====================================================
    // FETCH SELECTED PLAN DETAIL
    // =====================================================

    useEffect(() => {

        if (

            !canFetch ||

            !selectedPlanId

        ) {

            return;

        }

        const request = dispatch(

            fetchMentorPlan(

                selectedPlanId

            )

        );

        return () => {

            request.abort();

        };

    }, [

        dispatch,

        canFetch,

        ownerId,

        selectedPlanId,

        refreshVersion,

    ]);


    // =====================================================
    // CLOSE PLAN DETAIL PANEL
    // =====================================================

    const closePlan = useCallback(() => {

        setSelectedPlanId(null);

        dispatch(

            clearMentorPlan()

        );

    }, [dispatch]);


    // =====================================================
    // SELECT DAILY PLAN
    // =====================================================

    const selectPlan = useCallback(

        (value) => {

            if (!canFetch) {

                return;

            }

            const id = normalizePlanId(

                value

            );

            if (!id) {

                return;

            }

            setSelectedPlanId(id);

        },

        [canFetch]

    );


    // =====================================================
    // CHANGE SEARCH INPUT
    // =====================================================

    const setSearch = useCallback(

        (value) => {

            const next = String(

                value ?? ""

            ).slice(

                0,

                MAX_SEARCH_LENGTH

            );

            setSearchInput(next);

            closePlan();

        },

        [closePlan]

    );


    // =====================================================
    // IMMEDIATE SEARCH
    // =====================================================
    //
    // Used when the mentor presses Enter or clicks
    // the search button.
    //
    // =====================================================

    const submitSearch = useCallback(() => {

        const normalized = normalizeSearch(

            search

        );

        closePlan();

        setFilters((current) => {

            if (

                current.search === normalized &&

                current.page === 1

            ) {

                return current;

            }

            return {

                ...current,

                search: normalized,

                page: 1,

            };

        });

    }, [

        search,

        closePlan,

    ]);


    // =====================================================
    // CHANGE STATUS FILTER
    // =====================================================

    const setStatus = useCallback(

        (value) => {

            const normalized =

                value || DAILY_PLANNER_STATUS.ALL;

            if (

                !VALID_STATUSES.has(normalized)

            ) {

                return;

            }

            closePlan();

            setFilters((current) => {

                if (

                    current.status === normalized

                ) {

                    return current;

                }

                return {

                    ...current,

                    status: normalized,

                    page: 1,

                };

            });

        },

        [closePlan]

    );


    // =====================================================
    // CHANGE DATE FILTER
    // =====================================================

    const setDate = useCallback(

        (value) => {

            const normalized = value ?? "";

            if (

                normalized !== "" &&

                !isValidDate(normalized)

            ) {

                return;

            }

            closePlan();

            if (normalized) {

                setCalendarMonth(

                    normalized.slice(0, 7)

                );

            }

            setFilters((current) => {

                if (

                    current.date === normalized

                ) {

                    return current;

                }

                return {

                    ...current,

                    date: normalized,

                    page: 1,

                };

            });

        },

        [closePlan]

    );


    // =====================================================
    // SELECT CALENDAR DATE
    // =====================================================
    //
    // Clicking the selected date again removes
    // the date filter.
    //
    // =====================================================

    const selectDate = useCallback(

        (value) => {

            if (

                !isValidDate(value)

            ) {

                return;

            }

            if (

                filters.date === value

            ) {

                setDate("");

                return;

            }

            setDate(value);

        },

        [

            filters.date,

            setDate,

        ]

    );


    // =====================================================
    // CLEAR DATE FILTER
    // =====================================================

    const clearDate = useCallback(() => {

        setDate("");

    }, [setDate]);


    // =====================================================
    // CHANGE CALENDAR MONTH
    // =====================================================

    const setMonth = useCallback(

        (value) => {

            if (

                !isValidMonth(value) ||

                value === month

            ) {

                return;

            }

            setCalendarMonth(value);

            // =========================================
            // CLEAR DATE FROM PREVIOUS MONTH
            // =========================================

            if (

                filters.date &&

                !filters.date.startsWith(

                    `${value}-`

                )

            ) {

                closePlan();

                setFilters((current) => ({

                    ...current,

                    date: "",

                    page: 1,

                }));

            }

        },

        [

            month,

            filters.date,

            closePlan,

        ]

    );


    // =====================================================
    // PREVIOUS CALENDAR MONTH
    // =====================================================

    const previousMonth = useCallback(() => {

        setMonth(

            shiftPlannerMonth(

                month,

                -1

            )

        );

    }, [

        month,

        setMonth,

    ]);


    // =====================================================
    // NEXT CALENDAR MONTH
    // =====================================================

    const nextMonth = useCallback(() => {

        setMonth(

            shiftPlannerMonth(

                month,

                1

            )

        );

    }, [

        month,

        setMonth,

    ]);


    // =====================================================
    // GO TO TODAY
    // =====================================================

    const goToToday = useCallback(() => {

        setDate(

            getPlannerToday()

        );

    }, [setDate]);


    // =====================================================
    // GO TO CURRENT MONTH
    // =====================================================

    const goToCurrentMonth = useCallback(() => {

        setMonth(

            getPlannerCurrentMonth()

        );

    }, [setMonth]);


    // =====================================================
    // CHANGE PAGE
    // =====================================================

    const setPage = useCallback(

        (value) => {

            const page = positiveInteger(

                value

            );

            if (!page) {

                return;

            }

            closePlan();

            setFilters((current) => {

                if (

                    current.page === page

                ) {

                    return current;

                }

                return {

                    ...current,

                    page,

                };

            });

        },

        [closePlan]

    );


    // =====================================================
    // CHANGE PAGE SIZE
    // =====================================================

    const setPageSize = useCallback(

        (value) => {

            const pageSize = positiveInteger(

                value

            );

            if (

                !pageSize ||

                pageSize > MAX_PAGE_SIZE

            ) {

                return;

            }

            closePlan();

            setFilters((current) => {

                if (

                    current.page_size === pageSize

                ) {

                    return current;

                }

                return {

                    ...current,

                    page_size: pageSize,

                    page: 1,

                };

            });

        },

        [closePlan]

    );


    // =====================================================
    // PREVIOUS PAGE
    // =====================================================

    const goToPreviousPage = useCallback(() => {

        if (filters.page > 1) {

            setPage(

                filters.page - 1

            );

        }

    }, [

        filters.page,

        setPage,

    ]);


    // =====================================================
    // NEXT PAGE
    // =====================================================

    const goToNextPage = useCallback(() => {

        if (

            list.status === SUCCEEDED &&

            nextPage

        ) {

            setPage(

                filters.page + 1

            );

        }

    }, [

        filters.page,

        list.status,

        nextPage,

        setPage,

    ]);


    // =====================================================
    // INVALID PAGE RECOVERY
    // =====================================================
    //
    // A mutation may reduce the number of available
    // pages under the currently selected filters.
    //
    // DRF returns 404 for an invalid page.
    //
    // =====================================================

    useEffect(() => {

        if (

            !canFetch ||

            filters.page <= 1 ||

            list.status !== FAILED ||

            Number(list.error?.status) !== 404 ||

            Number(list.params?.page) !== filters.page

        ) {

            return;

        }

        setPage(1);

    }, [

        canFetch,

        filters.page,

        list.status,

        list.error,

        list.params,

        setPage,

    ]);


    // =====================================================
    // RESET ALL FILTERS
    // =====================================================

    const resetFilters = useCallback(() => {

        closePlan();

        setSearchInput("");

        setFilters((current) =>

            createDefaultFilters(

                current.page_size

            )

        );

    }, [closePlan]);


    // =====================================================
    // MANUAL REFRESH
    // =====================================================

    const refresh = useCallback(() => {

        if (!canFetch) {

            return;

        }

        setRefreshVersion(

            (current) => current + 1

        );

    }, [canFetch]);


    // =====================================================
    // RETRY CATALOG
    // =====================================================

    const retryPlans = useCallback(() => {

        if (!canFetch) {

            return;

        }

        return dispatch(

            fetchMentorPlans(

                listParams

            )

        );

    }, [

        dispatch,

        canFetch,

        listParams,

    ]);


    // =====================================================
    // RETRY SUMMARY
    // =====================================================

    const retrySummary = useCallback(() => {

        if (!canFetch) {

            return;

        }

        return dispatch(

            fetchMentorPlannerSummary(

                summaryParams

            )

        );

    }, [

        dispatch,

        canFetch,

        summaryParams,

    ]);


    // =====================================================
    // RETRY PLAN DETAIL
    // =====================================================

    const retryPlan = useCallback(() => {

        if (

            !canFetch ||

            !selectedPlanId

        ) {

            return;

        }

        return dispatch(

            fetchMentorPlan(

                selectedPlanId

            )

        );

    }, [

        dispatch,

        canFetch,

        selectedPlanId,

    ]);


    // =====================================================
    // PAGINATION INFORMATION
    // =====================================================

    const totalPages = Math.max(

        1,

        Math.ceil(

            plansCount /

            filters.page_size

        )

    );


    // =====================================================
    // ACTIVE FILTER COUNT
    // =====================================================

    const activeFilterCount =

        Number(

            Boolean(search.trim())

        ) +

        Number(

            filters.status !== DAILY_PLANNER_STATUS.ALL

        ) +

        Number(

            Boolean(filters.date)

        );


    // =====================================================
    // SELECTED PLAN DETAIL VALIDATION
    // =====================================================
    //
    // Never display data belonging to previously
    // selected plans.
    //
    // =====================================================

    const isSelectedPlanCurrent = (

        canFetch &&

        selectedPlanId !== null &&

        detail.planId === selectedPlanId

    );

    const selectedPlan =

        isSelectedPlanCurrent

            ? detail.data

            : null;


    // =====================================================
    // CALENDAR MONTH VALIDATION
    // =====================================================

    const isCalendarCurrent = (

        canFetch &&

        plannerCalendar?.month === month

    );


    // =====================================================
    // RETURN PLANNER CONTROLLER
    // =====================================================

    return {

        // =============================================
        // AUTHENTICATION
        // =============================================

        ownerId,

        canFetch,


        // =============================================
        // RAW REDUX REQUEST STATES
        // =============================================

        list,

        detail,

        summary,

        mutation,


        // =============================================
        // DAILY PLAN CATALOG
        // =============================================

        plans:

            canFetch

                ? planResults

                : EMPTY_ARRAY,

        count:

            canFetch

                ? plansCount

                : 0,

        plansLoading: (

            list.status === IDLE ||

            list.status === LOADING

        ),

        plansLoaded:

            list.status === SUCCEEDED,

        plansError:

            list.error,

        isEmpty: (

            canFetch &&

            list.status === SUCCEEDED &&

            planResults.length === 0

        ),


        // =============================================
        // SEARCH
        // =============================================

        search,

        setSearch,

        submitSearch,

        isSearchPending:

            normalizeSearch(search) !== filters.search,


        // =============================================
        // FILTERS
        // =============================================

        filters,

        status: filters.status,

        date: filters.date,

        setStatus,

        setDate,

        clearDate,

        resetFilters,

        activeFilterCount,

        hasActiveFilters:

            activeFilterCount > 0,


        // =============================================
        // PAGINATION
        // =============================================

        page: filters.page,

        pageSize: filters.page_size,

        totalPages,

        setPage,

        setPageSize,

        hasNextPage: Boolean(

            canFetch &&

            nextPage

        ),

        hasPreviousPage: Boolean(

            canFetch &&

            previousPage

        ),

        goToNextPage,

        goToPreviousPage,


        // =============================================
        // PLANNER STATISTICS
        // =============================================

        statistics:

            canFetch

                ? plannerStatistics

                : null,

        summaryLoading: (

            summary.status === IDLE ||

            summary.status === LOADING

        ),

        summaryLoaded:

            summary.status === SUCCEEDED,

        summaryError:

            summary.error,


        // =============================================
        // CALENDAR
        // =============================================

        month,

        setMonth,

        calendar:

            isCalendarCurrent

                ? plannerCalendar

                : null,

        dayCounts:

            isCalendarCurrent

                ? (

                    plannerCalendar.day_counts ??

                    EMPTY_DAY_COUNTS

                )

                : EMPTY_DAY_COUNTS,

        today:

            getPlannerToday(),

        previousMonth,

        nextMonth,

        goToToday,

        goToCurrentMonth,

        selectDate,


        // =============================================
        // SELECTED PLAN
        // =============================================

        selectedPlanId,

        selectedPlan,

        isDetailOpen:

            canFetch &&

            selectedPlanId !== null,

        detailLoading: (

            selectedPlanId !== null &&

            (

                !isSelectedPlanCurrent ||

                detail.status === IDLE ||

                detail.status === LOADING

            )

        ),

        detailError:

            isSelectedPlanCurrent

                ? detail.error

                : null,

        selectPlan,

        closePlan,


        // =============================================
        // WRITE OPERATION INFORMATION
        // =============================================

        mutationLoading:

            mutation.status === LOADING,

        mutationUncertain:

            mutation.status === UNCERTAIN,

        mutationError:

            mutation.error,


        // =============================================
        // REFRESH CONTROLS
        // =============================================

        refresh,

        retryPlans,

        retrySummary,

        retryPlan,

    };

}