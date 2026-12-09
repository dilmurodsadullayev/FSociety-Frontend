// src/pages/assignments/mentor/MentorSubmissionsPage.jsx

import React, {
    useEffect,
    useState,
} from "react";

import { useSelector } from "react-redux";

import AssignmentService, {
    getAssignmentError,
    normalizeAssignmentResourceId,
} from "../../../services/assignments/assignmentsApi";

import {
    getMentorUserId,
    hasMentorPermission,
} from "./MentorAssignmentCreatePage";

// =========================================================
// MENTOR SUBMISSION COMPONENTS
// =========================================================

import MentorSubmissionCard
    from "../../../components/assignments/mentor/submissions/MentorSubmissionCard";

import {
    MentorSubmissionsSkeleton,
    MENTOR_SUBMISSIONS_GRID_CLASS,
} from "../../../components/assignments/mentor/submissions/MentorSubmissionCardSkeleton";

import {
    MENTOR_SUBMISSION_QUEUE,
    DEFAULT_SUBMISSION_QUEUE,
    isValidSubmissionQueue,
} from "../../../components/assignments/mentor/submissions/MentorSubmissionFilters";

import MentorSubmissionToolbar, {
    DEFAULT_SUBMISSION_ORDERING,
    isValidSubmissionOrdering,
    normalizeSubmissionSearch,
} from "../../../components/assignments/mentor/submissions/MentorSubmissionToolbar";

import MentorSubmissionsHeader, {
    MentorSubmissionsSectionHeader,
} from "../../../components/assignments/mentor/submissions/MentorSubmissionsHeader";

import MentorSubmissionsPagination
    from "../../../components/assignments/mentor/submissions/MentorSubmissionsPagination";

import MentorSubmissionsEmpty
    from "../../../components/assignments/mentor/submissions/MentorSubmissionsEmpty";

import MentorSubmissionsError
    from "../../../components/assignments/mentor/submissions/MentorSubmissionsError";

// =========================================================
// FSOCIETY — MENTOR REVIEW CENTER
// =========================================================

const MENTOR_ROUTE = "/assignments/mentor";

const REVIEW_BASE_PATH =
    "/assignments/mentor/submissions";

const PAGE_SIZE = 10;

const SKELETON_COUNT = 6;

const SEARCH_DELAY = 350;

const INITIAL_QUERY = Object.freeze({
    queue: MENTOR_SUBMISSION_QUEUE.PENDING,
    search: "",
    ordering: DEFAULT_SUBMISSION_ORDERING,
    page: 1,
});

// =========================================================
// SHARED PAGE STYLES
// =========================================================

const PAGE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0 max-w-[1480px]

    space-y-3
    px-3 pb-6 pt-3

    sm:px-4
    lg:px-5
    xl:space-y-4
`;

const SECTION_HEADER_CLASS = `
    rounded-xl border
    border-slate-200/90
    bg-white/95
    px-3 py-2.5
    shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

// =========================================================
// REQUEST STATUS
// =========================================================

const REQUEST_STATUS = Object.freeze({
    IDLE: "idle",
    LOADING: "loading",
    SUCCEEDED: "succeeded",
    FAILED: "failed",
});

const createRequestState = (
    requestKey = null,
    status = REQUEST_STATUS.IDLE
) => ({
    requestKey,
    status,
    submissions: [],
    count: 0,
    hasNextPage: false,
    hasPreviousPage: false,
    error: null,
});

// =========================================================
// VALIDATION HELPERS
// =========================================================

const isRecord = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const isValidCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const isPositiveInteger = (value) =>
    Number.isSafeInteger(value) &&
    value > 0;

const getValidResourceId = (value) => {
    try {
        const id = normalizeAssignmentResourceId(value);

        if (
            id.length > 19 ||
            (
                id.length === 19 &&
                id > "9223372036854775807"
            )
        ) {
            return null;
        }

        return id;
    } catch {
        return null;
    }
};

// =========================================================
// NORMALIZE SEARCH QUERY
// =========================================================

const normalizeSearchQuery = (value) =>
    normalizeSubmissionSearch(value).trim();

// =========================================================
// NORMALIZE SERVER RESPONSE
// =========================================================

