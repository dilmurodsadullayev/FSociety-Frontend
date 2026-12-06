// src/pages/assignments/AssignmentsPage.jsx

import React, {
    memo,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Code2,
    GraduationCap,
    RefreshCw,
    Search,
    X,
} from "lucide-react";

import {
    fetchAssignments,
    fetchAssignmentTopics,
    fetchAssignmentLanguages,

    selectAssignmentListState,
    selectAssignments,
    selectAssignmentsCount,
    selectAssignmentsNext,
    selectAssignmentsPrevious,

    selectAssignmentTopics,
    selectAssignmentTopicsLoading,
    selectAssignmentTopicsError,

    selectAssignmentLanguages,
    selectAssignmentLanguagesLoading,
    selectAssignmentLanguagesError,

    ASSIGNMENT_REQUEST_STATUS,
} from "../../features/assignments/assignmentsSlice";

import AssignmentCard
    from "../../components/assignments/AssignmentCard";

import AssignmentFilters, {
    INITIAL_ASSIGNMENT_FILTERS,
} from "../../components/assignments/AssignmentFilters";

import {
    AssignmentGridSkeleton,
} from "../../components/assignments/AssignmentCardSkeleton";


// =========================================================
// FSOCIETY — ASSIGNMENTS PAGE
// =========================================================
//
// Features:
//
// - Assignment catalog
// - Server-side search
// - Server-side filters
// - Server-side pagination
// - Independent catalog loading
// - Request cancellation
// - Stale response protection
// - Dark and light mode
// - Responsive layout
// - Winter Background compatibility
//
// =========================================================


// =========================================================
// CONSTANTS
// =========================================================

const PAGE_SIZE = 6;

const {
    IDLE,
    LOADING,
    SUCCEEDED,
    FAILED,
} = ASSIGNMENT_REQUEST_STATUS;

const numberFormatter =
    new Intl.NumberFormat("uz-UZ");


// =========================================================
// INITIAL QUERY FACTORY
// =========================================================

const createInitialQuery = () => ({
    search: "",
    page: 1,

    filters: {
        ...INITIAL_ASSIGNMENT_FILTERS,
    },
});


// =========================================================
// REQUEST PARAMETER BUILDER
// =========================================================
//
// Empty filter values must not be sent to the backend.
//
// =========================================================

const buildRequestParams = ({
    search,
    page,
    filters,
}) => {
    const params = {
        search: search.trim(),
        page,
        page_size: PAGE_SIZE,
    };

    Object.keys(
        INITIAL_ASSIGNMENT_FILTERS
    ).forEach((key) => {
        const value = filters[key];

        if (
            typeof value === "string" &&
            value.trim()
        ) {
            params[key] = value.trim();
        }
    });

    return params;
};


// =========================================================
// REQUEST PARAMETER COMPARISON
// =========================================================
//
// Prevent displaying results from a previous query
// while a new search or filter request is starting.
//
// =========================================================

const matchesRequestParams = (
    actual = {},
    expected = {}
) => {
    const keys = new Set([
        ...Object.keys(actual),
        ...Object.keys(expected),
    ]);

    return Array.from(keys).every(
        (key) =>
            String(actual[key] ?? "") ===
            String(expected[key] ?? "")
    );
};


// =========================================================
// ERROR MESSAGE
// =========================================================

const getErrorMessage = (error) => {
    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return "Topshiriqlarni yuklashda xatolik yuz berdi.";
};


// =========================================================
// ASSIGNMENTS HERO
// =========================================================

