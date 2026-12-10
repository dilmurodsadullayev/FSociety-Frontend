// src/components/fcoin/transactions/FCoinTransactionFilters.jsx

import React, { memo } from "react";

import {
    ArrowDownLeft,
    ArrowUpRight,
    ChevronDown,
    Layers3,
    ListFilter,
} from "lucide-react";

import {
    FCOIN_HISTORY_FILTER,
    FCOIN_HISTORY_FILTERS,
} from "../fcoinConfig";

// =========================================================
// FILTER CONFIGURATION
// =========================================================

export const FCOIN_PAGE_SIZE_OPTIONS = Object.freeze([
    10,
    15,
    25,
    50,
]);

export const DEFAULT_FCOIN_PAGE_SIZE = 10;

export const DEFAULT_FCOIN_FILTER =
    FCOIN_HISTORY_FILTER.ALL;

const FILTER_CONFIG = Object.freeze({
    [FCOIN_HISTORY_FILTER.ALL]: {
        Icon: Layers3,
        activeClass: `
            border-amber-500/20
            bg-amber-500/10 text-amber-700
            dark:text-amber-300
        `,
        iconClass: "text-amber-600 dark:text-amber-400",
    },
    [FCOIN_HISTORY_FILTER.EARN]: {
        Icon: ArrowDownLeft,
        activeClass: `
            border-emerald-500/20
            bg-emerald-500/10 text-emerald-700
            dark:text-emerald-300
        `,
        iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    [FCOIN_HISTORY_FILTER.SPEND]: {
        Icon: ArrowUpRight,
        activeClass: `
            border-rose-500/20
            bg-rose-500/10 text-rose-700
            dark:text-rose-300
        `,
        iconClass: "text-rose-600 dark:text-rose-400",
    },
});

// =========================================================
// SHARED STYLES
// =========================================================

const FOCUS_CLASS = `
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-amber-500
    focus-visible:ring-inset
`;

const FILTER_BUTTON_CLASS = `
    inline-flex min-h-[36px] min-w-0
    items-center justify-center gap-1.5
    rounded-md border px-2.5 py-1.5
    text-xs font-semibold leading-tight

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    motion-reduce:transition-none

    ${FOCUS_CLASS}
`;

const INACTIVE_FILTER_CLASS = `
    border-transparent
    text-slate-600
    hover:bg-slate-100
    hover:text-slate-900

    dark:text-slate-400
    dark:hover:bg-white/[0.05]
    dark:hover:text-slate-100
`;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

// =========================================================
// VALIDATION HELPERS
// =========================================================

export const isValidFCoinFilter = (value) =>
    FCOIN_HISTORY_FILTERS.some(
        (filter) => filter.value === value
    );

export const normalizeFCoinFilter = (value) =>
    isValidFCoinFilter(value)
        ? value
        : DEFAULT_FCOIN_FILTER;

export const isValidFCoinPageSize = (value) =>
    Number.isSafeInteger(value) &&
    FCOIN_PAGE_SIZE_OPTIONS.includes(value);

export const normalizeFCoinPageSize = (value) =>
    isValidFCoinPageSize(value)
        ? value
        : DEFAULT_FCOIN_PAGE_SIZE;

const isValidCount = (value) =>
    Number.isSafeInteger(value) && value >= 0;

// =========================================================
// OPTIONAL FILTER COUNT
// =========================================================

const FilterCount = memo(function FilterCount({
    count,
    active,
}) {
    if (!isValidCount(count)) {
        return null;
    }

    return (
        <span
            className={`
                inline-flex min-h-[17px]
                min-w-[18px] shrink-0
                items-center justify-center
                rounded px-1 py-0.5
                text-[9px] font-bold
                leading-none tabular-nums

                ${active
                    ? "bg-black/[0.05] dark:bg-white/[0.08]"
                    : `
                        bg-slate-100 text-slate-500
                        dark:bg-white/[0.05]
                        dark:text-slate-400
                    `}
            `}
        >
            {NUMBER_FORMATTER.format(count)}
        </span>
    );
});

// =========================================================
// TRANSACTION FILTER BUTTON
// =========================================================

const TransactionFilterButton = memo(
    function TransactionFilterButton({
        filter,
        active,
        count,
        disabled,
        unavailable,
        onChange,
    }) {
        const config = FILTER_CONFIG[filter.value];

        if (!config) {
            return null;
        }

        const Icon = config.Icon;

        const isDisabled =
            disabled ||
            unavailable ||
            typeof onChange !== "function";

        const accessibleLabel = isValidCount(count)
            ? `${filter.label}, ${count} ta tranzaksiya`
            : filter.label;

        const handleClick = () => {
            if (!active && !isDisabled) {
                onChange(filter.value);
            }
        };

        return (
            <button
                type="button"
                aria-pressed={active}
                aria-label={accessibleLabel}
                title={
                    unavailable
                        ? "Server filteri hali ulanmagan"
                        : accessibleLabel
                }
                disabled={isDisabled}
                onClick={handleClick}
                className={`
                    ${FILTER_BUTTON_CLASS}
                    ${active
                        ? config.activeClass
                        : INACTIVE_FILTER_CLASS}
                `}
            >
                <Icon
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`shrink-0 ${config.iconClass}`}
                />

                <span className="min-w-0 break-words">
                    {filter.label}
                </span>

                <FilterCount
                    count={count}
                    active={active}
                />
            </button>
        );
    }
);

