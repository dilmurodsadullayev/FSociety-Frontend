
// src/components/problems-page/ProblemsPagination.jsx

import React, { memo, useMemo } from "react";

import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";


// =========================================================
// CONSTANTS
// =========================================================

const DOTS_LEFT = "dots-left";
const DOTS_RIGHT = "dots-right";


// =========================================================
// NUMBER HELPERS
// =========================================================

const getPositiveInteger = (value, fallback = 1) => {
    const number = Number(value);

    return Number.isSafeInteger(number) && number >= 1
        ? number
        : fallback;
};

const getSafeCount = (value) => {
    const number = Number(value);

    if (!Number.isFinite(number) || number < 0) {
        return 0;
    }

    return Math.min(
        Number.MAX_SAFE_INTEGER,
        Math.floor(number)
    );
};

const createRange = (start, end) => {
    if (end < start) {
        return [];
    }

    return Array.from(
        { length: end - start + 1 },
        (_, index) => start + index
    );
};


// =========================================================
// BUILD PAGINATION ITEMS
// =========================================================

const buildPaginationItems = (
    currentPage,
    totalPages
) => {
    if (totalPages <= 1) {
        return [];
    }

    if (totalPages <= 7) {
        return createRange(1, totalPages);
    }

    if (currentPage <= 4) {
        return [
            ...createRange(1, 5),
            DOTS_RIGHT,
            totalPages,
        ];
    }

    if (currentPage >= totalPages - 3) {
        return [
            1,
            DOTS_LEFT,
            ...createRange(
                totalPages - 4,
                totalPages
            ),
        ];
    }

    return [
        1,
        DOTS_LEFT,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        DOTS_RIGHT,
        totalPages,
    ];
};


// =========================================================
// SHARED BUTTON STYLE
// =========================================================

const BASE_BUTTON_CLASS = `
    inline-flex h-9 min-w-9
    shrink-0 items-center justify-center

    rounded-lg border

    px-2

    font-display text-xs
    font-bold tabular-nums

    transition-colors duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-400

    disabled:cursor-not-allowed
    disabled:opacity-40

    motion-reduce:transition-none
`;


// =========================================================
// NORMAL BUTTON STYLE
// =========================================================

