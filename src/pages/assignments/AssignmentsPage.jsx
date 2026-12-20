
// src/pages/assignments/AssignmentsPage.jsx

import React, {
    memo,
    useEffect,
    useMemo,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    AlertCircle,
    CalendarDays,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Code2,
    Coins,
    GraduationCap,
    LayoutDashboard,
    Plus,
    RefreshCw,
    Search,
    ShieldCheck,
    Terminal,
    X,
} from "lucide-react";


// =========================================================
// REDUX
// =========================================================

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


// =========================================================
// ASSIGNMENT CATALOG COMPONENTS
// =========================================================

import AssignmentCard
    from "../../components/assignments/catalog/AssignmentCard";

import AssignmentFilters, {
    INITIAL_ASSIGNMENT_FILTERS,
} from "../../components/assignments/catalog/AssignmentFilters";

import {
    AssignmentGridSkeleton,
} from "../../components/assignments/catalog/AssignmentCardSkeleton";


// =========================================================
// CONSTANTS
// =========================================================

import {
    ASSIGNMENT_ROUTES,
} from "../../utils/assignments/assignmentFormConstants";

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
// INITIAL QUERY
// =========================================================

const createInitialQuery = () => ({

    search: "",

    page: 1,

    filters: {
        ...INITIAL_ASSIGNMENT_FILTERS,
    },

});


// =========================================================
// BUILD API REQUEST PARAMETERS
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

        const value =
            filters[key];

        if (
            typeof value === "string" &&
            value.trim()
        ) {

            params[key] =
                value.trim();
        }
    });

    return params;
};


// =========================================================
// MATCH CURRENT QUERY
// =========================================================

const matchesRequestParams = (

    actual = {},

    expected = {}

) => {

    const safeActual =
        actual ?? {};

    const safeExpected =
        expected ?? {};

    const keys = new Set([

        ...Object.keys(safeActual),

        ...Object.keys(safeExpected),

    ]);

    return Array.from(keys).every(
        (key) =>

            String(
                safeActual[key] ?? ""
            ) ===

            String(
                safeExpected[key] ?? ""
            )
    );
};


// =========================================================
// ERROR MESSAGE
// =========================================================

const getErrorMessage = (error) => {

    if (
        typeof error === "string" &&
        error.trim()
    ) {
        return error;
    }

    if (
        typeof error?.message === "string" &&
        error.message.trim()
    ) {
        return error.message;
    }

    return "Topshiriqlarni yuklashda xatolik yuz berdi.";
};


// =========================================================
// CODE LAB HEADER
// =========================================================