// =========================================================
// DIRECTION FILTER GROUP
// =========================================================

const TransactionDirectionFilters = memo(
    function TransactionDirectionFilters({
        value,
        counts,
        disabled,
        directionFilteringEnabled,
        onChange,
    }) {
        return (
            <div
                role="group"
                aria-label="Tranzaksiya turini tanlash"
                className="
                    grid min-w-0 flex-1
                    grid-cols-3 gap-1
                    rounded-lg border p-1

                    border-slate-200/80
                    bg-slate-50/80

                    sm:flex sm:flex-initial

                    dark:border-white/[0.07]
                    dark:bg-[#0e1520]
                "
            >
                {FCOIN_HISTORY_FILTERS.map((filter) => (
                    <TransactionFilterButton
                        key={filter.value}
                        filter={filter}
                        active={value === filter.value}
                        count={counts?.[filter.value]}
                        disabled={disabled}
                        unavailable={
                            !directionFilteringEnabled &&
                            filter.value !== FCOIN_HISTORY_FILTER.ALL
                        }
                        onChange={onChange}
                    />
                ))}
            </div>
        );
    }
);

// =========================================================
// PAGE SIZE SELECT
// =========================================================

const TransactionPageSizeSelect = memo(
    function TransactionPageSizeSelect({
        value,
        disabled,
        onChange,
    }) {
        const pageSize = normalizeFCoinPageSize(value);

        const unavailable =
            disabled || typeof onChange !== "function";

        const handleChange = (event) => {
            const nextValue = Number(event.target.value);

            if (
                unavailable ||
                !isValidFCoinPageSize(nextValue) ||
                nextValue === pageSize
            ) {
                return;
            }

            onChange(nextValue);
        };

        return (
            <div className="relative w-[108px] shrink-0">
                <ListFilter
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        left-2.5 top-1/2 -translate-y-1/2
                        text-slate-400
                    "
                />

                <select
                    aria-label="Bir sahifadagi tranzaksiyalar soni"
                    title="Bir sahifadagi tranzaksiyalar soni"
                    value={pageSize}
                    disabled={unavailable}
                    onChange={handleChange}
                    className={`
                        block min-h-[40px] w-full
                        appearance-none rounded-lg border

                        border-slate-200/80
                        bg-slate-50
                        py-2 pl-8 pr-7

                        cursor-pointer text-xs font-semibold
                        tabular-nums text-slate-700

                        dark:border-white/[0.08]
                        dark:bg-[#0e1520]
                        dark:text-slate-200

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        ${FOCUS_CLASS}
                    `}
                >
                    {FCOIN_PAGE_SIZE_OPTIONS.map((size) => (
                        <option
                            key={size}
                            value={size}
                            className="
                                bg-white text-slate-800
                                dark:bg-[#141c28]
                                dark:text-slate-200
                            "
                        >
                            {size} ta
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={13}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        right-2.5 top-1/2 -translate-y-1/2
                        text-slate-400
                    "
                />
            </div>
        );
    }
);

// =========================================================
// MAIN TRANSACTION FILTERS
// =========================================================

function FCoinTransactionFilters({
    value = DEFAULT_FCOIN_FILTER,
    pageSize = DEFAULT_FCOIN_PAGE_SIZE,
    counts = null,

    loading = false,
    disabled = false,

    directionFilteringEnabled = false,

    onChange,
    onPageSizeChange,

    className = "",
}) {
    const activeFilter = directionFilteringEnabled
        ? normalizeFCoinFilter(value)
        : DEFAULT_FCOIN_FILTER;

    const unavailable = disabled || loading;

    return (
        <div
            aria-label="FCoin tarixini boshqarish"
            aria-busy={loading}
            className={`
                w-full min-w-0
                border-b px-3 py-2.5

                border-slate-200/80
                dark:border-white/[0.07]

                ${className}
            `}
        >
            <div
                className="
                    flex min-w-0 flex-col gap-2
                    sm:flex-row sm:flex-wrap
                    sm:items-center sm:justify-between
                "
            >
                <TransactionDirectionFilters
                    value={activeFilter}
                    counts={counts}
                    disabled={unavailable}
                    directionFilteringEnabled={
                        directionFilteringEnabled
                    }
                    onChange={onChange}
                />

                <div
                    className="
                        flex min-w-0 items-center
                        justify-between gap-2
                        sm:justify-end
                    "
                >
                    <span
                        className="
                            text-[10px] font-medium
                            text-slate-500
                            dark:text-slate-400
                            sm:hidden
                        "
                    >
                        Sahifada ko‘rsatish
                    </span>

                    <TransactionPageSizeSelect
                        value={pageSize}
                        disabled={unavailable}
                        onChange={onPageSizeChange}
                    />
                </div>
            </div>
        </div>
    );
}

export default memo(FCoinTransactionFilters);