const NORMAL_BUTTON_CLASS = `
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
// ACTIVE BUTTON STYLE
// =========================================================

const ACTIVE_BUTTON_CLASS = `
    border-amber-400

    bg-[#FBBF24]
    text-slate-950

    font-black

    shadow-sm
    shadow-amber-400/30

    dark:border-amber-300/80
    dark:bg-[#FBBF24]
    dark:text-slate-950

    dark:shadow-amber-400/20
`;


// =========================================================
// PAGE NUMBER BUTTON
// =========================================================

const PageButton = memo(({
    page,
    isCurrent = false,
    disabled = false,
    onPageChange,
}) => (
    <button
        type="button"

        onClick={() => {
            if (
                !disabled &&
                !isCurrent &&
                typeof onPageChange === "function"
            ) {
                onPageChange(page);
            }
        }}

        disabled={disabled && !isCurrent}

        aria-current={
            isCurrent ? "page" : undefined
        }

        aria-label={
            isCurrent
                ? `${page}-sahifa, joriy sahifa`
                : `${page}-sahifaga o‘tish`
        }

        title={`${page}-sahifa`}

        className={`
            ${BASE_BUTTON_CLASS}

            ${
                isCurrent
                    ? ACTIVE_BUTTON_CLASS
                    : NORMAL_BUTTON_CLASS
            }
        `}
    >
        {page}
    </button>
));

PageButton.displayName = "PageButton";


// =========================================================
// ARROW BUTTON
// =========================================================

const ArrowButton = memo(({
    direction,
    disabled = false,
    onClick,
}) => {
    const previous = direction === "previous";

    const Icon = previous
        ? ChevronLeft
        : ChevronRight;

    const label = previous
        ? "Oldingi sahifa"
        : "Keyingi sahifa";

    return (
        <button
            type="button"

            onClick={onClick}
            disabled={disabled}

            aria-label={label}
            title={label}

            className={`
                ${BASE_BUTTON_CLASS}
                ${NORMAL_BUTTON_CLASS}
            `}
        >
            <Icon
                size={18}
                strokeWidth={2}
                aria-hidden="true"
            />
        </button>
    );
});

ArrowButton.displayName = "ArrowButton";


// =========================================================
// ELLIPSIS
// =========================================================

const PageEllipsis = memo(() => (
    <span
        aria-hidden="true"

        className="
            inline-flex h-9 min-w-5
            shrink-0 items-center justify-center

            font-mono text-xs font-bold

            text-slate-400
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

            text-xs font-medium tabular-nums

            text-slate-500

            sm:hidden

            dark:text-slate-400
        "
    >
        <span>Sahifa</span>

        <strong
            className="
                font-black

                text-amber-600
                dark:text-amber-400
            "
        >
            {currentPage}
        </strong>

        <span>/</span>

        <span>{totalPages}</span>
    </div>
));

MobilePageIndicator.displayName =
    "MobilePageIndicator";


// =========================================================
// PAGE SUMMARY
// =========================================================

const PageSummary = memo(({
    currentPage,
    totalPages,
    count,
}) => (
    <p
        aria-live="polite"

        className="
            flex flex-wrap items-center
            justify-center gap-x-1.5 gap-y-1

            text-[11px]
            font-medium tabular-nums

            text-slate-500
            dark:text-slate-400
        "
    >
        <span>Sahifa</span>

        <strong
            className="
                font-bold
                text-amber-600
                dark:text-amber-400
            "
        >
            {currentPage}
        </strong>

        <span>/ {totalPages}</span>

        <span
            aria-hidden="true"
            className="mx-1 text-slate-400"
        >
            ·
        </span>

        <span>Jami</span>

        <strong
            className="
                font-bold
                text-slate-800
                dark:text-slate-200
            "
        >
            {count.toLocaleString("uz-UZ")}
        </strong>

        <span>ta muammo</span>
    </p>
));

PageSummary.displayName = "PageSummary";


// =========================================================
// FSOCIETY — COMPACT PROBLEMS PAGINATION
// =========================================================
//
// Existing props preserved:
// - currentPage
// - totalPages
// - count
// - onPageChange
// - disabled
//
// New optional prop:
// - placement: "top" | "bottom"
//
// =========================================================

const ProblemsPagination = ({
    currentPage = 1,
    totalPages = 1,
    count = 0,

    onPageChange,

    disabled = false,

    placement = "bottom",
}) => {

    // =====================================================
    // SAFE VALUES
    // =====================================================

    const safeTotalPages =
        getPositiveInteger(totalPages, 1);

    const requestedPage =
        getPositiveInteger(currentPage, 1);

    const safeCurrentPage = Math.min(
        requestedPage,
        safeTotalPages
    );

    const safeCount = getSafeCount(count);

    const isTop = placement === "top";

    const isDisabled =
        Boolean(disabled) ||
        typeof onPageChange !== "function";

    const canGoPrevious =
        !isDisabled &&
        safeCurrentPage > 1;

    const canGoNext =
        !isDisabled &&
        safeCurrentPage < safeTotalPages;


    // =====================================================
    // PAGE ITEMS
    // =====================================================

    const items = useMemo(
        () => buildPaginationItems(
            safeCurrentPage,
            safeTotalPages
        ),
        [
            safeCurrentPage,
            safeTotalPages,
        ]
    );


    // =====================================================
    // PAGE CHANGE
    // =====================================================

    const handlePageChange = (page) => {
        if (isDisabled) {
            return;
        }

        const targetPage = Number(page);

        if (
            !Number.isSafeInteger(targetPage) ||
            targetPage < 1 ||
            targetPage > safeTotalPages ||
            targetPage === safeCurrentPage
        ) {
            return;
        }

        onPageChange(targetPage);
    };


    // =====================================================
    // EMPTY RECORDS
    // =====================================================

    if (safeCount <= 0) {
        return null;
    }

    // No top navigation is required for one page.
    if (isTop && safeTotalPages <= 1) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className={`
                flex min-w-0 flex-col
                items-center gap-2.5

                ${
                    isTop
                        ? "w-full sm:w-auto"
                        : "mt-5 w-full sm:mt-6"
                }
            `}
        >

            {/* PAGINATION NAVIGATION */}

            {safeTotalPages > 1 && (
                <nav
                    aria-label={
                        isTop
                            ? "Muammolar sahifalari, yuqori"
                            : "Muammolar sahifalari"
                    }

                    aria-busy={Boolean(disabled)}

                    className={`
                        inline-flex w-full min-w-0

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

                        dark:border-white/[0.09]
                        dark:bg-[#0e1625]/95
                    `}
                >

                    {/* PREVIOUS */}

                    <ArrowButton
                        direction="previous"

                        disabled={!canGoPrevious}

                        onClick={() => {
                            handlePageChange(
                                safeCurrentPage - 1
                            );
                        }}
                    />


                    {/* MOBILE INDICATOR */}

                    <MobilePageIndicator
                        currentPage={safeCurrentPage}
                        totalPages={safeTotalPages}
                    />


                    {/* DESKTOP PAGE NUMBERS */}

                    <div
                        className="
                            hidden min-w-0

                            flex-wrap items-center
                            justify-center gap-1

                            sm:flex
                        "
                    >
                        {items.map((item) => {

                            if (
                                item === DOTS_LEFT ||
                                item === DOTS_RIGHT
                            ) {
                                return (
                                    <PageEllipsis
                                        key={item}
                                    />
                                );
                            }

                            return (
                                <PageButton
                                    key={item}

                                    page={item}

                                    isCurrent={
                                        item === safeCurrentPage
                                    }

                                    disabled={isDisabled}

                                    onPageChange={
                                        handlePageChange
                                    }
                                />
                            );
                        })}
                    </div>


                    {/* NEXT */}

                    <ArrowButton
                        direction="next"

                        disabled={!canGoNext}

                        onClick={() => {
                            handlePageChange(
                                safeCurrentPage + 1
                            );
                        }}
                    />

                </nav>
            )}


            {/* BOTTOM PAGE SUMMARY */}

            {!isTop && (
                <PageSummary
                    currentPage={safeCurrentPage}

                    totalPages={safeTotalPages}

                    count={safeCount}
                />
            )}

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsPagination);