function normalizeSubmissionsResponse(response) {
    if (
        !isRecord(response) ||
        !Array.isArray(response.results) ||
        !isValidCount(response.count)
    ) {
        throw new Error(
            "Invalid mentor submissions response."
        );
    }

    const seenIds = new Set();

    const submissions = response.results.map((item) => {
        if (!isRecord(item)) {
            throw new Error(
                "Invalid mentor submission item."
            );
        }

        const id = getValidResourceId(item.id);

        if (
            !id ||
            seenIds.has(id) ||
            !isRecord(item.student) ||
            !isRecord(item.assignment) ||
            typeof item.status !== "string"
        ) {
            throw new Error(
                "Invalid or duplicate submission."
            );
        }

        seenIds.add(id);

        return item;
    });

    if (submissions.length > response.count) {
        throw new Error(
            "Invalid submissions count."
        );
    }

    return {
        submissions,
        count: response.count,
        hasNextPage: Boolean(response.next),
        hasPreviousPage: Boolean(response.previous),
    };
}

// =========================================================
// BUILD PRIVATE API QUERY PARAMETERS
// =========================================================

function buildSubmissionParams(query) {
    const params = {
        queue: query.queue,
        page: query.page,
        page_size: PAGE_SIZE,
    };

    const search = normalizeSearchQuery(
        query.search
    );

    if (search) {
        params.search = search;
    }

    if (
        query.ordering &&
        isValidSubmissionOrdering(query.ordering)
    ) {
        params.ordering = query.ordering;
    }

    return params;
}

// =========================================================
// AUTHENTICATED MENTOR CONTENT
// =========================================================

