// src/components/assignments/mentor/submissions/MentorSubmissionToolbar.jsx

import React, { memo, useRef } from "react";

import {
    ArrowDownWideNarrow,
    ChevronDown,
    RefreshCw,
    RotateCcw,
    Search,
    X,
} from "lucide-react";

import MentorSubmissionFilters, {
    DEFAULT_SUBMISSION_QUEUE,
    normalizeSubmissionQueue,
} from "./MentorSubmissionFilters";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION TOOLBAR
// =========================================================

export const MAX_SUBMISSION_SEARCH_LENGTH = 150;

export const DEFAULT_SUBMISSION_ORDERING = "";

export const MENTOR_SUBMISSION_ORDERING = Object.freeze([
    {
        value: DEFAULT_SUBMISSION_ORDERING,
        label: "Standart tartib",
    },
    {
        value: "newest",
        label: "Eng yangilari",
    },
    {
        value: "oldest",
        label: "Eng eskilari",
    },
    {
        value: "score",
        label: "Yuqori baholar",
    },
    {
        value: "attempts",
        label: "Ko‘p urinishlar",
    },
]);

// =========================================================
// SHARED STYLES
// =========================================================

const FIELD_CLASS = `
    min-h-[42px] w-full min-w-0
    rounded-lg border
    border-slate-200/90
    bg-slate-50/80

    text-xs font-medium
    text-slate-700

    outline-none

    focus:border-violet-400
    focus:ring-2
    focus:ring-violet-500/10

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:border-white/[0.08]
    dark:bg-[#0e1520]
    dark:text-slate-200

    dark:focus:border-violet-400/40

    transition-colors
    motion-reduce:transition-none
`;

const BUTTON_CLASS = `
    inline-flex min-h-[42px] min-w-0
    items-center justify-center gap-1.5
    rounded-lg border
    border-slate-200/90
    bg-slate-50/80

    px-3 py-2
    text-xs font-semibold
    text-slate-600

    hover:border-violet-300
    hover:text-violet-700

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:border-violet-400/25
    dark:hover:bg-violet-400/[0.06]
    dark:hover:text-violet-300

    transition-colors
    motion-reduce:transition-none
`;

const ICON_BUTTON_CLASS = `
    flex h-8 w-8 shrink-0
    items-center justify-center
    rounded-md text-slate-400

    hover:bg-slate-200/60
    hover:text-slate-700

    dark:hover:bg-white/[0.06]
    dark:hover:text-slate-100

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    motion-reduce:transition-none
`;

// =========================================================
// VALIDATION HELPERS
// =========================================================

export const isValidSubmissionOrdering = (value) =>
    MENTOR_SUBMISSION_ORDERING.some(
        (option) => option.value === value
    );

export const normalizeSubmissionOrdering = (value) =>
    isValidSubmissionOrdering(value)
        ? value
        : DEFAULT_SUBMISSION_ORDERING;

export const normalizeSubmissionSearch = (value) =>
    typeof value === "string"
        ? value.slice(0, MAX_SUBMISSION_SEARCH_LENGTH)
        : "";

// =========================================================
// SUBMISSION SEARCH INPUT
// =========================================================

