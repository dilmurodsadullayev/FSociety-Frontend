// src/components/fcoin/transactions/FCoinTransactionPanel.jsx

import React, { memo, useId } from "react";

import {
    ArrowDownLeft,
    ArrowUpRight,
    History,
    Layers3,
    Loader2,
    ShieldCheck,
} from "lucide-react";

import {
    FCOIN_HISTORY_FILTER,
    FCOIN_TONES,
} from "../fcoinConfig";

import FCoinTransactionRow from "./FCoinTransactionRow";

import FCoinTransactionFilters, {
    DEFAULT_FCOIN_FILTER,
    DEFAULT_FCOIN_PAGE_SIZE,
    normalizeFCoinFilter,
    normalizeFCoinPageSize,
} from "./FCoinTransactionFilters";

import FCoinTransactionPagination
    from "./FCoinTransactionPagination";

import FCoinTransactionState, {
    FCOIN_REQUEST_STATUS,
} from "./FCoinTransactionState";

// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    relative isolate w-full min-w-0
    overflow-hidden rounded-xl border
    border-slate-200/90 bg-white/95
    shadow-sm

    dark:border-white/[0.08]
    dark:bg-[#141c28]/95
`;

const DIVIDER_CLASS = `
    border-slate-200/80
    dark:border-white/[0.07]
`;

const MUTED_CLASS = `
    text-slate-500 dark:text-slate-400
`;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

// =========================================================
// FILTER HEADER CONFIGURATION
// =========================================================

const HEADER_CONFIG = Object.freeze({
    [FCOIN_HISTORY_FILTER.ALL]: {
        Icon: History,
        title: "FCoin tarixi",
        description: "Hamyoningizdagi barcha harakatlar",
        tone: "amber",
    },

    [FCOIN_HISTORY_FILTER.EARN]: {
        Icon: ArrowDownLeft,
        title: "FCoin kirimlari",
        description: "Hisobingizga qo‘shilgan FCoinlar",
        tone: "emerald",
    },

    [FCOIN_HISTORY_FILTER.SPEND]: {
        Icon: ArrowUpRight,
        title: "FCoin chiqimlari",
        description: "Hisobingizdan sarflangan FCoinlar",
        tone: "rose",
    },
});

// =========================================================
// VALIDATION HELPERS
// =========================================================

const isRecord = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

const isPositiveInteger = (value) =>
    Number.isSafeInteger(value) && value > 0;

const getTransactionId = (item) => {
    if (!isRecord(item)) {
        return null;
    }

    const id = item.id;

    if (isPositiveInteger(id)) {
        return String(id);
    }

    if (
        typeof id === "string" &&
        /^[1-9]\d*$/.test(id)
    ) {
        return id;
    }

    return null;
};

function isValidTransactionList(items) {
    if (!Array.isArray(items)) {
        return false;
    }

    const ids = new Set();

    for (const item of items) {
        const id = getTransactionId(item);

        if (!id || ids.has(id)) {
            return false;
        }

        ids.add(id);
    }

    return true;
}

// =========================================================
// VALIDATE SUCCESSFUL RESPONSE
// =========================================================

function isValidTransactionResult({
    items,
    count,
    currentPage,
    totalPages,
    pageSize,
}) {
    if (
        !isValidTransactionList(items) ||
        !isValidCount(count) ||
        !isPositiveInteger(currentPage) ||
        !isValidCount(totalPages) ||
        !isPositiveInteger(pageSize)
    ) {
        return false;
    }

    if (
        items.length > count ||
        items.length > pageSize
    ) {
        return false;
    }

    if (
        count === 0 &&
        items.length !== 0
    ) {
        return false;
    }

    if (count > 0 && totalPages === 0) {
        return false;
    }

    return true;
}

// =========================================================
// HISTORY RESULT COUNT
// =========================================================

const TransactionResultCount = memo(
    function TransactionResultCount({
        count,
        loading,
        ready,
    }) {
        if (loading) {
            return (
                <span
                    role="status"
                    className="
                        inline-flex shrink-0
                        items-center gap-1.5
                        text-[10px] font-medium
                        text-amber-600
                        dark:text-amber-400
                    "
                >
                    <Loader2
                        size={13}
                        aria-hidden="true"
                        className="
                            shrink-0
                            motion-safe:animate-spin
                        "
                    />

                    <span className="hidden sm:inline">
                        Yuklanmoqda
                    </span>
                </span>
            );
        }

        if (!ready || !isValidCount(count)) {
            return null;
        }

        return (
            <span
                aria-live="polite"
                className="
                    inline-flex shrink-0
                    items-center gap-1
                    rounded-md border
                    border-amber-500/15
                    bg-amber-500/[0.07]
                    px-2 py-1

                    text-[10px] font-semibold
                    tabular-nums text-amber-700
                    dark:text-amber-300
                "
            >
                <Layers3
                    size={12}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="shrink-0"
                />

                {NUMBER_FORMATTER.format(count)} ta
            </span>
        );
    }
);

// =========================================================
// HISTORY PANEL HEADER
// =========================================================

const TransactionPanelHeader = memo(
    function TransactionPanelHeader({
        titleId,
        filter,
        count,
        loading,
        ready,
    }) {
        const config =
            HEADER_CONFIG[filter] ||
            HEADER_CONFIG[FCOIN_HISTORY_FILTER.ALL];

        const Icon = config.Icon;

        return (
            <header
                className={`
                    flex min-w-0 items-center
                    justify-between gap-2.5
                    border-b px-3 py-3
                    sm:px-4
                    ${DIVIDER_CLASS}
                `}
            >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div
                        className={`
                            flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-lg border

                            ${FCOIN_TONES[config.tone] ||
                                FCOIN_TONES.neutral}
                        `}
                    >
                        <Icon
                            size={19}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2
                            id={titleId}
                            className="
                                break-words
                                text-sm font-bold
                                leading-snug
                                text-slate-900

                                sm:text-base
                                dark:text-slate-100
                            "
                        >
                            {config.title}
                        </h2>

                        <p
                            className={`
                                mt-0.5 break-words
                                text-[11px] leading-relaxed
                                ${MUTED_CLASS}
                            `}
                        >
                            {config.description}
                        </p>
                    </div>
                </div>

                <TransactionResultCount
                    count={count}
                    loading={loading}
                    ready={ready}
                />
            </header>
        );
    }
);

// =========================================================
// TRANSACTION LIST
// =========================================================

const TransactionList = memo(function TransactionList({
    items,
}) {
    return (
        <div
            role="list"
            aria-label="FCoin tranzaksiyalari"
            className="
                w-full min-w-0
                divide-y divide-slate-200/80
                dark:divide-white/[0.07]
            "
        >
            {items.map((item) => (
                <div
                    key={getTransactionId(item)}
                    role="listitem"
                    className="min-w-0"
                >
                    <FCoinTransactionRow
                        item={item}
                    />
                </div>
            ))}
        </div>
    );
});

// =========================================================
// OPTIONAL HISTORY FOOTER
// =========================================================

const TransactionPanelFooter = memo(
    function TransactionPanelFooter() {
        return (
            <footer
                className={`
                    flex min-w-0 items-start gap-1.5
                    border-t px-3 py-2
                    bg-slate-50/70

                    dark:bg-[#101720]

                    ${DIVIDER_CLASS}
                `}
            >
                <ShieldCheck
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        mt-0.5 shrink-0
                        text-emerald-600
                        dark:text-emerald-400
                    "
                />

                <p
                    className={`
                        min-w-0 break-words
                        text-[10px] leading-relaxed
                        ${MUTED_CLASS}
                    `}
                >
                    Bu tarix sizning shaxsiy FCoin
                    tranzaksiyalaringizni aks ettiradi.
                </p>
            </footer>
        );
    }
);

// =========================================================
// MAIN FCOIN TRANSACTION PANEL
// =========================================================

function FCoinTransactionPanel({
    items = [],
    count = null,

    status = FCOIN_REQUEST_STATUS.IDLE,
    error = null,

    filter = DEFAULT_FCOIN_FILTER,
    pageSize = DEFAULT_FCOIN_PAGE_SIZE,

    currentPage = 1,
    totalPages = 0,

    canGoPrevious,
    canGoNext,

    counts = null,
    disabled = false,

    directionFilteringEnabled = false,
    showFooter = true,

    onFilterChange,
    onPageSizeChange,
    onPageChange,

    onRefresh,
    onReset,

    className = "",
}) {
    const titleId = useId();

    // =====================================================
    // NORMALIZE CONTROLLED VALUES
    // =====================================================

    const activeFilter = directionFilteringEnabled
        ? normalizeFCoinFilter(filter)
        : DEFAULT_FCOIN_FILTER;

    const activePageSize =
        normalizeFCoinPageSize(pageSize);

    // =====================================================
    // REQUEST STATE
    // =====================================================

    const validStatus =
        Object.values(FCOIN_REQUEST_STATUS)
            .includes(status);

    const requestedSuccess =
        status === FCOIN_REQUEST_STATUS.SUCCESS;

    const invalidResult =
        requestedSuccess &&
        !isValidTransactionResult({
            items,
            count,
            currentPage,
            totalPages,
            pageSize: activePageSize,
        });

    const effectiveStatus =
        !validStatus || invalidResult
            ? FCOIN_REQUEST_STATUS.ERROR
            : status;

    const loading =
        effectiveStatus === FCOIN_REQUEST_STATUS.IDLE ||
        effectiveStatus === FCOIN_REQUEST_STATUS.LOADING;

    const ready =
        effectiveStatus === FCOIN_REQUEST_STATUS.SUCCESS;

    const hasItems =
        ready && items.length > 0;

    const empty =
        ready && items.length === 0;

    const unavailable =
        disabled || loading;

    // =====================================================
    // CONFIRMED FILTER COUNTS
    //
    // Never calculate total filter counts
    // from the currently visible page.
    // =====================================================

    const filterCounts = ready
        ? {
            ...(isRecord(counts) ? counts : {}),
            [activeFilter]: count,
        }
        : null;

    // =====================================================
    // ACTION VALIDATION
    // =====================================================

    const canReset =
        !unavailable &&
        typeof onReset === "function";

    const canRefresh =
        !unavailable &&
        typeof onRefresh === "function";

    const canGoFirst =
        !unavailable &&
        currentPage > 1 &&
        typeof onPageChange === "function";

    const handleFirstPage = () => {
        if (canGoFirst) {
            onPageChange(1);
        }
    };

    // =====================================================
    // LOADING SKELETON COUNT
    // =====================================================

    const skeletonCount = Math.min(
        activePageSize,
        10
    );

    // =====================================================
    // ERROR INFORMATION
    // =====================================================

    const effectiveError =
        invalidResult || !validStatus
            ? null
            : error;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-labelledby={titleId}
            aria-busy={loading}
            className={`${PANEL_CLASS} ${className}`}
        >
            {/* HISTORY HEADER */}

            <TransactionPanelHeader
                titleId={titleId}
                filter={activeFilter}
                count={count}
                loading={loading}
                ready={ready}
            />

            {/* DIRECTION FILTERS AND PAGE SIZE */}

            <FCoinTransactionFilters
                value={activeFilter}
                pageSize={activePageSize}
                counts={filterCounts}
                loading={loading}
                disabled={disabled}
                directionFilteringEnabled={
                    directionFilteringEnabled
                }
                onChange={onFilterChange}
                onPageSizeChange={onPageSizeChange}
            />

            {/* LOADING / EMPTY / ERROR */}

            {!hasItems && (
                <FCoinTransactionState
                    status={effectiveStatus}
                    error={effectiveError}
                    empty={empty}
                    filter={activeFilter}
                    currentPage={currentPage}
                    skeletonCount={skeletonCount}
                    disabled={disabled}
                    onRetry={
                        canRefresh
                            ? onRefresh
                            : undefined
                    }
                    onReset={
                        canReset
                            ? onReset
                            : undefined
                    }
                    onFirstPage={
                        canGoFirst
                            ? handleFirstPage
                            : undefined
                    }
                />
            )}

            {/* SUCCESSFUL TRANSACTION LIST */}

            {hasItems && (
                <TransactionList
                    items={items}
                />
            )}

            {/* SERVER-SIDE PAGINATION */}

            {hasItems && (
                <FCoinTransactionPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={activePageSize}
                    count={count}
                    visibleCount={items.length}
                    canGoPrevious={canGoPrevious}
                    canGoNext={canGoNext}
                    disabled={unavailable}
                    onPageChange={onPageChange}
                />
            )}

            {/* OPTIONAL PRIVACY INFORMATION */}

            {ready && hasItems && showFooter && (
                <TransactionPanelFooter />
            )}
        </section>
    );
}

export default memo(FCoinTransactionPanel);