function MentorSubmissionsContent({
    userId,
}) {
    // =====================================================
    // QUERY STATE
    // =====================================================

    const [searchInput, setSearchInput] =
        useState("");

    const [query, setQuery] =
        useState(() => ({
            ...INITIAL_QUERY,
        }));

    const [refreshVersion, setRefreshVersion] =
        useState(0);

    // =====================================================
    // PRIVATE SERVER STATE
    // =====================================================

    const [result, setResult] =
        useState(() => createRequestState());

    // =====================================================
    // SEARCH DEBOUNCE
    // =====================================================

    const normalizedSearch =
        normalizeSearchQuery(searchInput);

    const isSearchPending =
        normalizedSearch !== query.search;

    useEffect(() => {
        if (!isSearchPending) {
            return undefined;
        }

        const timer = setTimeout(() => {
            setQuery((previous) => ({
                ...previous,
                search: normalizedSearch,
                page: 1,
            }));
        }, SEARCH_DELAY);

        return () => {
            clearTimeout(timer);
        };
    }, [
        normalizedSearch,
        isSearchPending,
    ]);

    // =====================================================
    // REQUEST IDENTITY
    // =====================================================
    //
    // Private results belong to a specific user,
    // filter, search, ordering and page.
    // Stale responses must never appear.
    // =====================================================

    const requestKey = JSON.stringify([
        userId,
        query.queue,
        query.search,
        query.ordering,
        query.page,
        refreshVersion,
    ]);

    const matchesCurrentRequest =
        result.requestKey === requestKey;

    const isLoading =
        isSearchPending ||
        !matchesCurrentRequest ||
        result.status === REQUEST_STATUS.IDLE ||
        result.status === REQUEST_STATUS.LOADING;

    const isLoaded =
        !isLoading &&
        matchesCurrentRequest &&
        result.status === REQUEST_STATUS.SUCCEEDED;

    const hasError =
        !isLoading &&
        matchesCurrentRequest &&
        result.status === REQUEST_STATUS.FAILED;

    const hasFilters =
        query.queue !== DEFAULT_SUBMISSION_QUEUE ||
        Boolean(normalizedSearch) ||
        query.ordering !== DEFAULT_SUBMISSION_ORDERING;

    const showResultSkeleton =
        query.queue === MENTOR_SUBMISSION_QUEUE.ACCEPTED;

    // =====================================================
    // FETCH OWNED SUBMISSIONS
    // =====================================================

    useEffect(() => {
        if (isSearchPending) {
            return undefined;
        }

        const controller = new AbortController();

        let active = true;

        const canUpdate = () =>
            active &&
            !controller.signal.aborted;

        const updateResult = (nextState) => {
            if (!canUpdate()) {
                return;
            }

            setResult({
                requestKey,
                ...nextState,
            });
        };

        updateResult(
            createRequestState(
                requestKey,
                REQUEST_STATUS.LOADING
            )
        );

        const loadSubmissions = async () => {
            try {
                const params =
                    buildSubmissionParams(query);

                const response =
                    await AssignmentService.getMentorSubmissions(
                        params,
                        {
                            signal: controller.signal,
                        }
                    );

                if (!canUpdate()) {
                    return;
                }

                const normalized =
                    normalizeSubmissionsResponse(response);

                // A page may become empty after
                // submissions change on the server.

                if (
                    query.page > 1 &&
                    normalized.submissions.length === 0
                ) {
                    const lastPage = Math.max(
                        1,
                        Math.ceil(
                            normalized.count / PAGE_SIZE
                        )
                    );

                    const nextPage = Math.max(
                        1,
                        Math.min(
                            query.page - 1,
                            lastPage
                        )
                    );

                    setQuery((previous) => {
                        if (previous !== query) {
                            return previous;
                        }

                        return {
                            ...previous,
                            page: nextPage,
                        };
                    });

                    return;
                }

                updateResult({
                    status: REQUEST_STATUS.SUCCEEDED,
                    ...normalized,
                    error: null,
                });
            } catch (error) {
                if (!canUpdate()) {
                    return;
                }

                const normalized =
                    getAssignmentError(error);

                if (normalized.isAborted) {
                    return;
                }

                // DRF returns 404 for invalid pages.
                // Recover without repeatedly requesting
                // an unavailable page.

                if (
                    normalized.status === 404 &&
                    query.page > 1
                ) {
                    setQuery((previous) => {
                        if (previous !== query) {
                            return previous;
                        }

                        return {
                            ...previous,
                            page: 1,
                        };
                    });

                    return;
                }

                updateResult({
                    ...createRequestState(
                        requestKey,
                        REQUEST_STATUS.FAILED
                    ),
                    error: normalized,
                });
            }
        };

        void loadSubmissions();

        return () => {
            active = false;
            controller.abort();
        };
    }, [
        requestKey,
        query,
        userId,
        isSearchPending,
    ]);

    // =====================================================
    // SEARCH HANDLER
    // =====================================================

    const handleSearchChange = (value) => {
        setSearchInput(
            normalizeSubmissionSearch(value)
        );
    };

    // =====================================================
    // QUEUE FILTER HANDLER
    // =====================================================

    const handleQueueChange = (queue) => {
        if (!isValidSubmissionQueue(queue)) {
            return;
        }

        setQuery((previous) => {
            if (
                previous.queue === queue &&
                previous.search === normalizedSearch
            ) {
                return previous;
            }

            return {
                ...previous,
                queue,
                search: normalizedSearch,
                page: 1,
            };
        });
    };

    // =====================================================
    // ORDERING HANDLER
    // =====================================================

    const handleOrderingChange = (ordering) => {
        if (!isValidSubmissionOrdering(ordering)) {
            return;
        }

        setQuery((previous) => {
            if (
                previous.ordering === ordering &&
                previous.search === normalizedSearch
            ) {
                return previous;
            }

            return {
                ...previous,
                ordering,
                search: normalizedSearch,
                page: 1,
            };
        });
    };

    // =====================================================
    // RESET ALL FILTERS
    // =====================================================

    const handleResetFilters = () => {
        setSearchInput("");

        setQuery({
            queue: DEFAULT_SUBMISSION_QUEUE,
            search: "",
            ordering: DEFAULT_SUBMISSION_ORDERING,
            page: 1,
        });
    };

    // =====================================================
    // REFRESH CURRENT RESULTS
    // =====================================================

    const handleRefresh = () => {
        if (isLoading) {
            return;
        }

        setRefreshVersion(
            (previous) => previous + 1
        );
    };

    // =====================================================
    // PAGE CHANGE
    // =====================================================

    const handlePageChange = (nextPage) => {
        if (
            !isLoaded ||
            !isPositiveInteger(nextPage) ||
            nextPage === query.page
        ) {
            return;
        }

        const totalPages = Math.max(
            1,
            Math.ceil(
                result.count / PAGE_SIZE
            )
        );

        if (nextPage > totalPages) {
            return;
        }

        if (
            nextPage > query.page &&
            !result.hasNextPage
        ) {
            return;
        }

        if (
            nextPage < query.page &&
            !result.hasPreviousPage
        ) {
            return;
        }

        setQuery((previous) => ({
            ...previous,
            page: nextPage,
        }));
    };

    // =====================================================
    // FILTER RESULT COUNTS
    // =====================================================
    //
    // Only show confirmed counts.
    // Do not send additional API requests
    // for individual filter badges.
    // =====================================================

    const filterCounts = isLoaded
        ? {
            [query.queue]: result.count,
        }
        : null;

    // =====================================================
    // MAIN REVIEW CENTER
    // =====================================================

    return (
        <main className={PAGE_CLASS}>

            {/* PAGE HEADER */}

            <MentorSubmissionsHeader
                backPath={MENTOR_ROUTE}
            />

            {/* SEARCH, FILTERS AND ORDERING */}

            <MentorSubmissionToolbar
                queue={query.queue}
                search={searchInput}
                ordering={query.ordering}
                counts={filterCounts}
                loading={isLoading}
                onQueueChange={handleQueueChange}
                onSearchChange={handleSearchChange}
                onOrderingChange={handleOrderingChange}
                onRefresh={handleRefresh}
                onReset={handleResetFilters}
            />

            {/* CURRENT QUEUE HEADER */}

            <MentorSubmissionsSectionHeader
                queue={query.queue}
                count={
                    isLoaded
                        ? result.count
                        : null
                }
                loading={isLoading}
                search={normalizedSearch}
                className={SECTION_HEADER_CLASS}
            />

            {/* LOADING SKELETON */}

            {isLoading && (
                <MentorSubmissionsSkeleton
                    count={SKELETON_COUNT}
                    showResult={showResultSkeleton}
                />
            )}

            {/* PRIVATE REQUEST ERROR */}

            {hasError && (
                <MentorSubmissionsError
                    error={result.error}
                    onRetry={handleRefresh}
                    onReset={handleResetFilters}
                    backPath={MENTOR_ROUTE}
                    showBack
                />
            )}

            {/* EMPTY RESULTS */}

            {isLoaded &&
                result.submissions.length === 0 && (
                    <MentorSubmissionsEmpty
                        queue={query.queue}
                        search={query.search}
                        hasFilters={hasFilters}
                        onReset={handleResetFilters}
                        onRefresh={handleRefresh}
                    />
                )}

            {/* RESPONSIVE SUBMISSIONS GRID */}

            {isLoaded &&
                result.submissions.length > 0 && (
                    <section
                        aria-label="O‘quvchilar yuborgan yechimlar"
                        className={`
                            ${MENTOR_SUBMISSIONS_GRID_CLASS}
                        `}
                    >
                        {result.submissions.map(
                            (submission) => (
                                <MentorSubmissionCard
                                    key={String(submission.id)}
                                    submission={submission}
                                    reviewBasePath={REVIEW_BASE_PATH}
                                    className={
                                        result.submissions.length === 1
                                            ? "max-w-[520px]"
                                            : ""
                                    }
                                />
                            )
                        )}
                    </section>
                )}

            {/* PAGINATION */}

            {isLoaded &&
                result.submissions.length > 0 && (
                    <MentorSubmissionsPagination
                        page={query.page}
                        pageSize={PAGE_SIZE}
                        count={result.count}
                        hasNextPage={result.hasNextPage}
                        hasPreviousPage={result.hasPreviousPage}
                        onPageChange={handlePageChange}
                    />
                )}

        </main>
    );
}

