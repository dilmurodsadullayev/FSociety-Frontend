// src/components/users/UsersToolbar.jsx

import React, { memo } from "react";

import {
    Search,
    X,
    Star,
    Clock3,
    Coins,
    ClipboardCheck,
    LayoutGrid,
    SlidersHorizontal,
    Loader2,
} from "lucide-react";

import {
    USER_FILTER_OPTIONS,
    DEFAULT_USER_FILTER,
    USERS_PER_PAGE,
    normalizeUserFilter,
} from "./usersHelpers";


// =========================================================
// FSOCIETY — USERS TOOLBAR
// =========================================================
//
// Features:
//
// - Debounced user search
// - Rating leaderboard
// - FCoin leaderboard
// - Completed assignments leaderboard
// - Newest users
// - Filter-specific visual accents
// - Legacy filter compatibility
// - Responsive layout
// - Light and dark mode
// - Accessible filter buttons
// - Results summary
// - Pagination information
//
// =========================================================


// =========================================================
// FILTER CONFIGURATION
// =========================================================

const FILTER_ICONS = {

    Reyting: Star,

    Faol: Coins,

    Topshiriqlar: ClipboardCheck,

    Yangi: Clock3,

};


const FILTER_TITLES = {

    Reyting: "Eng yuqori reyting bo‘yicha",

    Faol: "Eng ko‘p FCoin bo‘yicha",

    Topshiriqlar: "Eng ko‘p tasdiqlangan topshiriqlar bo‘yicha",

    Yangi: "Eng yangi foydalanuvchilar bo‘yicha",

};


// =========================================================
// FILTER ACCENT STYLES
// =========================================================
//
// Each leaderboard has a dedicated accent.
//
// Rating:      Indigo
// FCoin:       Amber
// Assignments: Emerald
// Newest:      Sky
//
// All classes are static for Tailwind detection.
//
// =========================================================

const FILTER_STYLES = {

    // =====================================================
    // RATING
    // =====================================================

    Reyting: {

        active: `
            border-indigo-500
            bg-indigo-600
            text-white

            shadow-sm
            shadow-indigo-600/20

            dark:border-indigo-400/40
            dark:bg-indigo-500/25
            dark:text-indigo-200
        `,

        inactiveIcon: `
            text-indigo-500
            dark:text-indigo-400
        `,

    },

    // =====================================================
    // FCOIN
    // =====================================================

    Faol: {

        active: `
            border-amber-300
            bg-amber-100
            text-amber-800

            shadow-sm
            shadow-amber-500/10

            dark:border-amber-400/35
            dark:bg-amber-400/[0.12]
            dark:text-amber-300
        `,

        inactiveIcon: `
            text-amber-500
            dark:text-amber-400
        `,

    },

    // =====================================================
    // ASSIGNMENTS
    // =====================================================

    Topshiriqlar: {

        active: `
            border-emerald-300
            bg-emerald-100
            text-emerald-800

            shadow-sm
            shadow-emerald-500/10

            dark:border-emerald-400/35
            dark:bg-emerald-400/[0.12]
            dark:text-emerald-300
        `,

        inactiveIcon: `
            text-emerald-600
            dark:text-emerald-400
        `,

    },

    // =====================================================
    // NEWEST USERS
    // =====================================================

    Yangi: {

        active: `
            border-sky-300
            bg-sky-100
            text-sky-800

            shadow-sm
            shadow-sky-500/10

            dark:border-sky-400/35
            dark:bg-sky-400/[0.12]
            dark:text-sky-300
        `,

        inactiveIcon: `
            text-sky-500
            dark:text-sky-400
        `,

    },

};


// =========================================================
// DEFAULT FILTER STYLE
// =========================================================

const DEFAULT_FILTER_STYLE = FILTER_STYLES.Reyting;


// =========================================================
// SEARCH INPUT
// =========================================================

const SearchInput = memo(({
    value = "",
    onChange,
}) => (

    <div className="relative min-w-0 flex-1">

        <label
            htmlFor="users-search"
            className="sr-only"
        >
            Foydalanuvchi qidirish
        </label>


        {/* SEARCH ICON */}

        <Search
            size={17}
            strokeWidth={1.9}
            aria-hidden="true"

            className="
                pointer-events-none
                absolute left-3 top-1/2
                -translate-y-1/2

                text-slate-400
                dark:text-slate-500
            "
        />


        {/* SEARCH FIELD */}

        <input
            id="users-search"

            type="search"

            autoComplete="off"

            value={value}

            onChange={(event) =>
                onChange?.(event.target.value)
            }

            placeholder="Username, ism yoki ko‘nikma..."

            className="
                h-11 w-full min-w-0

                rounded-xl
                border border-slate-200
                bg-slate-50/90

                pl-10 pr-10

                text-sm font-medium
                text-slate-900

                outline-none

                transition-colors duration-200

                placeholder:text-slate-400

                focus:border-indigo-400
                focus:ring-2
                focus:ring-indigo-500/15

                dark:border-white/[0.09]
                dark:bg-[#090f1b]
                dark:text-white
                dark:placeholder:text-slate-500

                [&::-webkit-search-cancel-button]:appearance-none

                motion-reduce:transition-none
            "
        />


        {/* CLEAR SEARCH */}

        {value && (

            <button
                type="button"

                aria-label="Qidiruvni tozalash"

                title="Qidiruvni tozalash"

                onClick={() => onChange?.("")}

                className="
                    absolute right-1.5 top-1/2

                    flex h-8 w-8
                    -translate-y-1/2
                    items-center justify-center

                    rounded-lg

                    text-slate-500

                    transition-colors

                    hover:bg-slate-200
                    hover:text-slate-900

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-indigo-500

                    dark:text-slate-400
                    dark:hover:bg-white/[0.08]
                    dark:hover:text-white

                    motion-reduce:transition-none
                "
            >

                <X
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                />

            </button>

        )}

    </div>

));

SearchInput.displayName = "SearchInput";


// =========================================================
// FILTER BUTTON
// =========================================================

const FilterButton = memo(({
    value,
    label,
    active = false,
    onClick,
}) => {

    // =====================================================
    // FILTER ICON
    // =====================================================

    const Icon =

        FILTER_ICONS[value] ??

        SlidersHorizontal;


    // =====================================================
    // FILTER STYLE
    // =====================================================

    const filterStyle = (

        FILTER_STYLES[value] ??

        DEFAULT_FILTER_STYLE

    );


    // =====================================================
    // FILTER TITLE
    // =====================================================

    const title =

        FILTER_TITLES[value] ??

        label ??

        value;


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <button
            type="button"

            aria-pressed={active}

            title={title}

            onClick={() => onClick?.(value)}

            className={`
                inline-flex min-h-[38px]
                min-w-0

                items-center justify-center
                gap-1.5

                rounded-lg border

                px-2.5 py-2
                sm:px-3.5

                whitespace-nowrap

                text-xs font-bold

                transition-all duration-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500

                motion-reduce:transition-none

                ${
                    active

                        ? filterStyle.active

                        : `
                            border-transparent
                            text-slate-600

                            hover:bg-white
                            hover:text-slate-900

                            dark:text-slate-400
                            dark:hover:bg-white/[0.06]
                            dark:hover:text-white
                        `
                }
            `}
        >

            <Icon
                size={14}
                strokeWidth={2}
                aria-hidden="true"

                className={`
                    shrink-0

                    ${
                        active

                            ? ""

                            : filterStyle.inactiveIcon
                    }
                `}
            />

            <span className="truncate">

                {label ?? value}

            </span>

        </button>

    );

});

FilterButton.displayName = "FilterButton";


// =========================================================
// SORTING FILTERS
// =========================================================
//
// Mobile:
//     2 columns × 2 rows
//
// Tablet and Desktop:
//     4 columns
//
// =========================================================

