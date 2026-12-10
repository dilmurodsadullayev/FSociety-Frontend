// src/components/fcoin/transactions/FCoinTransactionPagination.jsx

import React, { memo, useMemo } from "react";

import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Loader2,
} from "lucide-react";

// =========================================================
// SHARED CONFIGURATION
// =========================================================

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const BUTTON_CLASS = `
    inline-flex h-8 min-w-[32px] shrink-0
    items-center justify-center
    rounded-md border px-1.5

    border-slate-200/80
    bg-white text-slate-600
    text-[11px] font-semibold tabular-nums

    hover:border-amber-300
    hover:bg-amber-50
    hover:text-amber-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:border-amber-400/20
    dark:hover:bg-amber-400/10
    dark:hover:text-amber-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    transition-colors
    motion-reduce:transition-none
`;

const ACTIVE_BUTTON_CLASS = `
    !border-amber-500/25
    !bg-amber-500/10
    !text-amber-700

    dark:!border-amber-400/25
    dark:!bg-amber-400/10
    dark:!text-amber-300
`;

// =========================================================
// VALIDATION HELPERS
// =========================================================

const isPositiveInteger = (value) =>
    Number.isSafeInteger(value) && value > 0;

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const formatNumber = (value) =>
    NUMBER_FORMATTER.format(value);

// =========================================================
// VISIBLE PAGE NUMBERS
// =========================================================

export function getVisibleTransactionPages(
    currentPage,
    totalPages
) {
    if (
        !isPositiveInteger(currentPage) ||
        !isPositiveInteger(totalPages) ||
        currentPage > totalPages
    ) {
        return [];
    }

    if (totalPages <= 7) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    if (currentPage <= 4) {
        return [
            1,
            2,
            3,
            4,
            5,
            "end-ellipsis",
            totalPages,
        ];
    }

    if (currentPage >= totalPages - 3) {
        return [
            1,
            "start-ellipsis",
            totalPages - 4,
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }

    return [
        1,
        "start-ellipsis",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "end-ellipsis",
        totalPages,
    ];
}

// =========================================================
// RESULT RANGE
// =========================================================

export function getTransactionRange({
    count,
    currentPage,
    pageSize,
    visibleCount,
}) {
    if (
        !isValidCount(count) ||
        !isPositiveInteger(currentPage) ||
        !isPositiveInteger(pageSize) ||
        count === 0
    ) {
        return { start: 0, end: 0 };
    }

    const offset = (currentPage - 1) * pageSize;

    if (
        !Number.isSafeInteger(offset) ||
        offset >= count
    ) {
        return { start: 0, end: 0 };
    }

    const available = Math.min(
        pageSize,
        count - offset
    );

    const actualCount = isValidCount(visibleCount)
        ? Math.min(visibleCount, available)
        : available;

    if (actualCount === 0) {
        return { start: 0, end: 0 };
    }

    return {
        start: offset + 1,
        end: offset + actualCount,
    };
}

// =========================================================
// PAGINATION ARROW BUTTON
// =========================================================

const PaginationArrow = memo(function PaginationArrow({
    Icon,
    label,
    disabled,
    onClick,
    className = "",
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={
                disabled ||
                typeof onClick !== "function"
            }
            onClick={onClick}
            className={`${BUTTON_CLASS} ${className}`}
        >
            <Icon
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
            />
        </button>
    );
});

// =========================================================
// PAGE NUMBER BUTTON
// =========================================================

const PageNumberButton = memo(function PageNumberButton({
    page,
    active,
    disabled,
    onChange,
}) {
    return (
        <button
            type="button"
            aria-label={`${page}-sahifa`}
            aria-current={active ? "page" : undefined}
            disabled={disabled}
            onClick={() => {
                if (!active && !disabled) {
                    onChange(page);
                }
            }}
            className={`
                ${BUTTON_CLASS}
                ${active ? ACTIVE_BUTTON_CLASS : ""}
            `}
        >
            {formatNumber(page)}
        </button>
    );
});

// =========================================================
// PAGE ELLIPSIS
// =========================================================

const PageEllipsis = memo(function PageEllipsis() {
    return (
        <span
            aria-hidden="true"
            className="
                flex h-8 w-4 shrink-0
                items-center justify-center
                text-xs text-slate-400
            "
        >
            …
        </span>
    );
});

// =========================================================
// PAGINATION RESULT INFORMATION
// =========================================================

const PaginationInformation = memo(
    function PaginationInformation({
        count,
        range,
        loading,
    }) {
        const hasRange =
            range.start > 0 &&
            range.end >= range.start;

        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-center gap-1.5
                    text-center
                    sm:justify-start sm:text-left
                "
            >
                <p
                    className="
                        break-words text-[11px]
                        tabular-nums text-slate-500
                        dark:text-slate-400
                    "
                >
                    {hasRange && (
                        <>
                            <span
                                className="
                                    font-bold text-slate-800
                                    dark:text-slate-200
                                "
                            >
                                {formatNumber(range.start)}
                                {"–"}
                                {formatNumber(range.end)}
                            </span>

                            {" / "}
                        </>
                    )}

                    {formatNumber(count)} ta tranzaksiya
                </p>

                {loading && (
                    <Loader2
                        size={13}
                        aria-hidden="true"
                        className="
                            shrink-0 text-amber-500
                            motion-safe:animate-spin
                        "
                    />
                )}
            </div>
        );
    }
);

