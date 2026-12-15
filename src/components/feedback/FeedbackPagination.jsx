
// src/components/feedback/FeedbackPagination.jsx

import React, {
    memo,
    useMemo,
} from "react";

import {
    ChevronLeft,
    ChevronRight,
    Loader2,
    MoreHorizontal,
} from "lucide-react";


// =========================================================
// CONSTANTS
// =========================================================

const ELLIPSIS_LEFT = "ellipsis-left";

const ELLIPSIS_RIGHT = "ellipsis-right";


// =========================================================
// NUMBER HELPERS
// =========================================================

const normalizePositiveInteger = (
    value,
    fallback = 1
) => {
    const number = Number(value);

    return (
        Number.isSafeInteger(number) &&
        number > 0
    )
        ? number
        : fallback;
};


const normalizeCount = (value) => {
    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0
    ) {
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
        {
            length: end - start + 1,
        },

        (_, index) => start + index
    );
};


// =========================================================
// PAGINATION ITEMS
// =========================================================

const getPaginationItems = (
    currentPage,
    totalPages
) => {
    if (totalPages <= 1) {
        return [];
    }

    if (totalPages <= 7) {
        return createRange(
            1,
            totalPages
        );
    }

    // BEGINNING

    if (currentPage <= 4) {
        return [
            ...createRange(1, 5),

            ELLIPSIS_RIGHT,

            totalPages,
        ];
    }

    // END

    if (currentPage >= totalPages - 3) {
        return [
            1,

            ELLIPSIS_LEFT,

            ...createRange(
                totalPages - 4,
                totalPages
            ),
        ];
    }

    // MIDDLE

    return [
        1,

        ELLIPSIS_LEFT,

        currentPage - 1,

        currentPage,

        currentPage + 1,

        ELLIPSIS_RIGHT,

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

    motion-reduce:transition-none
`;


// =========================================================
// NORMAL PAGE BUTTON
// =========================================================

const NORMAL_BUTTON_CLASS = `
    border-slate-200

    bg-white

    text-slate-600

    hover:border-indigo-300

    hover:bg-indigo-50

    hover:text-indigo-700

    disabled:opacity-40

    dark:border-white/[0.09]

    dark:bg-[#131c2c]

    dark:text-indigo-300

    dark:hover:border-indigo-400/30

    dark:hover:bg-indigo-400/[0.08]

    dark:hover:text-white
`;


// =========================================================
// ACTIVE PAGE BUTTON
// =========================================================

const ACTIVE_BUTTON_CLASS = `
    border-amber-400

    bg-[#FBBF24]

    text-slate-950

    font-black

    shadow-sm

    shadow-amber-400/25

    dark:border-amber-300/80

    dark:bg-[#FBBF24]

    dark:text-slate-950

    dark:shadow-amber-400/15
`;


// =========================================================
// PAGE BUTTON
// =========================================================

const PageButton = memo(({
    page,

    active = false,

    disabled = false,

    onClick,
}) => {

    const handleClick = () => {
        if (
            disabled ||
            active ||
            typeof onClick !== "function"
        ) {
            return;
        }

        onClick(page);
    };

    return (
        <button
            type="button"

            onClick={handleClick}

            disabled={disabled || active}

            aria-current={
                active ? "page" : undefined
            }

            aria-label={
                active

                    ? `${page}-sahifa, joriy sahifa`

                    : `${page}-sahifaga o‘tish`
            }

            title={`${page}-sahifa`}

            className={`
                ${BASE_BUTTON_CLASS}

                ${
                    active

                        ? ACTIVE_BUTTON_CLASS

                        : NORMAL_BUTTON_CLASS
                }
            `}
        >
            {page}
        </button>
    );
});

PageButton.displayName = "PageButton";


// =========================================================
// PAGINATION ELLIPSIS
// =========================================================

const PaginationEllipsis = memo(() => (
    <span
        aria-hidden="true"

        className="
            inline-flex h-9 min-w-5

            shrink-0 items-center

            justify-center

            text-slate-400

            dark:text-slate-500
        "
    >
        <MoreHorizontal
            size={15}
            strokeWidth={1.9}
            aria-hidden="true"
        />
    </span>
));

PaginationEllipsis.displayName =
    "PaginationEllipsis";


// =========================================================
// PREVIOUS / NEXT BUTTON
// =========================================================

const NavigationButton = memo(({
    direction = "next",

    disabled = false,

    onClick,
}) => {
    const previous =
        direction === "previous";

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

NavigationButton.displayName =
    "NavigationButton";


// =========================================================
// MOBILE PAGE INDICATOR
// =========================================================

const MobilePageIndicator = memo(({
    page,

    totalPages,
}) => (
    <div
        aria-hidden="true"

        className="
            flex min-w-0 flex-1

            items-center justify-center

            gap-1.5

            px-2

            text-xs font-medium

            tabular-nums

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
            {page}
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

const PaginationSummary = memo(({
    page,

    totalPages,

    count,
}) => (
    <p
        aria-live="polite"

        aria-atomic="true"

        className="
            flex min-w-0

            flex-wrap items-center

            justify-center

            gap-x-1.5 gap-y-1

            text-center

            text-[11px] font-medium

            tabular-nums

            text-slate-600

            dark:text-slate-300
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
            {page}
        </strong>

        <span>
            / {totalPages}
        </span>

        <span
            aria-hidden="true"

            className="
                mx-0.5

                text-slate-400

                dark:text-slate-500
            "
        >
            ·
        </span>

        <span>Jami</span>

        <strong
            className="
                font-bold

                text-slate-800

                dark:text-slate-100
            "
        >
            {count.toLocaleString("uz-UZ")}
        </strong>

        <span>ta feedback</span>
    </p>
));

PaginationSummary.displayName =
    "PaginationSummary";


// =========================================================
// LOADING INDICATOR
// =========================================================

const PaginationLoading = memo(() => (
    <span
        role="status"

        className="
            inline-flex max-w-full

            items-center justify-center

            gap-1.5

            text-[11px] font-medium

            text-cyan-700

            dark:text-cyan-300
        "
    >
        <Loader2
            size={13}

            strokeWidth={2}

            aria-hidden="true"

            className="
                shrink-0

                animate-spin

                motion-reduce:animate-none
            "
        />

        <span>
            Yuklanmoqda...
        </span>
    </span>
));

PaginationLoading.displayName =
    "PaginationLoading";


// =========================================================
// FSOCIETY — COMPACT FEEDBACK PAGINATION
//
// Preserved props:
// - page
// - totalPages
// - count
// - hasPrevious
// - hasNext
// - isLoading
// - onPageChange
// - label
//
// Features:
// - Amber active page
// - Mobile navigation
// - Desktop page numbers
// - Ellipsis
// - Loading state
// - Safe page normalization
// - Direction validation
// - Light / Dark Mode
//
// Parent handles fetching and scrolling.
// =========================================================

const FeedbackPagination = ({
    page = 1,

    totalPages = 1,

    count = 0,

    hasPrevious,

    hasNext,

    isLoading = false,

    onPageChange,

    label = "Feedback sahifalari",
}) => {

    // =====================================================
    // NORMALIZED VALUES
    // =====================================================

    const safeTotalPages =
        normalizePositiveInteger(
            totalPages,
            1
        );


    const safePage = Math.min(
        normalizePositiveInteger(
            page,
            1
        ),

        safeTotalPages
    );


    const safeCount =
        normalizeCount(count);


    const loading =
        Boolean(isLoading);


    // =====================================================
    // PAGINATION ITEMS
    // =====================================================

    const paginationItems = useMemo(
        () => getPaginationItems(
            safePage,
            safeTotalPages
        ),

        [
            safePage,
            safeTotalPages,
        ]
    );


    // =====================================================
    // NAVIGATION PERMISSIONS
    // =====================================================

    const canNavigate =

        !loading &&

        typeof onPageChange === "function";


    const canGoPrevious =

        safePage > 1 &&

        (
            typeof hasPrevious === "boolean"

                ? hasPrevious

                : true
        );


    const canGoNext =

        safePage < safeTotalPages &&

        (
            typeof hasNext === "boolean"

                ? hasNext

                : true
        );


    // =====================================================
    // PAGE VALIDATION
    // =====================================================

    const isPageAllowed = (targetPage) => {
        if (
            !Number.isSafeInteger(targetPage) ||

            targetPage < 1 ||

            targetPage > safeTotalPages ||

            targetPage === safePage
        ) {
            return false;
        }

        if (
            targetPage < safePage &&

            !canGoPrevious
        ) {
            return false;
        }

        if (
            targetPage > safePage &&

            !canGoNext
        ) {
            return false;
        }

        return true;
    };


    // =====================================================
    // PAGE CHANGE
    // =====================================================

    const handlePageChange = (nextPage) => {
        if (!canNavigate) {
            return;
        }

        const targetPage = Number(nextPage);

        if (!isPageAllowed(targetPage)) {
            return;
        }

        onPageChange(targetPage);
    };


    // =====================================================
    // SINGLE PAGE
    // =====================================================

    if (safeTotalPages <= 1) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                mt-1

                flex w-full min-w-0

                flex-col items-center

                gap-2.5
            "
        >

            {/* ============================================ */}
            {/* PAGINATION NAVIGATION                        */}
            {/* ============================================ */}

            <nav
                aria-label={label}

                aria-busy={loading}

                className="
                    relative isolate

                    inline-flex w-full min-w-0

                    max-w-full

                    items-center justify-between

                    gap-1.5

                    rounded-xl

                    border border-slate-200/90

                    bg-white/95

                    p-1.5

                    shadow-[0_4px_20px_rgba(15,23,42,0.04)]

                    backdrop-blur-xl

                    sm:w-auto

                    sm:justify-center

                    dark:border-white/[0.09]

                    dark:bg-[#0e1625]/95
                "
            >

                {/* ======================================== */}
                {/* PREVIOUS PAGE                            */}
                {/* ======================================== */}

                <NavigationButton

                    direction="previous"

                    disabled={
                        !canNavigate ||
                        !canGoPrevious
                    }

                    onClick={() => {
                        handlePageChange(
                            safePage - 1
                        );
                    }}
                />


                {/* ======================================== */}
                {/* MOBILE INDICATOR                         */}
                {/* ======================================== */}

                <MobilePageIndicator

                    page={safePage}

                    totalPages={safeTotalPages}
                />


                {/* ======================================== */}
                {/* DESKTOP PAGE NUMBERS                     */}
                {/* ======================================== */}

                <div
                    className="
                        hidden min-w-0

                        flex-wrap

                        items-center justify-center

                        gap-1

                        sm:flex
                    "
                >

                    {paginationItems.map((item) => {

                        if (
                            item === ELLIPSIS_LEFT ||

                            item === ELLIPSIS_RIGHT
                        ) {
                            return (
                                <PaginationEllipsis
                                    key={item}
                                />
                            );
                        }

                        return (
                            <PageButton

                                key={item}

                                page={item}

                                active={
                                    item === safePage
                                }

                                disabled={
                                    !canNavigate ||

                                    !isPageAllowed(item)
                                }

                                onClick={
                                    handlePageChange
                                }
                            />
                        );
                    })}

                </div>


                {/* ======================================== */}
                {/* NEXT PAGE                                */}
                {/* ======================================== */}

                <NavigationButton

                    direction="next"

                    disabled={
                        !canNavigate ||
                        !canGoNext
                    }

                    onClick={() => {
                        handlePageChange(
                            safePage + 1
                        );
                    }}
                />

            </nav>


            {/* ============================================ */}
            {/* PAGE SUMMARY                                 */}
            {/* ============================================ */}

            <div
                className="
                    flex max-w-full min-w-0

                    flex-wrap items-center

                    justify-center gap-2

                    rounded-lg

                    border border-slate-200/80

                    bg-white/95

                    px-3 py-1.5

                    dark:border-white/[0.07]

                    dark:bg-[#0e1625]/95
                "
            >

                <PaginationSummary

                    page={safePage}

                    totalPages={safeTotalPages}

                    count={safeCount}
                />

                {loading && (
                    <PaginationLoading />
                )}

            </div>

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackPagination);
