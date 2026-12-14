
// src/components/users/UsersPagination.jsx

import React, { memo, useMemo } from "react";

import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    getUserPageNumbers,
} from "./usersHelpers";


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BASE_BUTTON = `
    inline-flex h-9 min-w-9

    shrink-0 items-center justify-center

    rounded-lg border

    px-2

    text-xs font-bold
    tabular-nums

    transition-colors duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-400

    disabled:cursor-not-allowed
    disabled:opacity-35

    sm:h-10 sm:min-w-10

    motion-reduce:transition-none
`;


// =========================================================
// NORMAL BUTTON
// =========================================================

const NORMAL_BUTTON = `
    border-slate-200

    bg-white
    text-slate-600

    hover:border-indigo-300
    hover:bg-indigo-50
    hover:text-indigo-700

    dark:border-white/[0.09]

    dark:bg-[#131c2c]
    dark:text-indigo-300

    dark:hover:border-indigo-400/30
    dark:hover:bg-indigo-400/[0.08]
    dark:hover:text-white
`;


// =========================================================
// ACTIVE BUTTON
// =========================================================
//
// FSociety active pagination color:
//
// #FBBF24 — Amber
//
// =========================================================

const ACTIVE_BUTTON = `
    border-amber-400

    bg-amber-400
    text-slate-950

    shadow-sm
    shadow-amber-400/30

    dark:border-amber-300/80
    dark:bg-amber-400
    dark:text-slate-950

    dark:shadow-amber-400/20
`;


// =========================================================
// SAFE PAGE NUMBER
// =========================================================

const normalizePageNumber = (
    value,
    fallback = 1
) => {

    const number = Number(value);

    return Number.isSafeInteger(number) &&
        number > 0

        ? number

        : fallback;
};


// =========================================================
// ARROW BUTTON
// =========================================================

const ArrowButton = memo(({
    direction,
    disabled = false,
    onClick,
}) => {

    const isPrevious =
        direction === "previous";

    const Icon = isPrevious

        ? ChevronLeft

        : ChevronRight;

    const label = isPrevious

        ? "Oldingi sahifa"

        : "Keyingi sahifa";

    return (
        <button

            type="button"

            aria-label={label}

            title={label}

            disabled={disabled}

            onClick={onClick}

            className={`
                ${BASE_BUTTON}

                ${NORMAL_BUTTON}
            `}
        >
            <Icon

                size={18}

                strokeWidth={2.1}

                aria-hidden="true"
            />
        </button>
    );
});

ArrowButton.displayName = "ArrowButton";


// =========================================================
// PAGE NUMBER BUTTON
// =========================================================

const PageButton = memo(({
    page,
    active = false,
    disabled = false,
    onClick,
}) => (

    <button

        type="button"

        aria-label={
            active

                ? `${page}-sahifa, joriy sahifa`

                : `${page}-sahifaga o‘tish`
        }

        aria-current={
            active ? "page" : undefined
        }

        title={`${page}-sahifa`}

        disabled={disabled}

        onClick={() => {

            if (!active && !disabled) {

                onClick?.(page);
            }
        }}

        className={`
            ${BASE_BUTTON}

            ${
                active

                    ? ACTIVE_BUTTON

                    : NORMAL_BUTTON
            }
        `}
    >
        {page}
    </button>
));

PageButton.displayName = "PageButton";


// =========================================================
// PAGINATION ELLIPSIS
// =========================================================

const PageEllipsis = memo(() => (

    <span

        aria-hidden="true"

        className="
            inline-flex h-9 min-w-5

            shrink-0 items-center
            justify-center

            text-xs font-bold

            text-slate-400

            sm:h-10

            dark:text-slate-500
        "
    >
        …
    </span>
));

PageEllipsis.displayName = "PageEllipsis";


// =========================================================
// MOBILE PAGE INDICATOR
// =========================================================

const MobilePageIndicator = memo(({
    currentPage,
    totalPages,
}) => (

    <div
        aria-live="polite"

        aria-atomic="true"

        className="
            flex min-w-0 flex-1

            items-center justify-center gap-1.5

            px-2

            text-xs font-medium
            tabular-nums

            text-slate-500

            sm:hidden

            dark:text-slate-400
        "
    >
        <span>
            Sahifa
        </span>

        <strong
            className="
                font-black

                text-amber-600

                dark:text-amber-400
            "
        >
            {currentPage}
        </strong>

        <span>
            /
        </span>

        <span>
            {totalPages}
        </span>

    </div>
));

MobilePageIndicator.displayName =
    "MobilePageIndicator";


// =========================================================
// FSOCIETY — COMPACT USERS PAGINATION
// =========================================================
//
// Preserved:
//
// - Server-side pagination
// - Existing page-number helper
// - Previous / Next navigation
// - Ellipsis support
// - Existing callbacks
// - Amber active-page color
//
// Improved:
//
// - Compact desktop layout
// - Mobile page indicator
// - Optional loading state
// - Accessible navigation
//
// =========================================================

const UsersPagination = ({
    currentPage = 1,
    totalPages = 1,

    hasPrevious = false,
    hasNext = false,

    isLoading = false,

    onPageChange,
    onPrevious,
    onNext,
}) => {

    // =====================================================
    // NORMALIZE PAGINATION STATE
    // =====================================================

    const safeTotalPages = normalizePageNumber(
        totalPages
    );

    const safeCurrentPage = Math.min(

        normalizePageNumber(currentPage),

        safeTotalPages
    );


    // =====================================================
    // PAGE NUMBERS
    // =====================================================

    const pageNumbers = useMemo(

        () => getUserPageNumbers(

            safeCurrentPage,

            safeTotalPages
        ),

        [
            safeCurrentPage,
            safeTotalPages,
        ]
    );


    // =====================================================
    // NAVIGATION STATE
    // =====================================================

    const canGoPrevious =

        !isLoading &&

        Boolean(hasPrevious) &&

        safeCurrentPage > 1;

    const canGoNext =

        !isLoading &&

        Boolean(hasNext) &&

        safeCurrentPage < safeTotalPages;


    // =====================================================
    // NO PAGINATION REQUIRED
    // =====================================================

    if (safeTotalPages <= 1) {

        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <nav

            aria-label="Foydalanuvchilar sahifalari"

            aria-busy={isLoading}

            className="
                relative mt-5

                flex w-full items-center
                justify-center

                sm:mt-6
            "
        >

            <div
                className="
                    inline-flex w-full

                    items-center justify-between

                    gap-1.5

                    rounded-xl

                    border border-slate-200/90

                    bg-white/95

                    p-1.5

                    shadow-[0_4px_20px_rgba(15,23,42,0.035)]

                    backdrop-blur-xl

                    sm:w-auto

                    sm:justify-center
                    sm:gap-2
                    sm:p-2

                    dark:border-white/[0.09]
                    dark:bg-[#0e1625]/95
                "
            >

                {/* ======================================== */}
                {/* PREVIOUS PAGE                            */}
                {/* ======================================== */}

                <ArrowButton

                    direction="previous"

                    disabled={!canGoPrevious}

                    onClick={onPrevious}
                />


                {/* ======================================== */}
                {/* MOBILE PAGE INDICATOR                    */}
                {/* ======================================== */}

                <MobilePageIndicator

                    currentPage={safeCurrentPage}

                    totalPages={safeTotalPages}
                />


                {/* ======================================== */}
                {/* DESKTOP PAGE NUMBERS                     */}
                {/* ======================================== */}

                <div
                    className="
                        hidden min-w-0

                        flex-wrap items-center
                        justify-center

                        gap-1

                        sm:flex
                    "
                >

                    {pageNumbers.map(
                        (page, index) => {

                            // ELLIPSIS

                            if (
                                typeof page !== "number"
                            ) {
                                return (
                                    <PageEllipsis

                                        key={`dots-${index}`}
                                    />
                                );
                            }

                            // PAGE NUMBER

                            const active =
                                page ===
                                safeCurrentPage;

                            return (
                                <PageButton

                                    key={page}

                                    page={page}

                                    active={active}

                                    disabled={
                                        isLoading && !active
                                    }

                                    onClick={onPageChange}
                                />
                            );
                        }
                    )}

                </div>


                {/* ======================================== */}
                {/* NEXT PAGE                                */}
                {/* ======================================== */}

                <ArrowButton

                    direction="next"

                    disabled={!canGoNext}

                    onClick={onNext}
                />

            </div>

        </nav>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(UsersPagination);