// =========================================================
// MOBILE PAGE INDICATOR
// =========================================================

const MobilePageIndicator = memo(
    function MobilePageIndicator({
        currentPage,
        totalPages,
    }) {
        return (
            <span
                aria-label={
                    `${currentPage}-sahifa, jami ${totalPages}`
                }
                className="
                    inline-flex h-8 min-w-[58px]
                    items-center justify-center
                    rounded-md border px-2

                    border-amber-500/15
                    bg-amber-500/10
                    text-[11px] font-bold tabular-nums
                    text-amber-700
                    dark:text-amber-300

                    lg:hidden
                "
            >
                {formatNumber(currentPage)}

                {" / "}

                {formatNumber(totalPages)}
            </span>
        );
    }
);

// =========================================================
// DESKTOP PAGE NUMBERS
// =========================================================

const DesktopPageNumbers = memo(
    function DesktopPageNumbers({
        pages,
        currentPage,
        disabled,
        onChange,
    }) {
        return (
            <div
                className="
                    hidden min-w-0 flex-wrap
                    items-center justify-center gap-1
                    lg:flex
                "
            >
                {pages.map((item) => (
                    typeof item === "number" ? (
                        <PageNumberButton
                            key={item}
                            page={item}
                            active={item === currentPage}
                            disabled={disabled}
                            onChange={onChange}
                        />
                    ) : (
                        <PageEllipsis key={item} />
                    )
                ))}
            </div>
        );
    }
);

// =========================================================
// MAIN TRANSACTION PAGINATION
// =========================================================

function FCoinTransactionPagination({
    currentPage = 1,
    totalPages = 0,
    pageSize = 10,
    count = 0,
    visibleCount,

    canGoPrevious,
    canGoNext,

    loading = false,
    disabled = false,

    onPageChange,

    className = "",
}) {
    const validPagination =
        isPositiveInteger(currentPage) &&
        isPositiveInteger(totalPages) &&
        isPositiveInteger(pageSize) &&
        isValidCount(count) &&
        currentPage <= totalPages &&
        count > 0;

    const hasPrevious =
        validPagination &&
        currentPage > 1 &&
        canGoPrevious !== false;

    const hasNext =
        validPagination &&
        currentPage < totalPages &&
        canGoNext !== false;

    const unavailable =
        disabled ||
        loading ||
        typeof onPageChange !== "function";

    const pages = useMemo(
        () => getVisibleTransactionPages(
            currentPage,
            totalPages
        ),
        [currentPage, totalPages]
    );

    const range = getTransactionRange({
        count,
        currentPage,
        pageSize,
        visibleCount,
    });

    const handlePageChange = (nextPage) => {
        if (
            unavailable ||
            !validPagination ||
            !isPositiveInteger(nextPage) ||
            nextPage > totalPages ||
            nextPage === currentPage
        ) {
            return;
        }

        if (nextPage < currentPage && !hasPrevious) {
            return;
        }

        if (nextPage > currentPage && !hasNext) {
            return;
        }

        onPageChange(nextPage);
    };

    // No unnecessary pagination for a single page.

    if (!validPagination || totalPages <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="FCoin tarixi sahifalari"
            aria-busy={loading}
            className={`
                w-full min-w-0
                border-t px-3 py-2.5

                border-slate-200/80
                bg-slate-50/70

                dark:border-white/[0.07]
                dark:bg-[#101720]

                ${className}
            `}
        >
            <div
                className="
                    flex min-w-0 flex-col
                    items-center justify-between gap-2

                    sm:flex-row sm:flex-wrap
                "
            >
                {/* Visible transaction range */}

                <PaginationInformation
                    count={count}
                    range={range}
                    loading={loading}
                />

                {/* Page navigation */}

                <div
                    className="
                        flex min-w-0 max-w-full
                        flex-wrap items-center
                        justify-center gap-1
                    "
                >
                    {/* First page */}

                    <PaginationArrow
                        Icon={ChevronsLeft}
                        label="Birinchi sahifa"
                        disabled={unavailable || !hasPrevious}
                        onClick={() => handlePageChange(1)}
                        className="hidden sm:inline-flex"
                    />

                    {/* Previous page */}

                    <PaginationArrow
                        Icon={ChevronLeft}
                        label="Oldingi sahifa"
                        disabled={unavailable || !hasPrevious}
                        onClick={() =>
                            handlePageChange(currentPage - 1)
                        }
                    />

                    {/* Mobile and tablet */}

                    <MobilePageIndicator
                        currentPage={currentPage}
                        totalPages={totalPages}
                    />

                    {/* Desktop page numbers */}

                    <DesktopPageNumbers
                        pages={pages}
                        currentPage={currentPage}
                        disabled={unavailable}
                        onChange={handlePageChange}
                    />

                    {/* Next page */}

                    <PaginationArrow
                        Icon={ChevronRight}
                        label="Keyingi sahifa"
                        disabled={unavailable || !hasNext}
                        onClick={() =>
                            handlePageChange(currentPage + 1)
                        }
                    />

                    {/* Last page */}

                    <PaginationArrow
                        Icon={ChevronsRight}
                        label="Oxirgi sahifa"
                        disabled={unavailable || !hasNext}
                        onClick={() =>
                            handlePageChange(totalPages)
                        }
                        className="hidden sm:inline-flex"
                    />
                </div>
            </div>
        </nav>
    );
}

export default memo(FCoinTransactionPagination);