const AssignmentsHeader = memo(
    function AssignmentsHeader() {
        return (
            <header
                className="
                    relative overflow-hidden
                    rounded-3xl
                    border border-slate-200/80
                    bg-gradient-to-br
                    from-white via-cyan-50/90
                    to-indigo-100/80
                    px-5 py-8 shadow-sm
                    dark:border-white/[0.08]
                    dark:from-[#101720]
                    dark:via-[#0d1724]
                    dark:to-indigo-950/80
                    sm:px-8 sm:py-10
                    lg:px-10 lg:py-12
                "
            >

                {/* DECORATIVE GLOW */}

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -right-16 -top-20
                        h-72 w-72 rounded-full
                        bg-cyan-400/15 blur-3xl
                        dark:bg-cyan-500/10
                    "
                />

                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -bottom-10 right-0 hidden
                        rotate-[-12deg]
                        text-cyan-500/[0.07]
                        dark:text-cyan-400/[0.07]
                        sm:block
                    "
                >
                    <Code2
                        size={260}
                        strokeWidth={1}
                    />
                </div>


                {/* HERO CONTENT */}

                <div className="relative z-10 max-w-2xl">

                    <div
                        className="
                            mb-4 inline-flex
                            items-center gap-2
                            rounded-full border
                            border-cyan-200
                            bg-white/70 px-3 py-1.5
                            text-xs font-semibold
                            tracking-wide text-cyan-700
                            dark:border-cyan-500/20
                            dark:bg-cyan-500/10
                            dark:text-cyan-300
                        "
                    >
                        <GraduationCap
                            size={16}
                            aria-hidden="true"
                        />

                        FSOCIETY / LEARN & BUILD
                    </div>

                    <h1
                        className="
                            text-3xl font-extrabold
                            leading-tight tracking-tight
                            text-slate-950
                            dark:text-white
                            sm:text-4xl
                            lg:text-5xl
                        "
                    >
                        Bilimingni kodga{" "}

                        <span
                            className="
                                bg-gradient-to-r
                                from-cyan-600
                                to-indigo-600
                                bg-clip-text
                                text-transparent
                                dark:from-cyan-400
                                dark:to-indigo-400
                            "
                        >
                            aylantir.
                        </span>
                    </h1>

                    <p
                        className="
                            mt-4 max-w-xl
                            text-sm leading-relaxed
                            text-slate-600
                            dark:text-slate-400
                            sm:text-base
                        "
                    >
                        Amaliy topshiriqlarni bajar,
                        mentordan fikr-mulohaza ol
                        va bilimingni rivojlantir.
                        Muvaffaqiyatli yechimlar uchun
                        FCoin mukofotlarini qo‘lga kirit.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">

                        {[
                            "Real topshiriqlar",
                            "Mentor baholashi",
                            "FCoin mukofotlari",
                        ].map((item) => (
                            <span
                                key={item}
                                className="
                                    rounded-lg border
                                    border-slate-200/80
                                    bg-white/60
                                    px-3 py-1.5
                                    text-xs font-medium
                                    text-slate-600
                                    dark:border-white/[0.08]
                                    dark:bg-white/[0.04]
                                    dark:text-slate-300
                                "
                            >
                                {item}
                            </span>
                        ))}

                    </div>

                </div>

            </header>
        );
    }
);


// =========================================================
// SEARCH BAR
// =========================================================

const AssignmentSearchBar = memo(
    function AssignmentSearchBar({
        value,
        onChange,
        onSearch,
        onClear,
        onRefresh,
        isLoading,
    }) {
        return (
            <form
                role="search"
                onSubmit={(event) => {
                    event.preventDefault();
                    onSearch();
                }}
                className="
                    flex flex-col gap-3
                    sm:flex-row sm:items-center
                "
            >

                <div className="relative min-w-0 flex-1">

                    <Search
                        size={19}
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            left-4 top-1/2
                            -translate-y-1/2
                            text-slate-400
                        "
                    />

                    <input
                        type="search"
                        value={value}
                        onChange={(event) =>
                            onChange(event.target.value)
                        }
                        placeholder="Topshiriq qidirish..."
                        aria-label="Topshiriq qidirish"
                        maxLength={200}
                        className="
                            min-h-[48px] w-full
                            rounded-xl border
                            border-slate-200
                            bg-white/85
                            py-3 pl-12 pr-12
                            text-sm text-slate-900
                            outline-none
                            backdrop-blur-md
                            transition-colors
                            placeholder:text-slate-400
                            focus:border-cyan-500
                            focus:ring-2
                            focus:ring-cyan-500/10
                            dark:border-white/[0.08]
                            dark:bg-[#101720]/85
                            dark:text-slate-100
                            [&::-webkit-search-cancel-button]:hidden
                        "
                    />

                    {value && (
                        <button
                            type="button"
                            onClick={onClear}
                            aria-label="Qidiruvni tozalash"
                            className="
                                absolute right-3 top-1/2
                                flex h-8 w-8
                                -translate-y-1/2
                                items-center justify-center
                                rounded-lg text-slate-400
                                hover:bg-slate-100
                                hover:text-slate-700
                                dark:hover:bg-white/[0.07]
                                dark:hover:text-slate-200
                            "
                        >
                            <X size={17} />
                        </button>
                    )}

                </div>

                <div className="flex items-center gap-2">

                    <button
                        type="submit"
                        className="
                            inline-flex min-h-[48px]
                            flex-1 items-center
                            justify-center gap-2
                            rounded-xl
                            bg-gradient-to-r
                            from-cyan-600
                            to-indigo-600
                            px-5 py-3
                            text-sm font-semibold
                            text-white shadow-sm
                            hover:brightness-110
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                            sm:flex-none
                        "
                    >
                        <Search
                            size={16}
                            aria-hidden="true"
                        />

                        Qidirish
                    </button>

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={isLoading}
                        aria-label="Ro‘yxatni yangilash"
                        title="Ro‘yxatni yangilash"
                        className="
                            inline-flex h-12 w-12
                            shrink-0 items-center
                            justify-center
                            rounded-xl border
                            border-slate-200
                            bg-white/80
                            text-slate-600
                            hover:bg-slate-100
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            dark:border-white/[0.08]
                            dark:bg-[#101720]/85
                            dark:text-slate-300
                            dark:hover:bg-slate-800
                        "
                    >
                        <RefreshCw
                            size={19}
                            aria-hidden="true"
                            className={
                                isLoading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />
                    </button>

                </div>

            </form>
        );
    }
);


// =========================================================
// EMPTY STATE
// =========================================================

const AssignmentsEmptyState = memo(
    function AssignmentsEmptyState({
        hasFilters,
        onReset,
    }) {
        const Icon =
            hasFilters
                ? Search
                : ClipboardList;

        return (
            <div
                className="
                    flex min-h-[300px]
                    flex-col items-center
                    justify-center
                    rounded-2xl
                    border border-dashed
                    border-slate-300
                    bg-white/60
                    px-5 py-12 text-center
                    backdrop-blur-md
                    dark:border-slate-700
                    dark:bg-[#101720]/60
                "
            >

                <div
                    className="
                        mb-5 flex h-16 w-16
                        items-center justify-center
                        rounded-2xl
                        bg-cyan-50 text-cyan-600
                        dark:bg-cyan-500/10
                        dark:text-cyan-400
                    "
                >
                    <Icon
                        size={29}
                        aria-hidden="true"
                    />
                </div>

                <h2
                    className="
                        text-lg font-bold
                        text-slate-900
                        dark:text-slate-100
                    "
                >
                    {hasFilters
                        ? "Topshiriq topilmadi"
                        : "Hozircha topshiriqlar yo‘q"}
                </h2>

                <p
                    className="
                        mt-2 max-w-sm
                        text-sm leading-relaxed
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {hasFilters
                        ? "Qidiruv yoki filtr qiymatlarini o‘zgartirib, qaytadan urinib ko‘ring."
                        : "Sizga tegishli yangi topshiriqlar e’lon qilinganda shu yerda ko‘rinadi."}
                </p>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={onReset}
                        className="
                            mt-5 rounded-xl
                            bg-cyan-600
                            px-5 py-2.5
                            text-sm font-semibold
                            text-white
                            hover:bg-cyan-700
                        "
                    >
                        Barcha topshiriqlar
                    </button>
                )}

            </div>
        );
    }
);


// =========================================================
// ERROR STATE
// =========================================================

const AssignmentsErrorState = memo(
    function AssignmentsErrorState({
        error,
        onRetry,
        onReset,
        canReset,
    }) {
        return (
            <div
                role="alert"
                className="
                    flex min-h-[260px]
                    flex-col items-center
                    justify-center
                    rounded-2xl
                    border border-red-200/80
                    bg-red-50/70
                    px-5 py-10 text-center
                    dark:border-red-500/20
                    dark:bg-red-500/5
                "
            >

                <div
                    className="
                        mb-4 flex h-14 w-14
                        items-center justify-center
                        rounded-2xl
                        bg-red-100 text-red-600
                        dark:bg-red-500/10
                        dark:text-red-400
                    "
                >
                    <AlertCircle
                        size={28}
                        aria-hidden="true"
                    />
                </div>

                <h2
                    className="
                        text-lg font-bold
                        text-slate-900
                        dark:text-slate-100
                    "
                >
                    Topshiriqlar yuklanmadi
                </h2>

                <p
                    className="
                        mt-2 max-w-md
                        break-words text-sm
                        text-slate-600
                        dark:text-slate-400
                    "
                >
                    {getErrorMessage(error)}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2">

                    <button
                        type="button"
                        onClick={onRetry}
                        className="
                            inline-flex items-center
                            gap-2 rounded-xl
                            bg-cyan-600 px-4 py-2.5
                            text-sm font-semibold
                            text-white
                            hover:bg-cyan-700
                        "
                    >
                        <RefreshCw
                            size={16}
                            aria-hidden="true"
                        />

                        Qayta urinish
                    </button>

                    {canReset && (
                        <button
                            type="button"
                            onClick={onReset}
                            className="
                                rounded-xl border
                                border-slate-200
                                bg-white/80
                                px-4 py-2.5
                                text-sm font-semibold
                                text-slate-700
                                hover:bg-slate-100
                                dark:border-slate-700
                                dark:bg-slate-800
                                dark:text-slate-200
                            "
                        >
                            Filtrlarni tozalash
                        </button>
                    )}

                </div>

            </div>
        );
    }
);


// =========================================================
// PAGINATION
// =========================================================

const AssignmentPagination = memo(
    function AssignmentPagination({
        page,
        count,
        hasPrevious,
        hasNext,
        onPrevious,
        onNext,
    }) {
        if (!hasPrevious && !hasNext) {
            return null;
        }

        const totalPages = Math.max(
            1,
            Math.ceil(count / PAGE_SIZE)
        );

        const buttonClass = `
            inline-flex min-h-[42px]
            items-center justify-center gap-1.5
            rounded-xl border
            border-slate-200
            bg-white/80 px-3
            text-sm font-medium
            text-slate-700
            transition-colors
            hover:border-cyan-400
            hover:text-cyan-600
            disabled:cursor-not-allowed
            disabled:opacity-40
            dark:border-white/[0.08]
            dark:bg-[#101720]/85
            dark:text-slate-300
            dark:hover:text-cyan-400
            sm:px-4
        `;

        return (
            <nav
                aria-label="Topshiriqlar sahifalari"
                className="
                    mt-7 flex flex-wrap
                    items-center justify-center gap-3
                "
            >
                <button
                    type="button"
                    disabled={!hasPrevious}
                    onClick={onPrevious}
                    className={buttonClass}
                >
                    <ChevronLeft
                        size={17}
                        aria-hidden="true"
                    />

                    Oldingi
                </button>

                <span
                    aria-live="polite"
                    className="
                        min-w-[72px]
                        text-center
                        text-sm font-semibold
                        text-slate-600
                        dark:text-slate-300
                    "
                >
                    {page} / {totalPages}
                </span>

                <button
                    type="button"
                    disabled={!hasNext}
                    onClick={onNext}
                    className={buttonClass}
                >
                    Keyingi

                    <ChevronRight
                        size={17}
                        aria-hidden="true"
                    />
                </button>

            </nav>
        );
    }
);


// =========================================================
// ASSIGNMENTS PAGE CONTENT
// =========================================================

function AssignmentsPageContent({
    userId,
    isMentor,
}) {
    const dispatch = useDispatch();


    // =====================================================
    // REDUX — ASSIGNMENT CATALOG
    // =====================================================

    const listState = useSelector(
        selectAssignmentListState
    );

    const assignments = useSelector(
        selectAssignments
    );

    const count = useSelector(
        selectAssignmentsCount
    );

    const next = useSelector(
        selectAssignmentsNext
    );

    const previous = useSelector(
        selectAssignmentsPrevious
    );


    // =====================================================
    // REDUX — FILTER CATALOGS
    // =====================================================

    const languages = useSelector(
        selectAssignmentLanguages
    );

    const languagesLoading = useSelector(
        selectAssignmentLanguagesLoading
    );

    const languagesError = useSelector(
        selectAssignmentLanguagesError
    );

    const topics = useSelector(
        selectAssignmentTopics
    );

    const topicsLoading = useSelector(
        selectAssignmentTopicsLoading
    );

    const topicsError = useSelector(
        selectAssignmentTopicsError
    );


    // =====================================================
    // LOCAL QUERY STATE
    // =====================================================

    const [searchInput, setSearchInput] =
        useState("");

    const [query, setQuery] =
        useState(createInitialQuery);

    const [refreshVersion, setRefreshVersion] =
        useState(0);

    const [catalogVersion, setCatalogVersion] =
        useState(0);

    const {
        search,
        page,
        filters,
    } = query;


    // =====================================================
    // REQUEST PARAMETERS
    // =====================================================

    const requestParams = useMemo(
        () => buildRequestParams(query),
        [query]
    );

    const matchesCurrentQuery =
        matchesRequestParams(
            listState.params,
            requestParams
        );

    const isLoading =
        !matchesCurrentQuery ||
        listState.status === IDLE ||
        listState.status === LOADING;

    const isLoaded =
        matchesCurrentQuery &&
        listState.status === SUCCEEDED;

    const isError =
        matchesCurrentQuery &&
        listState.status === FAILED;

    const activeFilterCount =
        Object.values(filters).filter(Boolean).length;

    const hasFilters =
        Boolean(search) ||
        activeFilterCount > 0;


    // =====================================================
    // FETCH LANGUAGE AND TOPIC CATALOGS
    // =====================================================

    useEffect(() => {
        const languagesRequest = dispatch(
            fetchAssignmentLanguages()
        );

        const topicsRequest = dispatch(
            fetchAssignmentTopics()
        );

        return () => {
            languagesRequest.abort();
            topicsRequest.abort();
        };
    }, [
        dispatch,
        userId,
        catalogVersion,
    ]);


    // =====================================================
    // FETCH ASSIGNMENTS
    // =====================================================

    useEffect(() => {
        const request = dispatch(
            fetchAssignments(requestParams)
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        userId,
        requestParams,
        refreshVersion,
    ]);


    // =====================================================
    // SEARCH HANDLER
    // =====================================================

    const handleSearch = () => {
        const normalized = searchInput.trim();

        if (
            normalized === search &&
            page === 1
        ) {
            setRefreshVersion(
                (version) => version + 1
            );

            return;
        }

        setQuery((current) => ({
            ...current,
            search: normalized,
            page: 1,
        }));
    };


    // =====================================================
    // CLEAR SEARCH
    // =====================================================

    const handleClearSearch = () => {
        setSearchInput("");

        setQuery((current) => ({
            ...current,
            search: "",
            page: 1,
        }));
    };


    // =====================================================
    // CHANGE FILTERS
    // =====================================================

    const handleFiltersChange = (nextFilters) => {
        setQuery((current) => ({
            ...current,
            page: 1,

            filters: {
                ...INITIAL_ASSIGNMENT_FILTERS,
                ...nextFilters,
            },
        }));
    };


    // =====================================================
    // RESET ONLY FILTERS
    // =====================================================

    const handleResetFilters = () => {
        handleFiltersChange({
            ...INITIAL_ASSIGNMENT_FILTERS,
        });
    };


    // =====================================================
    // RESET ALL QUERY PARAMETERS
    // =====================================================

    const handleResetAll = () => {
        setSearchInput("");

        setQuery(
            createInitialQuery()
        );
    };


    // =====================================================
    // REFRESH CATALOG
    // =====================================================

    const handleRefresh = () => {
        setRefreshVersion(
            (version) => version + 1
        );
    };

    const handleRetryFilterCatalog = () => {
        setCatalogVersion(
            (version) => version + 1
        );
    };


    // =====================================================
    // PAGINATION HANDLERS
    // =====================================================

    const handlePrevious = () => {
        if (
            !isLoaded ||
            !previous ||
            page <= 1
        ) {
            return;
        }

        setQuery((current) => ({
            ...current,
            page: Math.max(
                1,
                current.page - 1
            ),
        }));
    };

    const handleNext = () => {
        if (!isLoaded || !next) {
            return;
        }

        setQuery((current) => ({
            ...current,
            page: current.page + 1,
        }));
    };


    // =====================================================
    // PAGE RENDER
    // =====================================================

    return (
        <main
            className="
                relative z-10
                mx-auto w-full min-w-0
                max-w-7xl
                px-4 pb-12 pt-6
                sm:px-6 sm:pt-8
                lg:px-8
            "
        >

            {/* HERO */}

            <AssignmentsHeader />


            {/* SEARCH */}

            <section
                aria-label="Topshiriqlar qidiruvi"
                className="mt-5 sm:mt-6"
            >
                <AssignmentSearchBar
                    value={searchInput}
                    onChange={setSearchInput}
                    onSearch={handleSearch}
                    onClear={handleClearSearch}
                    onRefresh={handleRefresh}
                    isLoading={isLoading}
                />
            </section>


            {/* FILTER PANEL */}

            <div className="mt-4">

                <AssignmentFilters
                    filters={filters}
                    languages={languages}
                    topics={topics}
                    languagesLoading={languagesLoading}
                    topicsLoading={topicsLoading}
                    languagesError={languagesError}
                    topicsError={topicsError}
                    isMentor={isMentor}
                    onChange={handleFiltersChange}
                    onReset={handleResetFilters}
                    onRetryCatalog={handleRetryFilterCatalog}
                />

            </div>


            {/* CATALOG HEADER */}

            <div
                className="
                    mb-4 mt-7 flex flex-wrap
                    items-center justify-between
                    gap-3
                "
            >
                <div className="flex items-center gap-2.5">

                    <ClipboardList
                        size={22}
                        aria-hidden="true"
                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-xl font-bold
                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Topshiriqlar
                    </h2>

                </div>

                <span
                    aria-live="polite"
                    className="
                        text-sm text-slate-500
                        dark:text-slate-400
                    "
                >
                    {isLoaded &&
                        `${numberFormatter.format(count)} ta topshiriq`}
                </span>

            </div>


            {/* ACTIVE SEARCH */}

            {search && (
                <div className="mb-4 flex flex-wrap gap-2">

                    <span
                        className="
                            inline-flex max-w-full
                            items-center gap-2
                            rounded-lg border
                            border-cyan-200
                            bg-cyan-50/80
                            px-3 py-1.5
                            text-xs font-medium
                            text-cyan-700
                            dark:border-cyan-500/20
                            dark:bg-cyan-500/10
                            dark:text-cyan-300
                        "
                    >
                        <Search
                            size={14}
                            aria-hidden="true"
                            className="shrink-0"
                        />

                        <span className="break-all">
                            {search}
                        </span>

                        <button
                            type="button"
                            onClick={handleClearSearch}
                            aria-label="Qidiruvni olib tashlash"
                            className="
                                shrink-0 rounded
                                p-0.5
                                hover:bg-cyan-200/50
                                dark:hover:bg-cyan-500/20
                            "
                        >
                            <X size={14} />
                        </button>

                    </span>

                </div>
            )}


            {/* ASSIGNMENT RESULTS */}

            <section
                aria-label="Topshiriqlar ro‘yxati"
                aria-busy={isLoading}
            >

                {isLoading && (
                    <AssignmentGridSkeleton
                        count={PAGE_SIZE}
                    />
                )}


                {isError && (
                    <AssignmentsErrorState
                        error={listState.error}
                        onRetry={handleRefresh}
                        onReset={handleResetAll}
                        canReset={
                            hasFilters ||
                            page !== 1
                        }
                    />
                )}


                {isLoaded &&
                    assignments.length === 0 && (
                        <AssignmentsEmptyState
                            hasFilters={hasFilters}
                            onReset={handleResetAll}
                        />
                    )}


                {isLoaded &&
                    assignments.length > 0 && (
                        <div
                            className="
                                grid grid-cols-1
                                gap-4
                                md:grid-cols-2
                                xl:grid-cols-3
                                sm:gap-5
                            "
                        >
                            {assignments.map(
                                (assignment) => (
                                    <AssignmentCard
                                        key={
                                            assignment.id ??
                                            assignment.slug
                                        }
                                        assignment={assignment}
                                    />
                                )
                            )}
                        </div>
                    )}


                {isLoaded && (
                    <AssignmentPagination
                        page={page}
                        count={count}
                        hasPrevious={Boolean(previous)}
                        hasNext={Boolean(next)}
                        onPrevious={handlePrevious}
                        onNext={handleNext}
                    />
                )}

            </section>

        </main>
    );
}


// =========================================================
// AUTHENTICATED PAGE WRAPPER
// =========================================================
//
// Remount local search and filter state when the
// authenticated account changes.
//
// =========================================================

function AssignmentsPage() {
    const {
        user,
        isLoggedIn,
        isLoading,
    } = useSelector(
        (state) => state.auth
    );

    const userId =
        user?.id ??
        user?.pk ??
        null;

    const sessionReady =
        isLoggedIn === true &&
        isLoading === false &&
        userId !== null;

    if (!sessionReady) {
        return (
            <div
                className="
                    mx-auto w-full
                    max-w-7xl
                    px-4 py-8
                    sm:px-6 lg:px-8
                "
            >
                <AssignmentGridSkeleton
                    count={PAGE_SIZE}
                />
            </div>
        );
    }

    return (
        <AssignmentsPageContent
            key={String(userId)}
            userId={String(userId)}
            isMentor={
                user?.is_superuser === true
            }
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentsPage;