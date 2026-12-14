
// src/components/users/UsersToolbar.jsx

import React, { memo } from "react";

import {
    Search,
    X,
    Star,
    Clock3,
    Flame,
    LayoutGrid,
    SlidersHorizontal,
    Loader2,
} from "lucide-react";

import {
    USER_FILTERS,
    USERS_PER_PAGE,
} from "./usersHelpers";


// =========================================================
// FILTER CONFIGURATION
// =========================================================

const FILTER_ICONS = {
    Reyting: Star,
    Yangi: Clock3,
    Faol: Flame,
};

const FILTER_TITLES = {
    Reyting: "Umumiy reyting bo‘yicha",
    Yangi: "Yangi foydalanuvchilar bo‘yicha",
    Faol: "FCoin miqdori bo‘yicha",
};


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
    active = false,
    onClick,
}) => {

    const Icon =
        FILTER_ICONS[value] ??
        SlidersHorizontal;

    return (
        <button
            type="button"

            aria-pressed={active}

            title={
                FILTER_TITLES[value] ?? value
            }

            onClick={() => onClick?.(value)}

            className={`
                inline-flex min-h-9 min-w-0
                items-center justify-center gap-1.5

                rounded-lg

                px-2.5 py-2
                sm:px-3.5

                whitespace-nowrap

                text-xs font-bold

                transition-colors duration-200

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-500

                motion-reduce:transition-none

                ${
                    active
                        ? `
                            bg-indigo-600
                            text-white

                            shadow-sm
                            shadow-indigo-600/20

                            dark:bg-indigo-500
                            dark:shadow-indigo-500/20
                        `
                        : `
                            text-slate-600

                            hover:bg-white
                            hover:text-indigo-700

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
                className="shrink-0"
            />

            <span>
                {value}
            </span>
        </button>
    );
});

FilterButton.displayName = "FilterButton";


// =========================================================
// SORTING FILTERS
// =========================================================

const FilterControls = memo(({
    value,
    onChange,
}) => (
    <div className="min-w-0 shrink-0">

        <div
            role="group"
            aria-label="Foydalanuvchilarni saralash"

            className="
                grid grid-cols-3
                items-center gap-1

                rounded-xl
                border border-slate-200

                bg-slate-100/80
                p-[3px]

                dark:border-white/[0.08]
                dark:bg-[#090f1b]
            "
        >
            {USER_FILTERS.map((item) => (

                <FilterButton

                    key={item}

                    value={item}

                    active={value === item}

                    onClick={onChange}
                />

            ))}
        </div>
    </div>
));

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

        {/* RESULTS COUNT */}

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


        {/* PAGE INFORMATION */}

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
    filter = "Reyting",
    currentPage = 1,
    totalPages = 1,
    visibleCount = 0,
    totalUsersCount = 0,
    isLoading = false,
    onSearchChange,
    onFilterChange,
}) => {

    const isSearching = Boolean(
        searchTerm.trim()
    );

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

                    md:grid-cols-[minmax(0,1fr)_auto]

                    md:items-center
                "
            >

                <SearchInput

                    value={searchTerm}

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
