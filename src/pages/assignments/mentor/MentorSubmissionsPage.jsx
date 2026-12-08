
// src/pages/assignments/mentor/MentorSubmissionsPage.jsx

import React, {
    memo,
    useEffect,
    useState,
} from "react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FileCode2,
    GitPullRequest,
    Inbox,
    Layers3,
    Loader2,
    RefreshCw,
    RotateCcw,
    Search,
    ShieldAlert,
    X,
} from "lucide-react";

// =========================================================
// REDUX
// =========================================================

import {
    fetchMentorSubmissions,
    selectAssignmentMentorState,
    selectMentorQueueState,
    selectMentorMutationState,
    MENTOR_REQUEST_STATUS,
} from "../../../features/assignments/assignmentMentorSlice";

// =========================================================
// COMPONENTS
// =========================================================

import MentorSubmissionCard
    from "../../../components/assignments/mentor/submissions/MentorSubmissionCard";

import {
    getMentorUserId,
    hasMentorPermission,
} from "./MentorAssignmentCreatePage";

// =========================================================
// CONSTANTS
// =========================================================

const MENTOR_ROUTE = "/assignments/mentor";

const SUBMISSIONS_ROUTE =
    "/assignments/mentor/submissions";

const PAGE_SIZE = 10;
const SEARCH_DELAY = 350;
const MAX_SEARCH_LENGTH = 150;

const QUEUE_FILTERS = [
    {
        value: "all",
        label: "Barchasi",
        icon: Layers3,
        activeClass: `
            border-violet-500/40 bg-violet-500/10
            text-violet-700 dark:text-violet-300
        `,
    },
    {
        value: "pending",
        label: "Tekshirish kutilmoqda",
        icon: Clock3,
        activeClass: `
            border-amber-500/40 bg-amber-500/10
            text-amber-700 dark:text-amber-300
        `,
    },
    {
        value: "accepted",
        label: "Tasdiqlangan",
        icon: CheckCircle2,
        activeClass: `
            border-emerald-500/40 bg-emerald-500/10
            text-emerald-700 dark:text-emerald-300
        `,
    },
    {
        value: "changes_requested",
        label: "Qayta ishlash",
        icon: RotateCcw,
        activeClass: `
            border-orange-500/40 bg-orange-500/10
            text-orange-700 dark:text-orange-300
        `,
    },
];

const ORDERING_OPTIONS = [
    {
        value: "",
        label: "Standart tartib",
    },
    {
        value: "oldest",
        label: "Avval yuborilganlar",
    },
    {
        value: "newest",
        label: "Oxirgi yuborilganlar",
    },
    {
        value: "score",
        label: "Yuqori baholanganlar",
    },
    {
        value: "attempts",
        label: "Ko‘p urinishlar",
    },
];

const PAGE_CLASS = `
    relative z-10 mx-auto
    w-full min-w-0 max-w-[1600px]

    space-y-5

    px-3 pb-8 pt-3
    sm:px-5 sm:pt-5
    lg:px-6
`;

const PANEL_CLASS = `
    min-w-0 rounded-2xl border

    border-slate-200/90
    bg-white/95 shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141b28]/95
`;