// =========================================================
// AUTHENTICATION LOADING STATE
// =========================================================

function MentorSubmissionsAuthLoading() {
    return (
        <main className={PAGE_CLASS}>
            <MentorSubmissionsHeader
                disabled
            />

            <MentorSubmissionsSectionHeader
                queue={INITIAL_QUERY.queue}
                loading
                className={SECTION_HEADER_CLASS}
            />

            <MentorSubmissionsSkeleton
                count={SKELETON_COUNT}
            />
        </main>
    );
}

// =========================================================
// ACCESS RESTRICTED STATE
// =========================================================

function MentorSubmissionsAccessError({
    status,
}) {
    return (
        <main className={PAGE_CLASS}>
            <MentorSubmissionsError
                error={{ status }}
                backPath="/assignments"
                showBack={false}
            />
        </main>
    );
}

// =========================================================
// PROTECTED MENTOR SUBMISSIONS PAGE
// =========================================================

function MentorSubmissionsPage() {
    const auth = useSelector(
        (state) => state.auth
    );

    const user = auth?.user;

    const userId = getMentorUserId(user);

    // =====================================================
    // AUTHENTICATION BOOTSTRAP
    // =====================================================

    if (auth?.isLoading === true) {
        return <MentorSubmissionsAuthLoading />;
    }

    // =====================================================
    // AUTHENTICATION REQUIRED
    // =====================================================

    if (
        auth?.isLoggedIn !== true ||
        !userId
    ) {
        return (
            <MentorSubmissionsAccessError
                status={401}
            />
        );
    }

    // =====================================================
    // MENTOR PERMISSION
    // =====================================================

    if (!hasMentorPermission(user)) {
        return (
            <MentorSubmissionsAccessError
                status={403}
            />
        );
    }

    // =====================================================
    // ACCOUNT ISOLATION
    // =====================================================
    //
    // Changing the authenticated user unmounts
    // the previous private submission state and
    // cancels its pending API requests.
    // =====================================================

    return (
        <MentorSubmissionsContent
            key={`mentor-submissions:${userId}`}
            userId={userId}
        />
    );
}

export default MentorSubmissionsPage;