const AssignmentsHeader = memo(
    function AssignmentsHeader() {

        return (
            <header
                className="
                    relative isolate overflow-hidden

                    rounded-2xl border
                    border-slate-200/90

                    bg-white/95

                    px-4 py-5

                    shadow-sm backdrop-blur-xl

                    dark:border-white/[0.08]
                    dark:bg-[#0d141e]/95

                    sm:px-6 sm:py-5
                "
            >

                {/* TOP ACCENT */}

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute inset-x-0 top-0 h-px

                        bg-gradient-to-r

                        from-transparent

                        via-cyan-400/70

                        to-indigo-500/40
                    "
                />


                {/* GRID BACKGROUND */}

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute inset-0

                        opacity-40 dark:opacity-20

                        [background-image:linear-gradient(to_right,rgba(100,116,139,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.09)_1px,transparent_1px)]

                        [background-size:24px_24px]
                    "
                />


                {/* BACKGROUND GLOW */}

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute -right-16 -top-24

                        h-64 w-64 rounded-full

                        bg-cyan-400/10 blur-3xl

                        dark:bg-cyan-500/[0.07]
                    "
                />


                {/* HERO CONTENT */}

                <div
                    className="
                        relative flex

                        items-center justify-between gap-5
                    "
                >

                    <div className="min-w-0 flex-1">

                        <div
                            className="
                                flex items-center gap-1.5

                                font-mono text-[10px]

                                font-semibold uppercase

                                tracking-[0.14em]

                                text-cyan-700

                                dark:text-cyan-400
                            "
                        >

                            <Terminal
                                size={13}
                                aria-hidden="true"
                            />

                            FSOCIETY://CODE_LAB

                            <span
                                aria-hidden="true"

                                className="
                                    h-2.5 w-1

                                    bg-cyan-500

                                    dark:bg-cyan-400

                                    motion-safe:animate-pulse
                                "
                            />

                        </div>

                        <h1
                            className="
                                mt-2

                                text-2xl font-bold

                                tracking-tight

                                text-slate-900

                                dark:text-white

                                sm:text-3xl lg:text-4xl
                            "
                        >
                            Assignments

                            <span
                                aria-hidden="true"

                                className="
                                    ml-1 text-cyan-600

                                    dark:text-cyan-400
                                "
                            >
                                .
                            </span>

                        </h1>

                        <p
                            className="
                                mt-1.5 max-w-xl

                                text-xs leading-relaxed

                                text-slate-600

                                dark:text-slate-400

                                sm:text-sm
                            "
                        >
                            Bilimingni kodga aylantir.
                            Yechim yoz, baho ol va rivojlan.
                        </p>


                        {/* FEATURES */}

                        <div
                            className="
                                mt-3 flex flex-wrap

                                items-center gap-x-4 gap-y-1.5
                            "
                        >

                            <span
                                className="
                                    inline-flex items-center gap-1

                                    text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >

                                <Code2
                                    size={13}

                                    aria-hidden="true"

                                    className="
                                        text-cyan-600

                                        dark:text-cyan-400
                                    "
                                />

                                Amaliyot

                            </span>

                            <span
                                className="
                                    inline-flex items-center gap-1

                                    text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >

                                <GraduationCap
                                    size={14}

                                    aria-hidden="true"

                                    className="
                                        text-indigo-600

                                        dark:text-indigo-400
                                    "
                                />

                                Mentor baholashi

                            </span>

                            <span
                                className="
                                    inline-flex items-center gap-1

                                    text-[11px]

                                    text-slate-500
                                    dark:text-slate-400
                                "
                            >

                                <Coins
                                    size={13}

                                    aria-hidden="true"

                                    className="
                                        text-amber-600

                                        dark:text-amber-400
                                    "
                                />

                                FCoin

                            </span>

                        </div>

                    </div>


                    {/* MINI TERMINAL */}

                    <div
                        aria-hidden="true"

                        className="
                            hidden w-[220px] shrink-0

                            overflow-hidden rounded-xl border

                            border-slate-200/90

                            bg-slate-50/90

                            dark:border-white/[0.07]
                            dark:bg-[#080d15]/90

                            md:block
                        "
                    >

                        <div
                            className="
                                flex items-center
                                justify-between gap-2

                                border-b border-slate-200/70

                                px-3 py-2

                                dark:border-white/[0.06]
                            "
                        >

                            <div className="flex items-center gap-1">

                                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />

                                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />

                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                            </div>

                            <span
                                className="
                                    font-mono text-[9px]

                                    text-slate-400

                                    dark:text-slate-500
                                "
                            >
                                developer.py
                            </span>

                            <ArrowUpRight
                                size={12}

                                className="text-slate-400"
                            />

                        </div>

                        <div
                            className="
                                space-y-1 px-3 py-3

                                font-mono text-[11px]

                                leading-relaxed
                            "
                        >

                            <div className="text-slate-400">
                                # Developer mindset
                            </div>

                            <div>

                                <span
                                    className="
                                        text-indigo-600

                                        dark:text-indigo-400
                                    "
                                >
                                    while
                                </span>

                                <span
                                    className="
                                        text-cyan-700

                                        dark:text-cyan-300
                                    "
                                >
                                    {" True:"}
                                </span>

                            </div>

                            <div
                                className="
                                    pl-4 text-emerald-700

                                    dark:text-emerald-400
                                "
                            >
                                learn()
                            </div>

                            <div
                                className="
                                    pl-4 text-emerald-700

                                    dark:text-emerald-400
                                "
                            >
                                build()
                            </div>

                            <div
                                className="
                                    pl-4 text-emerald-700

                                    dark:text-emerald-400
                                "
                            >
                                improve()
                            </div>

                        </div>

                    </div>

                </div>

            </header>
        );
    }
);


// =========================================================
// MENTOR CONTROL CENTER ENTRY
// =========================================================
//
// Rendered only for authorized mentor accounts.
//
// =========================================================

const MentorControlCenterEntry = memo(
    function MentorControlCenterEntry() {

        return (
            <section
                aria-label="Mentor boshqaruv markazi"

                className="
                    relative isolate min-w-0

                    overflow-hidden rounded-2xl border

                    border-cyan-200/80

                    bg-gradient-to-r

                    from-cyan-50/90

                    via-white/95

                    to-indigo-50/70

                    p-3 shadow-sm

                    sm:p-4

                    dark:border-cyan-400/15

                    dark:from-[#122631]
                    dark:via-[#101b27]
                    dark:to-[#171b2d]
                "
            >

                {/* BACKGROUND DECORATIONS */}

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute -right-12 -top-24

                        -z-10 h-56 w-56

                        rounded-full

                        bg-cyan-400/10 blur-3xl
                    "
                />

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute inset-x-0 top-0 h-px

                        bg-gradient-to-r

                        from-transparent

                        via-cyan-400/70

                        to-transparent
                    "
                />


                <div
                    className="
                        flex flex-col gap-4

                        lg:flex-row

                        lg:items-center

                        lg:justify-between
                    "
                >

                    {/* MENTOR INFORMATION */}

                    <div
                        className="
                            flex min-w-0

                            items-center gap-3
                        "
                    >

                        <div
                            className="
                                relative

                                flex h-12 w-12 shrink-0

                                items-center justify-center

                                rounded-xl border

                                border-cyan-200

                                bg-cyan-100/80

                                text-cyan-700

                                dark:border-cyan-400/15

                                dark:bg-cyan-400/10

                                dark:text-cyan-300
                            "
                        >

                            <GraduationCap
                                size={25}

                                strokeWidth={1.8}

                                aria-hidden="true"
                            />

                            <span
                                aria-hidden="true"

                                className="
                                    absolute -bottom-1 -right-1

                                    flex h-[18px] w-[18px]

                                    items-center justify-center

                                    rounded-full border-2

                                    border-white

                                    bg-emerald-500

                                    text-white

                                    dark:border-[#122631]
                                "
                            >

                                <ShieldCheck
                                    size={10}
                                    strokeWidth={2.5}
                                />

                            </span>

                        </div>

                        <div className="min-w-0 flex-1">

                            <p
                                className="
                                    flex items-center gap-1.5

                                    font-mono text-[9px]

                                    font-bold tracking-widest

                                    text-cyan-700

                                    dark:text-cyan-400
                                "
                            >

                                <span
                                    className="
                                        h-1.5 w-1.5

                                        rounded-full

                                        bg-emerald-500

                                        motion-safe:animate-pulse
                                    "
                                />

                                MENTOR ACCESS

                            </p>

                            <h2
                                className="
                                    mt-1

                                    text-sm font-bold

                                    text-slate-900

                                    sm:text-base

                                    dark:text-white
                                "
                            >
                                Mentor Control Center
                            </h2>

                            <p
                                className="
                                    mt-1

                                    text-[11px] leading-relaxed

                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                Topshiriqlar yarating,
                                ularni boshqaring va
                                o‘quvchilaringizni rivojlantiring.
                            </p>

                        </div>

                    </div>


                    {/* MENTOR ACTIONS */}

                    <div
                        className="
                            grid grid-cols-1 gap-2

                            sm:grid-cols-3

                            lg:flex lg:flex-wrap lg:justify-end
                        "
                    >

                        <Link
                            to={ASSIGNMENT_ROUTES.mentor}

                            className="
                                group

                                inline-flex min-h-[42px]

                                items-center justify-center gap-2

                                rounded-xl border

                                border-cyan-200

                                bg-white/80

                                px-3.5 py-2.5

                                text-xs font-semibold

                                text-cyan-800

                                transition-colors

                                hover:border-cyan-400

                                hover:bg-cyan-50

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500

                                dark:border-cyan-400/15

                                dark:bg-cyan-400/[0.05]

                                dark:text-cyan-300

                                dark:hover:bg-cyan-400/10

                                motion-reduce:transition-none
                            "
                        >

                            <LayoutDashboard
                                size={16}

                                aria-hidden="true"
                            />

                            Boshqaruv markazi

                            <ArrowUpRight
                                size={13}

                                aria-hidden="true"

                                className="
                                    transition-transform

                                    group-hover:-translate-y-0.5

                                    group-hover:translate-x-0.5

                                    motion-reduce:transform-none
                                "
                            />

                        </Link>



                        <Link
                            to={`${ASSIGNMENT_ROUTES.mentor}/daily-tasks`}
                            className="
                                inline-flex min-h-[42px]
                                items-center justify-center gap-2

                                rounded-xl border
                                border-indigo-200
                                bg-indigo-50

                                px-3.5 py-2.5

                                text-xs font-semibold
                                text-indigo-800

                                hover:bg-indigo-100

                                focus-visible:ring-2
                                focus-visible:ring-indigo-500

                                dark:border-indigo-400/30
                                dark:bg-indigo-500/10
                                dark:text-indigo-200
                                dark:hover:bg-indigo-500/20
                            "
                        >

                            <CalendarDays
                                size={16}
                                aria-hidden="true"
                            />

                            Kunlik rejalar

                        </Link>

                        <Link
                            to={ASSIGNMENT_ROUTES.create}

                            className="
                                inline-flex min-h-[42px]

                                items-center justify-center gap-2

                                rounded-xl

                                bg-gradient-to-r

                                from-cyan-600 to-indigo-600

                                px-3.5 py-2.5

                                text-xs font-semibold

                                text-white shadow-sm

                                transition-all

                                hover:brightness-110

                                focus-visible:outline-none

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500

                                motion-reduce:transition-none
                            "
                        >

                            <Plus
                                size={17}

                                strokeWidth={2.4}

                                aria-hidden="true"
                            />

                            Yangi topshiriq

                        </Link>

                    </div>

                </div>

            </section>
        );
    }
);


// =========================================================
// COMPACT SEARCH BAR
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
                    flex min-w-0

                    items-center gap-2
                "
            >

                {/* SEARCH INPUT */}

                <div className="relative min-w-0 flex-1">

                    <Search
                        size={17}

                        aria-hidden="true"

                        className="
                            pointer-events-none

                            absolute left-3 top-1/2

                            -translate-y-1/2

                            text-slate-400
                        "
                    />

                    <input
                        type="search"

                        value={value}

                        onChange={(event) =>
                            onChange(
                                event.target.value
                            )
                        }

                        placeholder="Topshiriq qidirish..."

                        aria-label="Topshiriq qidirish"

                        maxLength={200}

                        className="
                            h-10 w-full min-w-0

                            rounded-lg border

                            border-slate-200

                            bg-slate-50/80

                            pl-9 pr-9

                            text-xs text-slate-900

                            outline-none

                            placeholder:text-slate-400

                            focus:border-cyan-500

                            focus:ring-2

                            focus:ring-cyan-500/10

                            dark:border-white/[0.08]

                            dark:bg-[#0a111b]

                            dark:text-slate-100

                            dark:focus:border-cyan-400/60

                            [&::-webkit-search-cancel-button]:hidden

                            sm:text-sm
                        "
                    />

                    {
                        value && (
                            <button
                                type="button"

                                onClick={onClear}

                                aria-label="Qidiruvni tozalash"

                                className="
                                    absolute right-2 top-1/2

                                    flex h-6 w-6

                                    -translate-y-1/2

                                    items-center justify-center

                                    rounded-md

                                    text-slate-400

                                    hover:bg-slate-200

                                    hover:text-slate-700

                                    dark:hover:bg-white/[0.08]

                                    dark:hover:text-slate-200

                                    focus-visible:ring-2

                                    focus-visible:ring-cyan-500
                                "
                            >
                                <X size={14} />
                            </button>
                        )
                    }

                </div>


                {/* SEARCH BUTTON */}

                <button
                    type="submit"

                    aria-label="Qidirish"

                    className="
                        inline-flex h-10 shrink-0

                        items-center justify-center gap-1.5

                        rounded-lg

                        bg-gradient-to-r

                        from-cyan-600 to-indigo-600

                        px-3

                        text-xs font-semibold text-white

                        shadow-sm

                        transition-all duration-200

                        hover:brightness-110

                        focus-visible:ring-2

                        focus-visible:ring-cyan-500

                        motion-reduce:transition-none

                        sm:px-4
                    "
                >

                    <Search
                        size={15}
                        aria-hidden="true"
                    />

                    <span className="hidden sm:inline">
                        Qidirish
                    </span>

                </button>


                {/* REFRESH BUTTON */}

                <button
                    type="button"

                    onClick={onRefresh}

                    disabled={isLoading}

                    title="Ro‘yxatni yangilash"

                    aria-label="Ro‘yxatni yangilash"

                    className="
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-lg border

                        border-slate-200

                        text-slate-500

                        hover:bg-slate-100

                        hover:text-cyan-600

                        disabled:cursor-not-allowed

                        disabled:opacity-50

                        dark:border-white/[0.08]

                        dark:bg-white/[0.035]

                        dark:text-slate-400

                        dark:hover:text-cyan-300

                        focus-visible:ring-2

                        focus-visible:ring-cyan-500
                    "
                >

                    <RefreshCw
                        size={16}

                        aria-hidden="true"

                        className={
                            isLoading
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                    />

                </button>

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
                    relative overflow-hidden

                    flex min-h-[220px]

                    flex-col items-center justify-center

                    rounded-2xl border border-dashed

                    border-slate-300

                    bg-white/85

                    px-4 py-7

                    text-center backdrop-blur-xl

                    dark:border-white/[0.09]

                    dark:bg-[#101720]/90
                "
            >

                <div
                    aria-hidden="true"

                    className="
                        pointer-events-none

                        absolute -top-20

                        h-40 w-40 rounded-full

                        bg-cyan-500/10 blur-3xl
                    "
                />

                <div
                    className="
                        relative mb-3

                        flex h-12 w-12

                        items-center justify-center

                        rounded-xl border

                        border-cyan-200

                        bg-cyan-50

                        text-cyan-600

                        dark:border-cyan-500/15

                        dark:bg-cyan-500/10

                        dark:text-cyan-400
                    "
                >

                    <Icon
                        size={24}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                </div>

                <span
                    className="
                        mb-1.5

                        font-mono text-[9px]

                        uppercase tracking-[0.16em]

                        text-slate-400

                        dark:text-slate-500
                    "
                >
                    {
                        hasFilters

                            ? "QUERY://NO_RESULTS"

                            : "CODE_LAB://EMPTY"
                    }
                </span>

                <h2
                    className="
                        text-base font-semibold

                        text-slate-900

                        dark:text-slate-100
                    "
                >
                    {
                        hasFilters

                            ? "Topshiriq topilmadi"

                            : "Hozircha topshiriqlar yo‘q"
                    }
                </h2>

                <p
                    className="
                        mt-1.5 max-w-sm

                        text-xs leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    {
                        hasFilters

                            ? "Qidiruv yoki filtrlarni o‘zgartirib ko‘ring."

                            : "Yangi topshiriqlar e’lon qilinganda shu yerda paydo bo‘ladi."
                    }
                </p>

                {
                    hasFilters && (
                        <button
                            type="button"

                            onClick={onReset}

                            className="
                                mt-3 inline-flex

                                items-center gap-1.5

                                rounded-lg border

                                border-cyan-200

                                bg-cyan-50

                                px-3 py-2

                                text-xs font-semibold

                                text-cyan-700

                                hover:bg-cyan-100

                                dark:border-cyan-500/15

                                dark:bg-cyan-500/10

                                dark:text-cyan-300

                                focus-visible:ring-2

                                focus-visible:ring-cyan-500
                            "
                        >

                            <RefreshCw
                                size={13}

                                aria-hidden="true"
                            />

                            Filtrlarni tozalash

                        </button>
                    )
                }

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
                    flex min-h-[200px]

                    flex-col items-center justify-center

                    rounded-2xl border

                    border-red-200

                    bg-red-50/90

                    px-4 py-6 text-center

                    dark:border-red-500/15

                    dark:bg-[#181219]
                "
            >

                <div
                    className="
                        mb-3 flex h-11 w-11

                        items-center justify-center

                        rounded-xl

                        bg-red-100 text-red-600

                        dark:bg-red-500/10

                        dark:text-red-400
                    "
                >

                    <AlertCircle
                        size={23}

                        aria-hidden="true"
                    />

                </div>

                <span
                    className="
                        font-mono text-[10px]

                        uppercase tracking-widest

                        text-red-500

                        dark:text-red-400
                    "
                >
                    REQUEST_FAILED
                </span>

                <h2
                    className="
                        mt-1 text-base font-semibold

                        text-slate-900

                        dark:text-slate-100
                    "
                >
                    Topshiriqlar yuklanmadi
                </h2>

                <p
                    className="
                        mt-1.5 max-w-md break-words

                        text-xs leading-relaxed

                        text-slate-600

                        dark:text-slate-400
                    "
                >
                    {getErrorMessage(error)}
                </p>

                <div
                    className="
                        mt-3 flex flex-wrap

                        justify-center gap-2
                    "
                >

                    <button
                        type="button"

                        onClick={onRetry}

                        className="
                            inline-flex items-center gap-1.5

                            rounded-lg bg-cyan-600

                            px-3 py-2

                            text-xs font-semibold text-white

                            hover:bg-cyan-700

                            focus-visible:ring-2

                            focus-visible:ring-cyan-500
                        "
                    >

                        <RefreshCw
                            size={13}

                            aria-hidden="true"
                        />

                        Qayta urinish

                    </button>

                    {
                        canReset && (
                            <button
                                type="button"

                                onClick={onReset}

                                className="
                                    rounded-lg border

                                    border-slate-200

                                    bg-white/80

                                    px-3 py-2

                                    text-xs font-medium

                                    text-slate-700

                                    hover:bg-slate-100

                                    dark:border-white/[0.08]

                                    dark:bg-white/[0.05]

                                    dark:text-slate-200

                                    focus-visible:ring-2

                                    focus-visible:ring-cyan-500
                                "
                            >
                                Filtrlarni tozalash
                            </button>
                        )
                    }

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

        if (
            !hasPrevious &&
            !hasNext
        ) {
            return null;
        }

        const totalPages = Math.max(

            1,

            Math.ceil(
                count / PAGE_SIZE
            )

        );

        const buttonClass = `
            inline-flex h-9

            items-center justify-center gap-1.5

            rounded-lg border

            border-slate-200

            bg-white/90

            px-2.5

            text-xs font-medium

            text-slate-700

            transition-colors

            hover:border-cyan-300

            hover:text-cyan-700

            disabled:cursor-not-allowed

            disabled:opacity-40

            dark:border-white/[0.08]

            dark:bg-[#101720]/95

            dark:text-slate-300

            dark:hover:text-cyan-400

            focus-visible:ring-2

            focus-visible:ring-cyan-500

            motion-reduce:transition-none
        `;

        return (
            <nav
                aria-label="Topshiriqlar sahifalari"

                className="
                    mt-4 flex flex-wrap

                    items-center justify-center gap-2
                "
            >

                <button
                    type="button"

                    disabled={!hasPrevious}

                    onClick={onPrevious}

                    className={buttonClass}
                >

                    <ChevronLeft
                        size={15}

                        aria-hidden="true"
                    />

                    Oldingi

                </button>

                <span
                    aria-live="polite"

                    className="
                        min-w-[65px]

                        text-center font-mono

                        text-xs font-medium

                        text-slate-600

                        dark:text-slate-300
                    "
                >

                    {page}

                    <span className="mx-1 text-slate-400">
                        /
                    </span>

                    {totalPages}

                </span>

                <button
                    type="button"

                    disabled={!hasNext}

                    onClick={onNext}

                    className={buttonClass}
                >

                    Keyingi

                    <ChevronRight
                        size={15}

                        aria-hidden="true"
                    />

                </button>

            </nav>
        );
    }
);


// =========================================================
// AUTHENTICATED PAGE CONTENT
// =========================================================

function AssignmentsPageContent({

    userId,

    isMentor,

}) {

    const dispatch =
        useDispatch();


    // =====================================================
    // REDUX — ASSIGNMENTS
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
    // REDUX — LANGUAGES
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


    // =====================================================
    // REDUX — TOPICS
    // =====================================================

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
    // LOCAL STATE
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
        Object.values(filters)
            .filter(Boolean)
            .length;

    const hasFilters =

        Boolean(search) ||

        activeFilterCount > 0;


    // =====================================================
    // FETCH FILTER CATALOGS
    // =====================================================

    useEffect(() => {

        const languagesRequest =
            dispatch(
                fetchAssignmentLanguages()
            );

        const topicsRequest =
            dispatch(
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

        const request =
            dispatch(
                fetchAssignments(
                    requestParams
                )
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

        const normalized =
            searchInput.trim();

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

        setQuery((current) => {

            if (
                current.search === "" &&
                current.page === 1
            ) {
                return current;
            }

            return {

                ...current,

                search: "",

                page: 1,

            };
        });
    };


    // =====================================================
    // CHANGE FILTERS
    // =====================================================

    const handleFiltersChange = (
        nextFilters
    ) => {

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
    // RESET FILTERS
    // =====================================================

    const handleResetFilters = () => {

        handleFiltersChange({

            ...INITIAL_ASSIGNMENT_FILTERS,

        });
    };


    // =====================================================
    // RESET ALL
    // =====================================================

    const handleResetAll = () => {

        setSearchInput("");

        setQuery(
            createInitialQuery()
        );
    };


    // =====================================================
    // REFRESH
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
    // PAGINATION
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

        if (
            !isLoaded ||
            !next
        ) {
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

                max-w-[1440px]

                space-y-3

                px-3 pb-6 pt-3

                sm:px-5 sm:pt-4

                lg:px-6
            "
        >

            {/* =============================================
                CODE LAB HEADER
            ============================================= */}

            <AssignmentsHeader />


            {/* =============================================
                MENTOR CONTROL CENTER
            ============================================= */}

            {
                isMentor && (
                    <MentorControlCenterEntry />
                )
            }


            {/* =============================================
                SEARCH & FILTER TOOLBAR
            ============================================= */}

            <AssignmentFilters

                filters={filters}

                languages={languages}

                topics={topics}

                languagesLoading={
                    languagesLoading
                }

                topicsLoading={
                    topicsLoading
                }

                languagesError={
                    languagesError
                }

                topicsError={
                    topicsError
                }

                isMentor={isMentor}

                onChange={
                    handleFiltersChange
                }

                onReset={
                    handleResetFilters
                }

                onRetryCatalog={
                    handleRetryFilterCatalog
                }
            >

                <AssignmentSearchBar

                    value={searchInput}

                    onChange={
                        setSearchInput
                    }

                    onSearch={
                        handleSearch
                    }

                    onClear={
                        handleClearSearch
                    }

                    onRefresh={
                        handleRefresh
                    }

                    isLoading={
                        isLoading
                    }
                />

            </AssignmentFilters>


            {/* =============================================
                CATALOG HEADER
            ============================================= */}

            <div
                className="
                    flex flex-wrap

                    items-center justify-between

                    gap-2 px-0.5 py-1
                "
            >

                <div
                    className="
                        flex min-w-0

                        items-center gap-2
                    "
                >

                    <ClipboardList
                        size={17}

                        strokeWidth={2}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-cyan-700

                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm font-bold

                            text-slate-900

                            dark:text-slate-100

                            sm:text-base
                        "
                    >
                        Topshiriqlar
                    </h2>

                    {
                        isLoaded && (
                            <span
                                className="
                                    rounded-md border

                                    border-slate-200

                                    bg-white/90

                                    px-1.5 py-0.5

                                    font-mono text-[10px]

                                    text-slate-600

                                    dark:border-white/[0.07]

                                    dark:bg-[#101720]

                                    dark:text-slate-300
                                "
                            >
                                {numberFormatter.format(count)}
                            </span>
                        )
                    }

                </div>

                <div
                    aria-live="polite"

                    className="
                        flex items-center gap-1.5

                        font-mono text-[10px]

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    {
                        isLoading && (
                            <>

                                <RefreshCw
                                    size={11}

                                    aria-hidden="true"

                                    className="
                                        text-cyan-600

                                        dark:text-cyan-400

                                        motion-safe:animate-spin
                                    "
                                />

                                Yuklanmoqda

                            </>
                        )
                    }

                    {
                        isLoaded && (
                            <span>
                                Sahifa {page}
                            </span>
                        )
                    }

                    {
                        isError && (
                            <span className="text-red-500">
                                Xatolik
                            </span>
                        )
                    }

                </div>

            </div>


            {/* =============================================
                ACTIVE SEARCH
            ============================================= */}

            {
                search && (
                    <div className="flex flex-wrap">

                        <span
                            className="
                                inline-flex max-w-full

                                items-center gap-1.5

                                rounded-lg border

                                border-cyan-200

                                bg-cyan-50/90

                                px-2 py-1

                                text-[11px]

                                text-cyan-700

                                dark:border-cyan-500/15

                                dark:bg-[#10212b]

                                dark:text-cyan-300
                            "
                        >

                            <Search
                                size={12}

                                className="shrink-0"

                                aria-hidden="true"
                            />

                            <span className="break-all">
                                {search}
                            </span>

                            <button
                                type="button"

                                onClick={handleClearSearch}

                                aria-label="Qidiruv filtrini olib tashlash"

                                className="
                                    shrink-0 rounded p-0.5

                                    hover:bg-cyan-200/60

                                    dark:hover:bg-cyan-500/20

                                    focus-visible:ring-2

                                    focus-visible:ring-cyan-500
                                "
                            >
                                <X size={12} />
                            </button>

                        </span>

                    </div>
                )
            }


            {/* =============================================
                CATALOG CONTENT
            ============================================= */}

            <section
                aria-label="Topshiriqlar ro‘yxati"

                aria-busy={isLoading}
            >

                {/* LOADING */}

                {
                    isLoading && (
                        <AssignmentGridSkeleton
                            count={PAGE_SIZE}
                        />
                    )
                }


                {/* ERROR */}

                {
                    isError && (
                        <AssignmentsErrorState

                            error={
                                listState.error
                            }

                            onRetry={
                                handleRefresh
                            }

                            onReset={
                                handleResetAll
                            }

                            canReset={

                                hasFilters ||

                                page !== 1

                            }
                        />
                    )
                }


                {/* EMPTY */}

                {
                    isLoaded &&

                    assignments.length === 0 && (
                        <AssignmentsEmptyState

                            hasFilters={
                                hasFilters
                            }

                            onReset={
                                handleResetAll
                            }
                        />
                    )
                }


                {/* ASSIGNMENT GRID */}

                {
                    isLoaded &&

                    assignments.length > 0 && (
                        <div
                            className="
                                grid grid-cols-1 gap-4

                                md:grid-cols-2

                                xl:grid-cols-3

                                sm:gap-5
                            "
                        >

                            {
                                assignments.map(
                                    (assignment) => (
                                        <AssignmentCard

                                            key={

                                                assignment.id ??

                                                assignment.slug

                                            }

                                            assignment={
                                                assignment
                                            }
                                        />
                                    )
                                )
                            }

                        </div>
                    )
                }


                {/* PAGINATION */}

                {
                    isLoaded && (
                        <AssignmentPagination

                            page={page}

                            count={count}

                            hasPrevious={
                                Boolean(previous)
                            }

                            hasNext={
                                Boolean(next)
                            }

                            onPrevious={
                                handlePrevious
                            }

                            onNext={
                                handleNext
                            }
                        />
                    )
                }

            </section>

        </main>
    );
}


// =========================================================
// AUTHENTICATED PAGE WRAPPER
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

    const isMentor =

        sessionReady &&

        user?.is_superuser === true &&

        user?.is_active !== false;


    // =====================================================
    // AUTH LOADING
    // =====================================================

    if (!sessionReady) {

        return (
            <div
                className="
                    mx-auto w-full

                    max-w-[1440px]

                    space-y-3

                    px-3 py-4

                    sm:px-5 lg:px-6
                "
            >

                <AssignmentsHeader />

                <AssignmentGridSkeleton
                    count={PAGE_SIZE}
                />

            </div>
        );
    }


    // =====================================================
    // AUTHENTICATED CONTENT
    // =====================================================

    return (
        <AssignmentsPageContent

            key={String(userId)}

            userId={String(userId)}

            isMentor={isMentor}
        />
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default AssignmentsPage;
