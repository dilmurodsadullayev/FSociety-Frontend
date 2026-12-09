// src/components/assignments/mentor/submissions/MentorSubmissionsPagination.jsx

import React, { memo, useMemo } from "react";

import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Loader2,
} from "lucide-react";

// =========================================================
// FSOCIETY — MENTOR SUBMISSIONS PAGINATION
// =========================================================

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const BUTTON_CLASS = `
    inline-flex h-10 min-w-[40px] shrink-0
    items-center justify-center gap-1.5

    rounded-lg border px-2
    text-xs font-semibold
    tabular-nums

    border-slate-200/90
    bg-white text-slate-600

    hover:border-violet-300
    hover:bg-violet-50
    hover:text-violet-700

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:border-violet-400/25
    dark:hover:bg-violet-400/10
    dark:hover:text-violet-300

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-40

    transition-colors
    duration-150
    motion-reduce:transition-none
`;

const ACTIVE_BUTTON_CLASS = `
    !border-violet-300
    !bg-violet-100
    !text-violet-700

    dark:!border-violet-400/25
    dark:!bg-violet-400/15
    dark:!text-violet-300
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
// GENERATE VISIBLE PAGE NUMBERS
// =========================================================

export function getVisibleSubmissionPages(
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

    if (totalPages <= 5) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    const pages = new Set([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
    ]);

    if (currentPage <= 3) {
        pages.add(2);
        pages.add(3);
        pages.add(4);
    }

    if (currentPage >= totalPages - 2) {
        pages.add(totalPages - 1);
        pages.add(totalPages - 2);
        pages.add(totalPages - 3);
    }

    const sortedPages = [...pages]
        .filter(
            (page) =>
                page >= 1 &&
                page <= totalPages
        )
        .sort((first, second) => first - second);

    const result = [];

    sortedPages.forEach((page, index) => {
        const previousPage =
            sortedPages[index - 1];

        if (
            index > 0 &&
            page - previousPage > 1
        ) {
            result.push(
                `ellipsis-${previousPage}-${page}`
            );
        }

        result.push(page);
    });

    return result;
}

// =========================================================
// PAGINATION NAVIGATION BUTTON
// =========================================================

const PaginationButton = memo(
    function PaginationButton({
        Icon,
        label,
        disabled = false,
        onClick,
        className = "",
    }) {
        return (
            <button
                type="button"
                aria-label={label}
                title={label}
                disabled={
                    disabled ||
                    typeof onClick !== "function"
                }
                onClick={onClick}
                className={`
                    ${BUTTON_CLASS}
                    ${className}
                `}
            >
                <Icon
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        );
    }
);

// =========================================================
// INDIVIDUAL PAGE NUMBER
// =========================================================

const PageNumberButton = memo(
    function PageNumberButton({
        page,
        active,
        disabled,
        onChange,
    }) {
        return (
            <button
                type="button"
                aria-label={`${page}-sahifaga o‘tish`}
                aria-current={active ? "page" : undefined}
                disabled={disabled}
                onClick={() => {
                    if (!active && !disabled) {
                        onChange(page);
                    }
                }}
                className={`
                    ${BUTTON_CLASS}

                    ${active
                        ? ACTIVE_BUTTON_CLASS
                        : ""}
                `}
            >
                {formatNumber(page)}
            </button>
        );
    }
);

// =========================================================
// PAGE ELLIPSIS
// =========================================================

const PageEllipsis = memo(function PageEllipsis() {
    return (
        <span
            aria-hidden="true"
            className="
                flex h-10 w-5 shrink-0
                items-center justify-center

                text-xs font-semibold
                text-slate-400
            "
        >
            ...
        </span>
    );
});

// =========================================================
// VISIBLE RESULT RANGE
// =========================================================

const PaginationInformation = memo(
    function PaginationInformation({
        page,
        pageSize,
        count,
        loading,
    }) {
        const firstItem =
            count === 0
                ? 0
                : (page - 1) * pageSize + 1;

        const lastItem = Math.min(
            page * pageSize,
            count
        );

        const hasValidRange =
            count > 0 &&
            firstItem <= lastItem;

        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-center
                    gap-x-2 gap-y-1

                    text-center
                    sm:justify-start sm:text-left
                "
            >
                <p
                    className={`
                        min-w-0 break-words
                        text-[11px]
                        tabular-nums

                        ${MUTED_CLASS}
                    `}
                >
                    {hasValidRange && (
                        <>
                            <span
                                className="
                                    font-bold
                                    text-slate-800
                                    dark:text-slate-200
                                "
                            >
                                {formatNumber(firstItem)}
                                {"–"}
                                {formatNumber(lastItem)}
                            </span>

                            {" / "}
                        </>
                    )}

                    {formatNumber(count)} ta yechim
                </p>

                {loading && (
                    <Loader2
                        size={14}
                        aria-hidden="true"
                        className="
                            shrink-0
                            text-violet-500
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
        page,
        totalPages,
    }) {
        return (
            <div
                aria-live="polite"
                aria-label={`${page}-sahifa, jami ${totalPages} sahifa`}
                className="
                    flex h-10 min-w-[64px]
                    items-center justify-center

                    rounded-lg border
                    border-violet-200/90
                    bg-violet-50
                    px-3 py-2

                    font-mono text-xs
                    font-bold tabular-nums
                    text-violet-700

                    dark:border-violet-400/15
                    dark:bg-violet-400/10
                    dark:text-violet-300

                    md:hidden
                "
            >
                {formatNumber(page)}
                {" / "}
                {formatNumber(totalPages)}
            </div>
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
                    hidden min-w-0
                    flex-wrap items-center
                    justify-center gap-1.5

                    md:flex
                "
            >
                {pages.map((item) =>
                    typeof item === "number" ? (
                        <PageNumberButton
                            key={item}
                            page={item}
                            active={currentPage === item}
                            disabled={disabled}
                            onChange={onChange}
                        />
                    ) : (
                        <PageEllipsis key={item} />
                    )
                )}
            </div>
        );
    }
);

// =========================================================
// MAIN RESPONSIVE PAGINATION
// =========================================================

function MentorSubmissionsPagination({
    page = 1,
    pageSize = 10,
    count = null,

    hasNextPage,
    hasPreviousPage,

    loading = false,
    disabled = false,
    onPageChange,

    className = "",
}) {
    // =====================================================
    // VALIDATE PAGINATION DATA
    // =====================================================

    const validPage =
        isPositiveInteger(page);

    const validPageSize =
        isPositiveInteger(pageSize);

    const validCount =
        isValidCount(count);

    const validPagination =
        validPage &&
        validPageSize &&
        validCount;

    const totalPages = validPagination
        ? Math.max(
            1,
            Math.ceil(count / pageSize)
        )
        : 1;

    // =====================================================
    // SERVER PAGINATION FLAGS
    // =====================================================

    const canGoPrevious =
        validPagination &&
        page > 1 &&
        (
            typeof hasPreviousPage === "boolean"
                ? hasPreviousPage
                : true
        );

    const canGoNext =
        validPagination &&
        page < totalPages &&
        (
            typeof hasNextPage === "boolean"
                ? hasNextPage
                : true
        );

    const unavailable =
        disabled ||
        loading ||
        typeof onPageChange !== "function";

    // =====================================================
    // VISIBLE PAGE WINDOW
    // =====================================================

    const visiblePages = useMemo(
        () =>
            getVisibleSubmissionPages(
                page,
                totalPages
            ),
        [
            page,
            totalPages,
        ]
    );

    // =====================================================
    // NAVIGATION HANDLER
    // =====================================================

    const handlePageChange = (nextPage) => {
        if (
            unavailable ||
            !validPagination ||
            !isPositiveInteger(nextPage) ||
            nextPage > totalPages ||
            nextPage === page
        ) {
            return;
        }

        if (
            nextPage > page &&
            !canGoNext
        ) {
            return;
        }

        if (
            nextPage < page &&
            !canGoPrevious
        ) {
            return;
        }

        onPageChange(nextPage);
    };

    // =====================================================
    // HIDE UNNECESSARY PAGINATION
    // =====================================================

    if (
        !validPagination ||
        page > totalPages ||
        totalPages <= 1
    ) {
        return null;
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <nav
            aria-label="Yechimlar sahifalari"
            aria-busy={loading}
            className={`
                w-full min-w-0
                rounded-xl border
                p-2.5 shadow-sm

                border-slate-200/90
                bg-white/95

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95

                sm:p-3

                ${className}
            `}
        >
            <div
                className="
                    flex min-w-0 flex-col
                    items-center gap-2.5

                    xl:flex-row
                    xl:justify-between
                "
            >
                {/* RESULT RANGE */}

                <PaginationInformation
                    page={page}
                    pageSize={pageSize}
                    count={count}
                    loading={loading}
                />

                {/* PAGINATION CONTROLS */}

                <div
                    className="
                        flex min-w-0 max-w-full
                        flex-wrap items-center
                        justify-center gap-1.5
                    "
                >
                    {/* FIRST PAGE */}

                    <PaginationButton
                        Icon={ChevronsLeft}
                        label="Birinchi sahifaga o‘tish"
                        disabled={
                            unavailable ||
                            !canGoPrevious
                        }
                        onClick={() =>
                            handlePageChange(1)
                        }
                        className="hidden sm:inline-flex"
                    />

                    {/* PREVIOUS PAGE */}

                    <PaginationButton
                        Icon={ChevronLeft}
                        label="Oldingi sahifa"
                        disabled={
                            unavailable ||
                            !canGoPrevious
                        }
                        onClick={() =>
                            handlePageChange(page - 1)
                        }
                    />

                    {/* MOBILE PAGE NUMBER */}

                    <MobilePageIndicator
                        page={page}
                        totalPages={totalPages}
                    />

                    {/* DESKTOP PAGE NUMBERS */}

                    <DesktopPageNumbers
                        pages={visiblePages}
                        currentPage={page}
                        disabled={unavailable}
                        onChange={handlePageChange}
                    />

                    {/* NEXT PAGE */}

                    <PaginationButton
                        Icon={ChevronRight}
                        label="Keyingi sahifa"
                        disabled={
                            unavailable ||
                            !canGoNext
                        }
                        onClick={() =>
                            handlePageChange(page + 1)
                        }
                    />

                    {/* LAST PAGE */}

                    <PaginationButton
                        Icon={ChevronsRight}
                        label="Oxirgi sahifaga o‘tish"
                        disabled={
                            unavailable ||
                            !canGoNext
                        }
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

export default memo(MentorSubmissionsPagination);