const FilterControls = memo(({
    value,
    onChange,
}) => {

    // =====================================================
    // NORMALIZE ACTIVE FILTER
    // =====================================================

    const activeFilter = (

        normalizeUserFilter(value) ??

        DEFAULT_USER_FILTER

    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="min-w-0 lg:shrink-0">

            <div
                role="group"

                aria-label="Foydalanuvchilarni saralash"

                className="
                    grid grid-cols-2

                    items-center gap-1

                    rounded-xl
                    border border-slate-200

                    bg-slate-100/80
                    p-[3px]

                    sm:grid-cols-4

                    dark:border-white/[0.08]
                    dark:bg-[#090f1b]
                "
            >

                {USER_FILTER_OPTIONS.map((option) => (

                    <FilterButton

                        key={option.value}

                        value={option.value}

                        label={option.label}

                        active={
                            activeFilter === option.value
                        }

                        onClick={onChange}

                    />

                ))}

            </div>

        </div>

    );

});

FilterControls.displayName = "FilterControls";


// =========================================================
// NORMALIZE DISPLAY COUNT
// =========================================================

const normalizeCount = (value) => {

    const number = Number(value);

    return Number.isFinite(number)

        ? Math.max(0, Math.floor(number))

        : 0;

};


// =========================================================
// FORMAT COUNT
// =========================================================

const formatCount = (value) => {

    return normalizeCount(value)

        .toLocaleString("uz-UZ");

};


// =========================================================
// RESULTS SUMMARY
// =========================================================

const ResultsSummary = memo(({
    currentPage,
    totalPages,
    visibleCount,
    totalUsersCount,
    isLoading,
    isSearching,
}) => (

    <div
        className="
            mt-2.5

            flex flex-wrap items-center
            justify-between

            gap-x-3 gap-y-2

            border-t border-slate-200/80

            pt-2.5

            text-[11px] font-medium

            text-slate-500

            dark:border-white/[0.07]
            dark:text-slate-400
        "
    >

        {/* ================================================ */}
        {/* RESULTS COUNT                                    */}
        {/* ================================================ */}

        <div
            aria-live="polite"

            aria-atomic="true"

            aria-busy={isLoading}

            className="
                flex min-w-0 flex-wrap
                items-center gap-1.5
            "
        >

            {isLoading ? (

                <Loader2
                    size={13}
                    aria-hidden="true"

                    className="
                        shrink-0 animate-spin

                        text-indigo-600
                        dark:text-indigo-400

                        motion-reduce:animate-none
                    "
                />

            ) : (

                <LayoutGrid
                    size={13}
                    strokeWidth={1.8}
                    aria-hidden="true"

                    className="
                        shrink-0

                        text-indigo-600
                        dark:text-indigo-400
                    "
                />

            )}

            <span>

                {

                    isSearching

                        ? "Qidiruv natijalari:"

                        : "Ko‘rsatilmoqda:"

                }

            </span>

            {isLoading ? (

                <span>

                    Yuklanmoqda...

                </span>

            ) : (

                <strong
                    className="
                        font-bold tabular-nums

                        text-slate-800
                        dark:text-slate-200
                    "
                >

                    {formatCount(visibleCount)}

                    <span
                        className="
                            mx-1 font-normal
                            text-slate-400
                        "
                    >

                        /

                    </span>

                    {formatCount(totalUsersCount)}

                </strong>

            )}

        </div>


        {/* ================================================ */}
        {/* PAGE INFORMATION                                 */}
        {/* ================================================ */}

        <div
            className="
                flex flex-wrap items-center
                gap-x-2.5 gap-y-1
            "
        >

            <span
                className="
                    hidden sm:inline-flex
                    items-center gap-1
                "
            >

                {USERS_PER_PAGE} ta / sahifa

            </span>

            <span
                aria-hidden="true"

                className="
                    hidden h-3 w-px
                    bg-slate-200

                    sm:block

                    dark:bg-white/10
                "
            />

            <span
                className="
                    inline-flex items-center
                    gap-1 tabular-nums
                "
            >

                Sahifa

                <strong
                    className="
                        font-bold
                        text-indigo-700

                        dark:text-indigo-300
                    "
                >

                    {Math.max(

                        1,

                        normalizeCount(currentPage)

                    )}

                </strong>

                /

                {Math.max(

                    1,

                    normalizeCount(totalPages)

                )}

            </span>

        </div>

    </div>

));

ResultsSummary.displayName = "ResultsSummary";


// =========================================================
// FSOCIETY — USERS TOOLBAR
// =========================================================

const UsersToolbar = ({
    searchTerm = "",
    filter = DEFAULT_USER_FILTER,
    currentPage = 1,
    totalPages = 1,
    visibleCount = 0,
    totalUsersCount = 0,
    isLoading = false,
    onSearchChange,
    onFilterChange,
}) => {

    // =====================================================
    // SAFE SEARCH TERM
    // =====================================================

    const safeSearchTerm =

        typeof searchTerm === "string"

            ? searchTerm

            : "";


    // =====================================================
    // SEARCH STATE
    // =====================================================

    const isSearching = Boolean(

        safeSearchTerm.trim()

    );


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <section

            aria-label="Foydalanuvchilarni qidirish va saralash"

            className="
                relative mb-4 w-full

                rounded-2xl

                border border-slate-200/90

                bg-white/95

                p-3

                shadow-[0_6px_24px_rgba(15,23,42,0.035)]

                backdrop-blur-xl

                sm:mb-5 sm:p-3.5

                dark:border-white/[0.09]
                dark:bg-[#0e1625]/95

                dark:shadow-[0_8px_28px_rgba(0,0,0,0.15)]
            "
        >

            {/* ============================================ */}
            {/* SEARCH AND FILTER CONTROLS                   */}
            {/* ============================================ */}

            <div
                className="
                    grid min-w-0 gap-2.5

                    lg:grid-cols-[minmax(0,1fr)_auto]

                    lg:items-center
                "
            >

                <SearchInput

                    value={safeSearchTerm}

                    onChange={onSearchChange}

                />

                <FilterControls

                    value={filter}

                    onChange={onFilterChange}

                />

            </div>


            {/* ============================================ */}
            {/* RESULTS SUMMARY                              */}
            {/* ============================================ */}

            <ResultsSummary

                currentPage={currentPage}

                totalPages={totalPages}

                visibleCount={visibleCount}

                totalUsersCount={totalUsersCount}

                isLoading={isLoading}

                isSearching={isSearching}

            />

        </section>

    );

};


// =========================================================
// EXPORT
// =========================================================

export default memo(UsersToolbar);