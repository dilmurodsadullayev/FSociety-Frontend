
// src/components/users/useUsersDirectory.js

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { useDispatch } from "react-redux";

import UserService from "../../services/user";

import {
    getUserFailure,
    getUserStart,
    getUserSuccess,
} from "../../features/users";

import {
    USERS_PER_PAGE,
    USER_FILTERS,
    getTotalUserPages,
    getUsersErrorMessage,
    makeUsersQueryKey,
    normalizeUsersResponse,
} from "./usersHelpers";


// =========================================================
// CONFIGURATION
// =========================================================

const DEBOUNCE_DELAY = 450;

const DEFAULT_FILTER = "Reyting";


// =========================================================
// INITIAL VIEW
// =========================================================

const createInitialView = (key) => ({
    key,

    users: [],

    count: 0,

    next: null,

    previous: null,

    isLoading: true,

    loaded: false,

    error: "",
});


// =========================================================
// SCROLL TO TOP
// =========================================================

const scrollToTop = () => {

    if (typeof window === "undefined") {
        return;
    }

    const reduceMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
    )?.matches;

    window.scrollTo({

        top: 0,

        behavior: reduceMotion
            ? "auto"
            : "smooth",
    });
};


// =========================================================
// FSOCIETY — USERS DIRECTORY CONTROLLER
// =========================================================
//
// Features:
//
// - Server-side pagination
// - Eight users per page
// - Debounced search
// - Immediate page navigation
// - Sorting
// - Stale response protection
// - Redux synchronization
// - Error and retry
// - Stable pagination metadata
// - Separate community count
//
// =========================================================