const SubmissionSearchInput = memo(
    function SubmissionSearchInput({
        value,
        disabled,
        onChange,
    }) {
        const inputRef = useRef(null);

        const search =
            normalizeSubmissionSearch(value);

        const unavailable =
            disabled ||
            typeof onChange !== "function";

        const handleChange = (event) => {
            if (unavailable) {
                return;
            }

            onChange(
                normalizeSubmissionSearch(
                    event.target.value
                )
            );
        };

        const handleClear = () => {
            if (unavailable) {
                return;
            }

            onChange("");

            inputRef.current?.focus({
                preventScroll: true,
            });
        };

        return (
            <div className="relative w-full min-w-0">
                <Search
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        left-3 top-1/2
                        -translate-y-1/2
                        text-slate-400
                    "
                />

                <input
                    ref={inputRef}
                    type="search"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="O‘quvchi yoki topshiriqni qidirish"
                    placeholder="O‘quvchi yoki topshiriqni qidirish..."
                    maxLength={MAX_SUBMISSION_SEARCH_LENGTH}
                    value={search}
                    disabled={unavailable}
                    onChange={handleChange}
                    className={`
                        ${FIELD_CLASS}
                        block appearance-none
                        py-2 pl-9 pr-10

                        placeholder:font-normal
                        placeholder:text-slate-400

                        [&::-webkit-search-cancel-button]:hidden
                    `}
                />

                {search.length > 0 && (
                    <button
                        type="button"
                        aria-label="Qidiruvni tozalash"
                        title="Qidiruvni tozalash"
                        disabled={unavailable}
                        onClick={handleClear}
                        className={`
                            ${ICON_BUTTON_CLASS}
                            absolute right-1 top-1/2
                            -translate-y-1/2
                        `}
                    >
                        <X
                            size={15}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>
        );
    }
);

// =========================================================
// SUBMISSION ORDERING SELECT
// =========================================================

const SubmissionOrderingSelect = memo(
    function SubmissionOrderingSelect({
        value,
        disabled,
        onChange,
    }) {
        const ordering =
            normalizeSubmissionOrdering(value);

        const unavailable =
            disabled ||
            typeof onChange !== "function";

        const handleChange = (event) => {
            if (unavailable) {
                return;
            }

            const nextValue = event.target.value;

            if (!isValidSubmissionOrdering(nextValue)) {
                return;
            }

            onChange(nextValue);
        };

        return (
            <div
                className="
                    relative w-full min-w-0
                    sm:w-[170px] sm:shrink-0
                "
            >
                <ArrowDownWideNarrow
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        left-2.5 top-1/2
                        -translate-y-1/2
                        text-violet-600
                        dark:text-violet-400
                    "
                />

                <select
                    aria-label="Yechimlarni tartiblash"
                    value={ordering}
                    disabled={unavailable}
                    onChange={handleChange}
                    className={`
                        ${FIELD_CLASS}
                        block appearance-none
                        cursor-pointer
                        py-2 pl-8 pr-8
                    `}
                >
                    {MENTOR_SUBMISSION_ORDERING.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            className="
                                bg-white text-slate-800
                                dark:bg-[#141c28]
                                dark:text-slate-200
                            "
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        right-2.5 top-1/2
                        -translate-y-1/2
                        text-slate-400
                    "
                />
            </div>
        );
    }
);

// =========================================================
// REFRESH BUTTON
// =========================================================

const SubmissionRefreshButton = memo(
    function SubmissionRefreshButton({
        loading,
        disabled,
        onClick,
    }) {
        const unavailable =
            loading ||
            disabled ||
            typeof onClick !== "function";

        return (
            <button
                type="button"
                title="Yechimlarni yangilash"
                aria-label="Yechimlarni yangilash"
                aria-busy={loading}
                disabled={unavailable}
                onClick={onClick}
                className={`
                    ${BUTTON_CLASS}
                    h-[42px] w-[42px]
                    shrink-0 !px-0
                `}
            >
                <RefreshCw
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`
                        shrink-0
                        ${loading
                            ? "motion-safe:animate-spin"
                            : ""}
                    `}
                />
            </button>
        );
    }
);

// =========================================================
// RESET FILTERS BUTTON
// =========================================================

const SubmissionResetButton = memo(
    function SubmissionResetButton({
        disabled,
        onClick,
    }) {
        return (
            <button
                type="button"
                aria-label="Barcha filterlarni tozalash"
                title="Barcha filterlarni tozalash"
                disabled={
                    disabled ||
                    typeof onClick !== "function"
                }
                onClick={onClick}
                className={`
                    ${BUTTON_CLASS}
                    h-[42px] w-[42px]
                    shrink-0 !px-0

                    hover:!border-orange-300
                    hover:!text-orange-600

                    dark:hover:!border-orange-400/20
                    dark:hover:!text-orange-400
                `}
            >
                <RotateCcw
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </button>
        );
    }
);

// =========================================================
// ACTIVE FILTER INDICATOR
// =========================================================

const ActiveFilterIndicator = memo(
    function ActiveFilterIndicator({
        count,
        disabled,
        onReset,
    }) {
        if (count < 1) {
            return null;
        }

        return (
            <div
                className="
                    flex min-w-0 flex-wrap
                    items-center justify-between
                    gap-2 border-t
                    border-slate-200/80
                    px-0.5 pt-2.5

                    dark:border-white/[0.06]
                "
            >
                <div
                    className="
                        flex min-w-0 items-center
                        gap-1.5 text-[11px]
                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    <span
                        aria-hidden="true"
                        className="
                            h-1.5 w-1.5
                            shrink-0 rounded-full
                            bg-violet-500
                        "
                    />

                    <span>
                        {count} ta faol filter
                    </span>
                </div>

                <button
                    type="button"
                    disabled={
                        disabled ||
                        typeof onReset !== "function"
                    }
                    onClick={onReset}
                    className="
                        inline-flex min-w-0
                        items-center gap-1
                        rounded px-1 py-0.5
                        text-[11px] font-semibold

                        text-violet-600
                        hover:text-violet-800

                        dark:text-violet-400
                        dark:hover:text-violet-300

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-violet-500

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        transition-colors
                        motion-reduce:transition-none
                    "
                >
                    <X
                        size={12}
                        aria-hidden="true"
                    />

                    Barchasini tozalash
                </button>
            </div>
        );
    }
);

// =========================================================
// MAIN MENTOR SUBMISSION TOOLBAR
// =========================================================

function MentorSubmissionToolbar({
    queue = DEFAULT_SUBMISSION_QUEUE,
    search = "",
    ordering = DEFAULT_SUBMISSION_ORDERING,
    counts = null,
    loading = false,
    disabled = false,

    onQueueChange,
    onSearchChange,
    onOrderingChange,
    onRefresh,
    onReset,

    className = "",
}) {
    const activeQueue =
        normalizeSubmissionQueue(queue);

    const activeSearch =
        normalizeSubmissionSearch(search);

    const activeOrdering =
        normalizeSubmissionOrdering(ordering);

    // =====================================================
    // ACTIVE FILTER COUNT
    // =====================================================

    const hasQueueFilter =
        activeQueue !== DEFAULT_SUBMISSION_QUEUE;

    const hasSearchFilter =
        Boolean(activeSearch.trim());

    const hasOrderingFilter =
        activeOrdering !== DEFAULT_SUBMISSION_ORDERING;

    const activeFilterCount =
        Number(hasQueueFilter) +
        Number(hasSearchFilter) +
        Number(hasOrderingFilter);

    const hasFilters =
        activeFilterCount > 0;

    const canReset =
        !disabled &&
        (
            typeof onReset === "function" ||
            (
                typeof onQueueChange === "function" &&
                typeof onSearchChange === "function" &&
                typeof onOrderingChange === "function"
            )
        );

    // =====================================================
    // RESET ALL FILTERS
    // =====================================================

    const handleReset = () => {
        if (!canReset) {
            return;
        }

        if (typeof onReset === "function") {
            onReset();
            return;
        }

        onQueueChange(DEFAULT_SUBMISSION_QUEUE);
        onSearchChange("");
        onOrderingChange(DEFAULT_SUBMISSION_ORDERING);
    };

    // =====================================================
    // TOOLBAR RENDER
    // =====================================================

    return (
        <section
            aria-label="Yechimlarni qidirish va filtrlash"
            className={`
                relative isolate
                w-full min-w-0
                space-y-2.5
                rounded-xl border

                border-slate-200/90
                bg-white/95
                p-2.5 shadow-sm

                dark:border-white/[0.08]
                dark:bg-[#141c28]/95

                sm:p-3

                ${className}
            `}
        >
            {/* MAIN TOOLBAR */}

            <div
                className="
                    flex min-w-0 flex-col
                    gap-2.5

                    xl:flex-row
                    xl:items-center
                "
            >
                {/* QUEUE FILTERS */}

                <div
                    className="
                        w-full min-w-0
                        xl:w-auto xl:shrink-0
                    "
                >
                    <MentorSubmissionFilters
                        queue={activeQueue}
                        counts={counts}
                        disabled={disabled}
                        onChange={onQueueChange}
                    />
                </div>

                {/* SEARCH AND ORDERING */}

                <div
                    className="
                        flex min-w-0 flex-1
                        flex-col gap-2

                        lg:flex-row
                        lg:items-center
                    "
                >
                    {/* SEARCH */}

                    <div className="min-w-0 flex-1">
                        <SubmissionSearchInput
                            value={activeSearch}
                            disabled={disabled}
                            onChange={onSearchChange}
                        />
                    </div>

                    {/* ORDERING AND QUICK ACTIONS */}

                    <div
                        className="
                            flex min-w-0 items-center
                            gap-2
                            lg:shrink-0
                        "
                    >
                        <div
                            className="
                                min-w-0 flex-1
                                sm:flex-initial
                            "
                        >
                            <SubmissionOrderingSelect
                                value={activeOrdering}
                                disabled={disabled}
                                onChange={onOrderingChange}
                            />
                        </div>

                        <SubmissionRefreshButton
                            loading={loading}
                            disabled={disabled}
                            onClick={onRefresh}
                        />

                        {hasFilters && canReset && (
                            <SubmissionResetButton
                                disabled={disabled}
                                onClick={handleReset}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* ACTIVE FILTER INFORMATION */}

            {hasFilters && canReset && (
                <div className="xl:hidden">
                    <ActiveFilterIndicator
                        count={activeFilterCount}
                        disabled={disabled}
                        onReset={handleReset}
                    />
                </div>
            )}

            {/* ACCESSIBLE LOADING ANNOUNCEMENT */}

            {loading && (
                <span
                    role="status"
                    className="sr-only"
                >
                    Yechimlar yuklanmoqda...
                </span>
            )}
        </section>
    );
}

export default memo(MentorSubmissionToolbar);