const BUTTON_CLASS = `
    inline-flex min-h-[40px]
    items-center justify-center gap-2

    rounded-xl border px-3.5 py-2

    text-xs font-semibold

    border-slate-200
    bg-white text-slate-700

    hover:border-violet-300
    hover:text-violet-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:text-violet-300

    outline-none transition-colors

    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;

const numberFormatter = new Intl.NumberFormat("uz-UZ");

// =========================================================
// HELPERS
// =========================================================

const normalizeSearch = (value) =>
    typeof value === "string"
        ? value.trim()
            .replace(/^@/, "")
            .slice(0, MAX_SEARCH_LENGTH)
        : "";

const normalizeAssignmentSlug = (value) =>
    typeof value === "string" &&
    value.length <= 180 &&
    /^[a-zA-Z0-9_-]+$/.test(value)
        ? value
        : "";

const normalizeStudentId = (value) =>
    typeof value === "string" &&
    /^[1-9]\d{0,18}$/.test(value) &&
    (
        value.length < 19 ||
        value <= "9223372036854775807"
    )
        ? value
        : "";

const getErrorMessage = (error) => {
    if (typeof error?.message === "string") {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "Yechimlarni yuklashda xatolik yuz berdi.";
};

const areParamsEqual = (left = {}, right = {}) => {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);

    return (
        leftKeys.length === rightKeys.length &&
        leftKeys.every(
            (key) => left[key] === right[key]
        )
    );
};

// =========================================================
// HEADER
// =========================================================

const MentorSubmissionsHeader = memo(
    function MentorSubmissionsHeader({
        loading,
        onRefresh,
    }) {
        return (
            <header
                className={`
                    relative isolate overflow-hidden
                    p-4 sm:p-6

                    ${PANEL_CLASS}
                `}
            >
                <div
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        -right-20 -top-28 -z-10

                        h-72 w-72 rounded-full

                        bg-violet-500/[0.07]
                        blur-3xl

                        dark:bg-violet-500/10
                    "
                />

                <Link
                    to={MENTOR_ROUTE}
                    className="
                        mb-5 inline-flex items-center gap-2

                        text-xs font-medium
                        text-slate-500
                        hover:text-violet-700

                        dark:text-slate-400
                        dark:hover:text-violet-300

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500
                    "
                >
                    <ArrowLeft size={15} />
                    Mentor markaziga qaytish
                </Link>

                <div
                    className="
                        flex flex-wrap items-start
                        justify-between gap-4
                    "
                >
                    <div className="flex min-w-0 items-center gap-4">
                        <div
                            className="
                                flex h-14 w-14 shrink-0
                                items-center justify-center

                                rounded-2xl border

                                border-violet-300/40
                                bg-violet-500/10
                                text-violet-600

                                dark:border-violet-400/20
                                dark:text-violet-300

                                sm:h-16 sm:w-16
                            "
                        >
                            <GitPullRequest
                                size={29}
                                strokeWidth={1.7}
                            />
                        </div>

                        <div className="min-w-0">
                            <p
                                className="
                                    font-mono text-[10px]
                                    font-semibold tracking-widest

                                    text-violet-600
                                    dark:text-violet-400
                                "
                            >
                                FSOCIETY / MENTOR CENTER
                            </p>

                            <h1
                                className="
                                    mt-1 text-xl font-bold
                                    tracking-tight

                                    text-slate-900
                                    dark:text-slate-100

                                    sm:text-3xl
                                "
                            >
                                Yechimlar markazi
                            </h1>

                            <p
                                className="
                                    mt-1.5 text-xs leading-relaxed
                                    text-slate-500

                                    dark:text-slate-400
                                    sm:text-sm
                                "
                            >
                                O‘quvchilar yuborgan yechimlarni
                                tekshiring, baholang va fikr bildiring.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                        className={BUTTON_CLASS}
                    >
                        <RefreshCw
                            size={15}
                            className={
                                loading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        Yangilash
                    </button>
                </div>
            </header>
        );
    }
);

// =========================================================
// QUEUE FILTERS
// =========================================================

const MentorQueueFilters = memo(
    function MentorQueueFilters({
        value,
        onChange,
    }) {
        return (
            <div
                role="group"
                aria-label="Yechimlar holati"
                className="
                    grid grid-cols-1 gap-2
                    min-[360px]:grid-cols-2
                    xl:grid-cols-4
                "
            >
                {QUEUE_FILTERS.map((filter) => {
                    const Icon = filter.icon;
                    const active = value === filter.value;

                    return (
                        <button
                            key={filter.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange(filter.value)}
                            className={`
                                flex min-w-0 items-center gap-3

                                rounded-2xl border
                                p-3 text-left

                                text-xs font-semibold

                                transition-colors
                                outline-none

                                focus-visible:ring-2
                                focus-visible:ring-violet-500

                                motion-reduce:transition-none

                                ${active
                                    ? filter.activeClass
                                    : `
                                        border-slate-200/90
                                        bg-white/95
                                        text-slate-600

                                        hover:border-violet-300

                                        dark:border-white/[0.08]
                                        dark:bg-[#141b28]/95
                                        dark:text-slate-400

                                        dark:hover:text-slate-200
                                    `}
                            `}
                        >
                            <span
                                className="
                                    flex h-9 w-9 shrink-0
                                    items-center justify-center

                                    rounded-xl bg-current/[0.05]
                                "
                            >
                                <Icon size={19} />
                            </span>

                            <span className="min-w-0 flex-1">
                                {filter.label}
                            </span>

                            {active && (
                                <span
                                    aria-hidden="true"
                                    className="
                                        h-2 w-2 shrink-0
                                        rounded-full bg-current
                                    "
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        );
    }
);

// =========================================================
// SEARCH AND SORTING
// =========================================================

const MentorSubmissionToolbar = memo(
    function MentorSubmissionToolbar({
        search,
        ordering,
        assignmentSlug,
        studentId,
        onSearchChange,
        onOrderingChange,
        onClearFilters,
    }) {
        const hasFilters =
            Boolean(search) ||
            Boolean(ordering) ||
            Boolean(assignmentSlug) ||
            Boolean(studentId);

        return (
            <section className={`${PANEL_CLASS} p-3`}>
                <div
                    className="
                        flex flex-col gap-3
                        lg:flex-row lg:items-center
                    "
                >
                    <div className="relative min-w-0 flex-1">
                        <Search
                            size={17}
                            aria-hidden="true"
                            className="
                                pointer-events-none absolute
                                left-3 top-1/2
                                -translate-y-1/2

                                text-slate-400
                            "
                        />

                        <input
                            type="search"
                            value={search}
                            maxLength={MAX_SEARCH_LENGTH}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            aria-label="O‘quvchi yoki topshiriqni qidirish"
                            placeholder="O‘quvchi yoki topshiriqni qidirish..."
                            className="
                                h-11 w-full min-w-0
                                rounded-xl border

                                border-slate-200
                                bg-slate-50

                                pl-10 pr-10 text-sm

                                text-slate-800
                                placeholder:text-slate-400

                                dark:border-white/[0.08]
                                dark:bg-white/[0.035]
                                dark:text-slate-200

                                outline-none

                                focus:border-violet-500/50
                                focus:ring-2
                                focus:ring-violet-500/10
                            "
                        />

                        {search && (
                            <button
                                type="button"
                                aria-label="Qidiruvni tozalash"
                                onClick={() => onSearchChange("")}
                                className="
                                    absolute right-2 top-1/2
                                    flex h-7 w-7
                                    -translate-y-1/2
                                    items-center justify-center

                                    rounded-lg
                                    text-slate-400

                                    hover:bg-slate-200/70
                                    dark:hover:bg-white/10
                                "
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <select
                        value={ordering}
                        aria-label="Yechimlarni saralash"
                        onChange={(event) =>
                            onOrderingChange(event.target.value)
                        }
                        className="
                            h-11 min-w-0 rounded-xl border
                            border-slate-200 bg-slate-50

                            px-3 text-xs font-medium

                            text-slate-700

                            dark:border-white/[0.08]
                            dark:bg-[#1c2433]
                            dark:text-slate-300

                            outline-none

                            focus:ring-2
                            focus:ring-violet-500/30

                            lg:min-w-[190px]
                        "
                    >
                        {ORDERING_OPTIONS.map((option) => (
                            <option
                                key={option.value || "default"}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={onClearFilters}
                            className={BUTTON_CLASS}
                        >
                            <X size={14} />
                            Tozalash
                        </button>
                    )}
                </div>

                {(assignmentSlug || studentId) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {assignmentSlug && (
                            <span
                                className="
                                    max-w-full break-all
                                    rounded-lg bg-violet-500/10

                                    px-2.5 py-1.5 text-xs

                                    text-violet-700
                                    dark:text-violet-300
                                "
                            >
                                Topshiriq: {assignmentSlug}
                            </span>
                        )}

                        {studentId && (
                            <span
                                className="
                                    rounded-lg bg-blue-500/10
                                    px-2.5 py-1.5 text-xs

                                    text-blue-700
                                    dark:text-blue-300
                                "
                            >
                                O‘quvchi: #{studentId}
                            </span>
                        )}
                    </div>
                )}
            </section>
        );
    }
);

// =========================================================
// LOADING SKELETON
// =========================================================

const SkeletonBlock = ({ className = "" }) => (
    <div
        aria-hidden="true"
        className={`
            rounded-md

            bg-slate-200/80
            dark:bg-white/[0.07]

            ${className}
        `}
    />
);

const MentorSubmissionSkeleton = memo(
    function MentorSubmissionSkeleton() {
        return (
            <div
                aria-hidden="true"
                className={`
                    flex flex-col gap-4 p-4

                    motion-safe:animate-pulse

                    ${PANEL_CLASS}
                `}
            >
                <div className="flex items-center gap-3">
                    <SkeletonBlock
                        className="h-11 w-11 shrink-0 !rounded-2xl"
                    />

                    <div className="min-w-0 flex-1 space-y-2">
                        <SkeletonBlock className="h-3.5 w-28 max-w-full" />
                        <SkeletonBlock className="h-3 w-20 max-w-full" />
                    </div>

                    <SkeletonBlock className="h-6 w-20 !rounded-full" />
                </div>

                <div
                    className="
                        flex items-center gap-3
                        rounded-xl border p-3

                        border-slate-200/80
                        dark:border-white/[0.06]
                    "
                >
                    <SkeletonBlock className="h-9 w-9 shrink-0 !rounded-lg" />

                    <div className="min-w-0 flex-1 space-y-2">
                        <SkeletonBlock className="h-2.5 w-16" />
                        <SkeletonBlock className="h-3.5 w-4/5" />
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <SkeletonBlock className="h-3 w-20" />
                    <SkeletonBlock className="h-3 w-36" />
                </div>

                <div
                    className="
                        flex justify-end border-t pt-3

                        border-slate-200/80
                        dark:border-white/[0.06]
                    "
                >
                    <SkeletonBlock className="h-[38px] w-28 !rounded-xl" />
                </div>
            </div>
        );
    }
);

// =========================================================
// PAGE STATE
// =========================================================

const SubmissionPageState = memo(
    function SubmissionPageState({
        icon: Icon,
        title,
        description,
        children,
        loading = false,
    }) {
        return (
            <div
                className={`
                    flex min-h-[260px]
                    flex-col items-center justify-center

                    px-5 py-10 text-center

                    ${PANEL_CLASS}
                `}
                role={loading ? "status" : undefined}
            >
                <div
                    className="
                        mb-4 flex h-16 w-16
                        items-center justify-center

                        rounded-2xl

                        bg-violet-500/10
                        text-violet-600

                        dark:text-violet-400
                    "
                >
                    <Icon
                        size={30}
                        strokeWidth={1.7}
                        className={
                            loading
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                    />
                </div>

                <h2
                    className="
                        text-base font-bold
                        text-slate-800
                        dark:text-slate-200
                    "
                >
                    {title}
                </h2>

                {description && (
                    <p
                        className="
                            mt-2 max-w-md
                            text-sm leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {description}
                    </p>
                )}

                {children && (
                    <div className="mt-5">
                        {children}
                    </div>
                )}
            </div>
        );
    }
);

// =========================================================
// PAGINATION
// =========================================================

const MentorSubmissionPagination = memo(
    function MentorSubmissionPagination({
        page,
        count,
        hasNext,
        hasPrevious,
        loading,
        onPageChange,
    }) {
        const totalPages = Math.max(
            1,
            Math.ceil(count / PAGE_SIZE)
        );

        if (!hasNext && !hasPrevious && totalPages <= 1) {
            return null;
        }

        return (
            <nav
                aria-label="Yechimlar sahifalari"
                className="
                    flex flex-wrap items-center
                    justify-between gap-3 pt-2
                "
            >
                <button
                    type="button"
                    className={BUTTON_CLASS}
                    disabled={
                        loading ||
                        !hasPrevious ||
                        page <= 1
                    }
                    onClick={() => onPageChange(page - 1)}
                >
                    <ChevronLeft size={16} />
                    Oldingi
                </button>

                <span
                    className="
                        text-xs font-medium
                        text-slate-500 dark:text-slate-400
                    "
                >
                    {page} / {totalPages} sahifa
                </span>

                <button
                    type="button"
                    className={BUTTON_CLASS}
                    disabled={loading || !hasNext}
                    onClick={() => onPageChange(page + 1)}
                >
                    Keyingi
                    <ChevronRight size={16} />
                </button>
            </nav>
        );
    }
);

// =========================================================
// AUTHENTICATED MENTOR WORKSPACE
// =========================================================

function MentorSubmissionsContent() {
    const dispatch = useDispatch();

    const [searchParams, setSearchParams] =
        useSearchParams();

    const queueState = useSelector(
        selectMentorQueueState
    );

    const mutationState = useSelector(
        selectMentorMutationState
    );

    const mutationBusy =
        mutationState.status ===
        MENTOR_REQUEST_STATUS.LOADING;

    const [queue, setQueue] = useState("pending");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [ordering, setOrdering] = useState("");
    const [page, setPage] = useState(1);
    const [refreshVersion, setRefreshVersion] =
        useState(0);

    const assignmentSlug = normalizeAssignmentSlug(
        searchParams.get("assignment")
    );

    const studentId = normalizeStudentId(
        searchParams.get("student")
    );

    const scopeKey = `${assignmentSlug}:${studentId}`;

    const [paginationScope, setPaginationScope] =
        useState(scopeKey);

    const currentPage = paginationScope === scopeKey
        ? page
        : 1;

    const isSearching =
        normalizeSearch(search) !== debouncedSearch;

    // =====================================================
    // DEBOUNCED SEARCH
    // =====================================================

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(normalizeSearch(search));
        }, SEARCH_DELAY);

        return () => clearTimeout(timer);
    }, [search]);

    // =====================================================
    // API REQUEST
    // =====================================================

    useEffect(() => {
        if (isSearching || mutationBusy) {
            return undefined;
        }

        const params = {
            queue,
            page: currentPage,
            page_size: PAGE_SIZE,
        };

        if (debouncedSearch) {
            params.search = debouncedSearch;
        }

        if (ordering) {
            params.ordering = ordering;
        }

        if (assignmentSlug) {
            params.assignment = assignmentSlug;
        }

        if (studentId) {
            params.student = studentId;
        }

        const request = dispatch(
            fetchMentorSubmissions(params)
        );

        return () => {
            request.abort();
        };
    }, [
        dispatch,
        queue,
        currentPage,
        debouncedSearch,
        ordering,
        assignmentSlug,
        studentId,
        refreshVersion,
        isSearching,
        mutationBusy,
    ]);

    // =====================================================
    // CURRENT REQUEST DATA
    // =====================================================

    const expectedParams = {
        queue,
        page: currentPage,
        page_size: PAGE_SIZE,
        ...(debouncedSearch
            ? { search: debouncedSearch }
            : {}),
        ...(ordering ? { ordering } : {}),
        ...(assignmentSlug
            ? { assignment: assignmentSlug }
            : {}),
        ...(studentId ? { student: studentId } : {}),
    };

    const matchesRequest = areParamsEqual(
        queueState.params,
        expectedParams
    );

    const loading =
        mutationBusy ||
        isSearching ||
        !matchesRequest ||
        queueState.status === MENTOR_REQUEST_STATUS.IDLE ||
        queueState.status === MENTOR_REQUEST_STATUS.LOADING;

    const error = matchesRequest &&
        !isSearching &&
        queueState.status === MENTOR_REQUEST_STATUS.FAILED
            ? queueState.error
            : null;

    const loaded =
        matchesRequest &&
        !loading &&
        queueState.status === MENTOR_REQUEST_STATUS.SUCCEEDED;

    const data = loaded ? queueState.data : null;

    const validResponse =
        data !== null &&
        Array.isArray(data.results) &&
        Number.isSafeInteger(data.count) &&
        data.count >= 0;

    const submissions = validResponse
        ? data.results
        : [];

    const count = validResponse ? data.count : 0;

    const hasNext =
        validResponse && Boolean(data.next);

    const hasPrevious =
        validResponse && Boolean(data.previous);

    const invalidResponse = loaded && !validResponse;

    // =====================================================
    // EVENT HANDLERS
    // =====================================================

    const resetPage = () => {
        setPage(1);
        setPaginationScope(scopeKey);
    };

    const handleQueueChange = (value) => {
        resetPage();
        setQueue(value);
    };

    const handleSearchChange = (value) => {
        resetPage();
        setSearch(value);
    };

    const handleOrderingChange = (value) => {
        resetPage();
        setOrdering(value);
    };

    const handleRefresh = () => {
        setRefreshVersion((previous) => previous + 1);
    };

    const handlePageChange = (value) => {
        if (!Number.isSafeInteger(value) || value < 1) {
            return;
        }

        setPaginationScope(scopeKey);
        setPage(value);
    };

    const handleClearFilters = () => {
        setSearch("");
        setDebouncedSearch("");
        setOrdering("");
        setPage(1);
        setPaginationScope(":");

        const nextParams = new URLSearchParams(
            searchParams
        );

        nextParams.delete("assignment");
        nextParams.delete("student");

        setSearchParams(nextParams, {
            replace: true,
        });
    };

    const handleShowAll = () => {
        handleClearFilters();
        setQueue("all");
    };

    const activeQueue = QUEUE_FILTERS.find(
        (item) => item.value === queue
    );

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main className={PAGE_CLASS}>
            <MentorSubmissionsHeader
                loading={loading}
                onRefresh={handleRefresh}
            />

            <MentorQueueFilters
                value={queue}
                onChange={handleQueueChange}
            />

            <MentorSubmissionToolbar
                search={search}
                ordering={ordering}
                assignmentSlug={assignmentSlug}
                studentId={studentId}
                onSearchChange={handleSearchChange}
                onOrderingChange={handleOrderingChange}
                onClearFilters={handleClearFilters}
            />

            {/* RESULTS HEADER */}

            <div
                className="
                    flex flex-wrap items-center
                    justify-between gap-2
                "
            >
                <div>
                    <h2
                        className="
                            flex items-center gap-2

                            text-sm font-bold
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        <FileCode2
                            size={17}
                            className="
                                text-violet-600
                                dark:text-violet-400
                            "
                        />

                        {activeQueue?.label || "Yechimlar"}
                    </h2>

                    <p
                        aria-live="polite"
                        className="
                            mt-1 text-xs

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {loading
                            ? "Yechimlar yuklanmoqda..."
                            : error || invalidResponse
                                ? "Ro‘yxat yuklanmadi"
                                : `${numberFormatter.format(count)} ta yechim`}
                    </p>
                </div>

                {loading && (
                    <Loader2
                        size={18}
                        className="
                            text-violet-500
                            motion-safe:animate-spin
                        "
                    />
                )}
            </div>

            {/* LOADING */}

            {loading && (
                <div
                    role="status"
                    aria-label="Yechimlar yuklanmoqda"
                    aria-busy="true"
                    className="
                        grid grid-cols-1 gap-4
                        xl:grid-cols-2
                    "
                >
                    {Array.from(
                        { length: 6 },
                        (_, index) => (
                            <MentorSubmissionSkeleton
                                key={`submission-skeleton-${index}`}
                            />
                        )
                    )}
                </div>
            )}

            {/* ERROR */}

            {!loading && (error || invalidResponse) && (
                <SubmissionPageState
                    icon={AlertCircle}
                    title="Yechimlarni yuklab bo‘lmadi"
                    description={
                        invalidResponse
                            ? "Server javobi kutilgan formatga mos emas."
                            : getErrorMessage(error)
                    }
                >
                    <div className="flex flex-wrap justify-center gap-2">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            className={BUTTON_CLASS}
                        >
                            <RefreshCw size={15} />
                            Qayta urinish
                        </button>

                        {currentPage > 1 && (
                            <button
                                type="button"
                                onClick={() => handlePageChange(1)}
                                className={BUTTON_CLASS}
                            >
                                Birinchi sahifaga qaytish
                            </button>
                        )}
                    </div>
                </SubmissionPageState>
            )}

            {/* EMPTY */}

            {!loading &&
                !error &&
                !invalidResponse &&
                validResponse &&
                submissions.length === 0 && (
                    <SubmissionPageState
                        icon={Inbox}
                        title="Hozircha yechimlar yo‘q"
                        description={
                            queue === "pending" &&
                            !debouncedSearch &&
                            !assignmentSlug &&
                            !studentId
                                ? "Tekshirish kutilayotgan yangi yechimlar mavjud emas."
                                : "Tanlangan filterlarga mos yechim topilmadi."
                        }
                    >
                        <button
                            type="button"
                            onClick={handleShowAll}
                            className={BUTTON_CLASS}
                        >
                            <Layers3 size={15} />
                            Barcha yechimlarni ko‘rish
                        </button>
                    </SubmissionPageState>
                )}

            {/* SUBMISSIONS */}

            {!loading &&
                !error &&
                !invalidResponse &&
                submissions.length > 0 && (
                    <section
                        aria-label="O‘quvchilar yuborgan yechimlar"
                        className="
                            grid grid-cols-1 gap-4
                            xl:grid-cols-2
                        "
                    >
                        {submissions.map((submission) => (
                            <MentorSubmissionCard
                                key={submission.id}
                                submission={submission}
                            />
                        ))}
                    </section>
                )}

            {/* PAGINATION */}

            {!loading &&
                !error &&
                !invalidResponse &&
                validResponse && (
                    <MentorSubmissionPagination
                        page={currentPage}
                        count={count}
                        hasNext={hasNext}
                        hasPrevious={hasPrevious}
                        loading={loading}
                        onPageChange={handlePageChange}
                    />
                )}
        </main>
    );
}

// =========================================================
// PROTECTED MENTOR PAGE
// =========================================================

export default function MentorSubmissionsPage() {
    const auth = useSelector((state) => state.auth);

    const mentorState = useSelector(
        selectAssignmentMentorState
    );

    const user = auth?.user;
    const userId = getMentorUserId(user);

    const sessionLoading =
        auth?.isLoading !== false;

    if (sessionLoading) {
        return (
            <main className={PAGE_CLASS}>
                <SubmissionPageState
                    icon={Loader2}
                    title="Sessiya tekshirilmoqda"
                    description="Mentor huquqlari tekshirilmoqda."
                    loading
                />
            </main>
        );
    }

    const canAccess =
        auth?.isLoggedIn === true &&
        hasMentorPermission(user) &&
        userId !== null;

    if (!canAccess) {
        return (
            <main className={PAGE_CLASS}>
                <SubmissionPageState
                    icon={ShieldAlert}
                    title="Kirish huquqi mavjud emas"
                    description="Bu sahifa faqat faol mentorlar uchun."
                >
                    <Link
                        to="/assignments"
                        className={BUTTON_CLASS}
                    >
                        <ArrowLeft size={15} />
                        Topshiriqlarga qaytish
                    </Link>
                </SubmissionPageState>
            </main>
        );
    }

    // Private Redux data must belong to the current account.

    if (mentorState.ownerId !== userId) {
        return (
            <main className={PAGE_CLASS}>
                <SubmissionPageState
                    icon={ShieldAlert}
                    title="Mentor sessiyasi sinxronlanmagan"
                    description="Sahifani yangilang va qayta urinib ko‘ring."
                >
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className={BUTTON_CLASS}
                    >
                        <RefreshCw size={15} />
                        Sahifani yangilash
                    </button>
                </SubmissionPageState>
            </main>
        );
    }

    return (
        <MentorSubmissionsContent key={userId} />
    );
}