const useUsersDirectory = () => {

    const dispatch = useDispatch();


    // =====================================================
    // QUERY STATE
    // =====================================================

    const [searchTerm, setSearchTerm] =
        useState("");

    const [filter, setFilter] =
        useState(DEFAULT_FILTER);

    const [currentPage, setCurrentPage] =
        useState(1);

    const [retryVersion, setRetryVersion] =
        useState(0);


    // =====================================================
    // NORMALIZED SEARCH
    // =====================================================

    const normalizedSearch = searchTerm.trim();

    const hasSearch = Boolean(
        normalizedSearch
    );


    // =====================================================
    // QUERY KEY
    // =====================================================

    const queryKey = useMemo(

        () => makeUsersQueryKey(

            currentPage,

            normalizedSearch,

            filter
        ),

        [
            currentPage,
            normalizedSearch,
            filter,
        ]
    );


    // =====================================================
    // REQUEST KEY
    //
    // Retry must produce a new request even if the
    // original query has not changed.
    // =====================================================

    const requestKey = useMemo(

        () => JSON.stringify([
            queryKey,
            retryVersion,
        ]),

        [
            queryKey,
            retryVersion,
        ]
    );


    // =====================================================
    // VIEW STATE
    // =====================================================

    const [view, setView] = useState(

        () => createInitialView(requestKey)
    );


    // =====================================================
    // LAST SUCCESSFUL PAGINATION METADATA
    //
    // Keeps the pagination visible during page changes.
    //
    // Previous search results are never reused for a
    // different search term.
    // =====================================================

    const [paginationMeta, setPaginationMeta] =
        useState(null);


    // =====================================================
    // COMMUNITY COUNT
    //
    // The header displays the full community count,
    // not the filtered search result count.
    // =====================================================

    const [communityCount, setCommunityCount] =
        useState(null);


    // =====================================================
    // REQUEST REFERENCES
    // =====================================================

    const requestVersionRef = useRef(0);

    const lastRequestedSearchRef = useRef("");


    // =====================================================
    // FETCH USERS
    // =====================================================

    useEffect(() => {

        let active = true;

        const requestVersion =
            ++requestVersionRef.current;


        // ================================================
        // STALE REQUEST PROTECTION
        // ================================================

        const isCurrentRequest = () => (

            active &&

            requestVersion ===
                requestVersionRef.current
        );


        // ================================================
        // SEARCH DEBOUNCE
        //
        // Initial fetch, page navigation, sorting and
        // retries do not require the search delay.
        // ================================================

        const searchChanged =

            lastRequestedSearchRef.current !==
            normalizedSearch;

        const delay = searchChanged

            ? DEBOUNCE_DELAY

            : 0;


        // ================================================
        // INITIALIZE CURRENT VIEW
        // ================================================

        setView(
            createInitialView(requestKey)
        );


        // ================================================
        // REQUEST EXECUTION
        // ================================================

        const fetchUsers = async () => {

            if (!isCurrentRequest()) {
                return;
            }

            lastRequestedSearchRef.current =
                normalizedSearch;

            dispatch(getUserStart());

            try {

                // ========================================
                // EXISTING API SERVICE CONTRACT
                // ========================================

                const response =
                    await UserService.getUsers(

                        currentPage,

                        USERS_PER_PAGE,

                        normalizedSearch,

                        filter
                    );


                // ========================================
                // IGNORE STALE RESPONSES
                // ========================================

                if (!isCurrentRequest()) {
                    return;
                }


                // ========================================
                // NORMALIZE RESPONSE
                // ========================================

                const normalized =
                    normalizeUsersResponse(response);


                // ========================================
                // REDUX SYNCHRONIZATION
                // ========================================

                dispatch(
                    getUserSuccess(response)
                );


                // ========================================
                // SAVE PAGINATION METADATA
                // ========================================

                setPaginationMeta({

                    search: normalizedSearch,

                    count: normalized.count,
                });


                // ========================================
                // UPDATE GLOBAL COMMUNITY COUNT
                //
                // Only unfiltered results can update
                // the full community member count.
                // ========================================

                if (!normalizedSearch) {

                    setCommunityCount(
                        normalized.count
                    );
                }


                // ========================================
                // UPDATE CURRENT VIEW
                // ========================================

                setView({

                    key: requestKey,

                    ...normalized,

                    isLoading: false,

                    loaded: true,

                    error: "",
                });

            } catch (error) {

                if (!isCurrentRequest()) {
                    return;
                }


                // ========================================
                // ERROR NORMALIZATION
                // ========================================

                const message =
                    getUsersErrorMessage(error);


                // ========================================
                // REDUX ERROR
                // ========================================

                dispatch(
                    getUserFailure(message)
                );


                // ========================================
                // ERROR VIEW
                // ========================================

                setView({

                    ...createInitialView(
                        requestKey
                    ),

                    isLoading: false,

                    loaded: true,

                    error: message,
                });
            }
        };


        // ================================================
        // SCHEDULE REQUEST
        // ================================================

        const timer = setTimeout(

            fetchUsers,

            delay
        );


        // ================================================
        // CLEANUP
        // ================================================

        return () => {

            active = false;

            clearTimeout(timer);

            requestVersionRef.current += 1;
        };

    }, [
        dispatch,
        currentPage,
        normalizedSearch,
        filter,
        requestKey,
    ]);


    // =====================================================
    // CURRENT VIEW
    //
    // Never display users belonging to another query.
    // =====================================================

    const currentView = useMemo(

        () => (

            view.key === requestKey

                ? view

                : createInitialView(requestKey)
        ),

        [
            view,
            requestKey,
        ]
    );


    // =====================================================
    // SAFE PAGINATION COUNT
    // =====================================================

    const hasMatchingMetadata =

        paginationMeta !== null &&

        paginationMeta.search ===
            normalizedSearch;


    const totalUsersCount =

        currentView.loaded &&
        !currentView.error

            ? currentView.count

            : hasMatchingMetadata

                ? paginationMeta.count

                : 0;


    // =====================================================
    // TOTAL PAGES
    // =====================================================

    const totalPages = getTotalUserPages(
        totalUsersCount
    );


    // =====================================================
    // NAVIGATION STATE
    // =====================================================

    const canGoPrevious =

        !currentView.isLoading &&

        !currentView.error &&

        Boolean(currentView.previous) &&

        currentPage > 1;


    const canGoNext =

        !currentView.isLoading &&

        !currentView.error &&

        Boolean(currentView.next) &&

        currentPage < totalPages;


    // =====================================================
    // SEARCH CHANGE
    // =====================================================

    const handleSearchChange = useCallback(
        (value) => {

            setSearchTerm(
                String(value ?? "")
            );

            setCurrentPage(1);

        },
        []
    );


    // =====================================================
    // FILTER CHANGE
    // =====================================================

    const handleFilterChange = useCallback(
        (value) => {

            if (
                !USER_FILTERS.includes(value) ||

                value === filter
            ) {

                return;
            }

            setFilter(value);

            setCurrentPage(1);

        },
        [filter]
    );


    // =====================================================
    // GO TO PAGE
    // =====================================================

    const goToPage = useCallback(

        (page) => {

            const targetPage = Number(page);

            if (

                currentView.isLoading ||

                currentView.error ||

                !Number.isSafeInteger(
                    targetPage
                ) ||

                targetPage < 1 ||

                targetPage > totalPages ||

                targetPage === currentPage

            ) {

                return;
            }


            // UPDATE PAGE

            setCurrentPage(targetPage);


            // SCROLL TO TOP

            scrollToTop();
        },

        [
            currentPage,
            totalPages,
            currentView.isLoading,
            currentView.error,
        ]
    );


    // =====================================================
    // PREVIOUS PAGE
    // =====================================================

    const previousPage = useCallback(() => {

        if (!canGoPrevious) {
            return;
        }

        goToPage(currentPage - 1);

    }, [
        canGoPrevious,
        currentPage,
        goToPage,
    ]);


    // =====================================================
    // NEXT PAGE
    // =====================================================

    const nextPage = useCallback(() => {

        if (!canGoNext) {
            return;
        }

        goToPage(currentPage + 1);

    }, [
        canGoNext,
        currentPage,
        goToPage,
    ]);


    // =====================================================
    // CLEAR SEARCH
    // =====================================================

    const clearSearch = useCallback(() => {

        setSearchTerm("");

        setCurrentPage(1);

    }, []);


    // =====================================================
    // RETRY REQUEST
    // =====================================================

    const retry = useCallback(() => {

        setRetryVersion(

            (version) => version + 1
        );

    }, []);


    // =====================================================
    // EXPOSE DIRECTORY STATE
    // =====================================================

    return {

        // QUERY

        searchTerm,

        normalizedSearch,

        hasSearch,

        filter,

        currentPage,

        totalPages,

        pageSize: USERS_PER_PAGE,


        // USER DATA

        users: currentView.users,

        totalUsersCount,

        communityCount,


        // PAGINATION

        next: currentView.next,

        previous: currentView.previous,

        canGoNext,

        canGoPrevious,


        // VIEW STATE

        isLoading: currentView.isLoading,

        loaded: currentView.loaded,

        error: currentView.error,


        // ACTIONS

        handleSearchChange,

        handleFilterChange,

        clearSearch,

        goToPage,

        previousPage,

        nextPage,

        retry,
    };
};


// =========================================================
// EXPORT
// =========================================================

export default useUsersDirectory;
