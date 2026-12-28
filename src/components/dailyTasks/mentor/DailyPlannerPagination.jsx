// src/components/dailyTasks/mentor/DailyPlannerPagination.jsx

import React, {
    memo,
    useMemo,
} from "react";

import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";


// =========================================================
// FSOCIETY — DAILY PLANNER PAGINATION
// =========================================================
//
// Features:
//
// - Numbered pagination
// - Previous / next navigation
// - Page size selection
// - Large page count support
// - Responsive layout
// - Dark and light themes
// - Disabled and loading states
//
// =========================================================


// =========================================================
// PAGE SIZE OPTIONS
// =========================================================

const PAGE_SIZE_OPTIONS = [

    6,

    12,

    18,

    24,

];


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_BASE = `

    inline-flex

    h-9
    min-w-9

    shrink-0
    items-center
    justify-center

    rounded-lg
    border

    text-sm
    font-medium

    transition-colors

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:cursor-not-allowed
    disabled:opacity-40

`;


// =========================================================
// DEFAULT BUTTON
// =========================================================

const BUTTON_DEFAULT = `

    border-slate-200
    bg-white
    text-slate-600

    hover:border-indigo-300
    hover:bg-indigo-50
    hover:text-indigo-700

    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-400

    dark:hover:border-indigo-400/30
    dark:hover:bg-indigo-400/10
    dark:hover:text-indigo-200

`;


// =========================================================
// ACTIVE BUTTON
// =========================================================

const BUTTON_ACTIVE = `

    border-indigo-600
    bg-indigo-600
    text-white

    shadow-sm
    shadow-indigo-500/20

    dark:border-indigo-500
    dark:bg-indigo-500

`;


// =========================================================
// SAFE POSITIVE INTEGER
// =========================================================

function positiveInteger(
    value,
    fallback = 1
) {

    const number = Number(value);

    return (

        Number.isSafeInteger(number) &&

        number > 0

    )

        ? number

        : fallback;

}


// =========================================================
// SAFE COUNT
// =========================================================

function normalizeCount(value) {

    const number = Number(value);

    return (

        Number.isSafeInteger(number) &&

        number >= 0

    )

        ? number

        : 0;

}


// =========================================================
// BUILD PAGINATION ITEMS
// =========================================================

function buildPageItems(
    currentPage,
    totalPages
) {

    // =====================================================
    // SMALL PAGE COUNT
    // =====================================================

    if (totalPages <= 7) {

        return Array.from(

            { length: totalPages },

            (_, index) => index + 1

        );

    }

    // =====================================================
    // FIRST / LAST / CURRENT PAGE
    // =====================================================

    const pages = new Set([

        1,

        totalPages,

        currentPage - 1,

        currentPage,

        currentPage + 1,

    ]);

    // =====================================================
    // START BOUNDARY
    // =====================================================

    if (currentPage <= 3) {

        pages.add(2);

        pages.add(3);

        pages.add(4);

    }

    // =====================================================
    // END BOUNDARY
    // =====================================================

    if (

        currentPage >= totalPages - 2

    ) {

        pages.add(totalPages - 1);

        pages.add(totalPages - 2);

        pages.add(totalPages - 3);

    }

    // =====================================================
    // SORT PAGE NUMBERS
    // =====================================================

    const sorted = [

        ...pages,

    ]

        .filter(

            (page) =>

                page >= 1 &&

                page <= totalPages

        )

        .sort(

            (a, b) => a - b

        );

    // =====================================================
    // INSERT ELLIPSIS
    // =====================================================

    const result = [];

    let previous = null;

    for (const page of sorted) {

        if (previous !== null) {

            const difference =

                page - previous;

            if (difference === 2) {

                result.push(

                    previous + 1

                );

            }

            else if (difference > 2) {

                result.push(

                    `gap-${previous}-${page}`

                );

            }

        }

        result.push(page);

        previous = page;

    }

    return result;

}


// =========================================================
// PAGINATION NUMBER
// =========================================================

function PageButton({

    page,

    active = false,

    disabled = false,

    onClick,

}) {

    return (

        <button

            type="button"

            disabled={disabled}

            aria-current={

                active

                    ? "page"

                    : undefined

            }

            aria-label={`${page}-sahifa`}

            onClick={onClick}

            className={`

                ${BUTTON_BASE}

                ${

                    active

                        ? BUTTON_ACTIVE

                        : BUTTON_DEFAULT

                }

            `}

        >

            {page}

        </button>

    );

}


// =========================================================
// MAIN PAGINATION COMPONENT
// =========================================================

function DailyPlannerPagination({

    currentPage = 1,

    totalPages = 1,

    totalCount = 0,

    pageSize = 6,

    loading = false,

    disabled = false,

    onPageChange,

    onPageSizeChange,

    className = "",

}) {

    // =====================================================
    // NORMALIZED VALUES
    // =====================================================

    const pages = positiveInteger(

        totalPages

    );

    const page = Math.min(

        positiveInteger(currentPage),

        pages

    );

    const count = normalizeCount(

        totalCount

    );

    const size = positiveInteger(

        pageSize,

        6

    );

    const locked =

        loading ||

        disabled;


    // =====================================================
    // VISIBLE PAGE ITEMS
    // =====================================================

    const items = useMemo(

        () => buildPageItems(

            page,

            pages

        ),

        [

            page,

            pages,

        ]

    );


    // =====================================================
    // VISIBLE RESULT RANGE
    // =====================================================

    const firstResult =

        count === 0

            ? 0

            : (page - 1) * size + 1;

    const lastResult = Math.min(

        page * size,

        count

    );


    // =====================================================
    // CHANGE PAGE
    // =====================================================

    const changePage = (value) => {

        if (

            locked ||

            typeof onPageChange !== "function" ||

            !Number.isSafeInteger(value) ||

            value < 1 ||

            value > pages ||

            value === page

        ) {

            return;

        }

        onPageChange(value);

    };


    // =====================================================
    // CHANGE PAGE SIZE
    // =====================================================

    const changePageSize = (event) => {

        if (

            locked ||

            typeof onPageSizeChange !== "function"

        ) {

            return;

        }

        const value = Number(

            event.target.value

        );

        if (

            !PAGE_SIZE_OPTIONS.includes(value) ||

            value === size

        ) {

            return;

        }

        onPageSizeChange(value);

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <nav

            aria-label="Kunlik rejalar sahifalari"

            aria-busy={loading}

            className={`

                flex
                min-w-0
                flex-wrap
                items-center
                justify-between

                gap-x-4
                gap-y-3

                border-t
                border-slate-200

                px-3
                py-3

                dark:border-white/10

                sm:px-4

                ${className}

            `}

        >

            {/* ======================================== */}
            {/* RESULT INFORMATION                       */}
            {/* ======================================== */}

            <div

                className="

                    flex
                    flex-wrap
                    items-center
                    gap-3

                    text-xs
                    text-slate-500

                    dark:text-slate-400

                "

            >

                <span

                    className="

                        tabular-nums

                    "

                >

                    Jami{" "}

                    <strong

                        className="

                            font-semibold
                            text-slate-800

                            dark:text-slate-200

                        "

                    >

                        {count}

                    </strong>

                    {" "}ta rejadan{" "}

                    <span

                        className="

                            font-medium
                            text-slate-700

                            dark:text-slate-200

                        "

                    >

                        {firstResult}–{lastResult}

                    </span>

                </span>


                {/* PAGE SIZE */}

                {typeof onPageSizeChange === "function" && (

                    <label

                        className="

                            flex
                            items-center
                            gap-2

                        "

                    >

                        <span

                            className="

                                hidden
                                xl:inline

                            "

                        >

                            Sahifada

                        </span>

                        <select

                            value={size}

                            disabled={locked}

                            onChange={changePageSize}

                            aria-label="Sahifadagi rejalar soni"

                            className="

                                h-9

                                rounded-lg
                                border
                                border-slate-200

                                bg-white

                                px-2

                                text-xs
                                font-semibold
                                text-slate-700

                                outline-none

                                focus:border-indigo-500

                                disabled:opacity-50

                                dark:border-white/10
                                dark:bg-[#172235]
                                dark:text-slate-200

                            "

                        >

                            {PAGE_SIZE_OPTIONS.map(

                                (option) => (

                                    <option

                                        key={option}

                                        value={option}

                                    >

                                        {option} ta

                                    </option>

                                )

                            )}

                        </select>

                    </label>

                )}

            </div>


            {/* ======================================== */}
            {/* PAGE NAVIGATION                          */}
            {/* ======================================== */}

            {pages > 1 && (

                <div

                    className="

                        flex
                        items-center
                        gap-1

                    "

                >

                    {/* PREVIOUS PAGE */}

                    <button

                        type="button"

                        aria-label="Oldingi sahifa"

                        title="Oldingi sahifa"

                        disabled={

                            locked ||

                            page <= 1

                        }

                        onClick={() =>

                            changePage(

                                page - 1

                            )

                        }

                        className={`

                            ${BUTTON_BASE}

                            ${BUTTON_DEFAULT}

                        `}

                    >

                        <ChevronLeft

                            size={17}

                        />

                    </button>


                    {/* DESKTOP PAGE NUMBERS */}

                    <div

                        className="

                            hidden
                            items-center
                            gap-1

                            md:flex

                        "

                    >

                        {items.map((item) => {

                            if (

                                typeof item !== "number"

                            ) {

                                return (

                                    <span

                                        key={item}

                                        aria-hidden="true"

                                        className="

                                            inline-flex
                                            h-9
                                            min-w-6

                                            items-center
                                            justify-center

                                            text-slate-400

                                        "

                                    >

                                        …

                                    </span>

                                );

                            }

                            return (

                                <PageButton

                                    key={item}

                                    page={item}

                                    active={item === page}

                                    disabled={locked}

                                    onClick={() =>

                                        changePage(item)

                                    }

                                />

                            );

                        })}

                    </div>


                    {/* MOBILE PAGE INFORMATION */}

                    <div

                        className="

                            flex
                            h-9
                            min-w-16

                            items-center
                            justify-center

                            rounded-lg
                            bg-slate-100

                            px-2

                            text-xs
                            font-semibold
                            tabular-nums

                            dark:bg-white/5

                            md:hidden

                        "

                    >

                        {page} / {pages}

                    </div>


                    {/* NEXT PAGE */}

                    <button

                        type="button"

                        aria-label="Keyingi sahifa"

                        title="Keyingi sahifa"

                        disabled={

                            locked ||

                            page >= pages

                        }

                        onClick={() =>

                            changePage(

                                page + 1

                            )

                        }

                        className={`

                            ${BUTTON_BASE}

                            ${BUTTON_DEFAULT}

                        `}

                    >

                        <ChevronRight

                            size={17}

                        />

                    </button>

                </div>

            )}

        </nav>

    );

}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(

    DailyPlannerPagination

);