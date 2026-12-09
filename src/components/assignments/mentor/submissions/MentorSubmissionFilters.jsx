// src/components/assignments/mentor/submissions/MentorSubmissionFilters.jsx

import React, { memo } from "react";

import {
    CheckCircle2,
    Clock3,
    Layers3,
    RotateCcw,
} from "lucide-react";

// =========================================================
// FSOCIETY — MENTOR SUBMISSION FILTERS
// =========================================================

export const MENTOR_SUBMISSION_QUEUE = Object.freeze({
    ALL: "all",
    PENDING: "pending",
    ACCEPTED: "accepted",
    CHANGES_REQUESTED: "changes_requested",
});

export const DEFAULT_SUBMISSION_QUEUE =
    MENTOR_SUBMISSION_QUEUE.ALL;

// =========================================================
// FILTER CONFIGURATION
// =========================================================

export const MENTOR_SUBMISSION_FILTERS = Object.freeze([
    {
        value: MENTOR_SUBMISSION_QUEUE.ALL,
        label: "Barchasi",
        shortLabel: "Barchasi",
        Icon: Layers3,
        activeClass: `
            border-violet-200
            bg-violet-50 text-violet-700
            dark:border-violet-400/20
            dark:bg-violet-400/10
            dark:text-violet-300
        `,
        iconClass: `
            text-violet-600
            dark:text-violet-400
        `,
    },
    {
        value: MENTOR_SUBMISSION_QUEUE.PENDING,
        label: "Tekshirish kutilmoqda",
        shortLabel: "Kutilmoqda",
        Icon: Clock3,
        activeClass: `
            border-amber-200
            bg-amber-50 text-amber-700
            dark:border-amber-400/20
            dark:bg-amber-400/10
            dark:text-amber-300
        `,
        iconClass: `
            text-amber-600
            dark:text-amber-400
        `,
    },
    {
        value: MENTOR_SUBMISSION_QUEUE.ACCEPTED,
        label: "Tasdiqlangan",
        shortLabel: "Tasdiqlangan",
        Icon: CheckCircle2,
        activeClass: `
            border-emerald-200
            bg-emerald-50 text-emerald-700
            dark:border-emerald-400/20
            dark:bg-emerald-400/10
            dark:text-emerald-300
        `,
        iconClass: `
            text-emerald-600
            dark:text-emerald-400
        `,
    },
    {
        value: MENTOR_SUBMISSION_QUEUE.CHANGES_REQUESTED,
        label: "Qayta ishlash kerak",
        shortLabel: "Qayta ishlash",
        Icon: RotateCcw,
        activeClass: `
            border-orange-200
            bg-orange-50 text-orange-700
            dark:border-orange-400/20
            dark:bg-orange-400/10
            dark:text-orange-300
        `,
        iconClass: `
            text-orange-600
            dark:text-orange-400
        `,
    },
]);

// =========================================================
// SHARED STYLES
// =========================================================

const FILTER_BUTTON_CLASS = `
    relative inline-flex
    min-h-[40px] min-w-0
    items-center justify-center
    gap-1.5 rounded-lg border
    px-2.5 py-2
    text-center text-[11px]
    font-semibold leading-tight
    sm:px-3

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-violet-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    transition-colors
    duration-150
    motion-reduce:transition-none
`;

const INACTIVE_FILTER_CLASS = `
    border-transparent
    text-slate-600
    hover:border-slate-200
    hover:bg-slate-100
    hover:text-slate-900

    dark:text-slate-400
    dark:hover:border-white/[0.08]
    dark:hover:bg-white/[0.045]
    dark:hover:text-slate-100
`;

// =========================================================
// VALIDATION HELPERS
// =========================================================

export const isValidSubmissionQueue = (value) =>
    MENTOR_SUBMISSION_FILTERS.some(
        (filter) => filter.value === value
    );

export const normalizeSubmissionQueue = (value) =>
    isValidSubmissionQueue(value)
        ? value
        : DEFAULT_SUBMISSION_QUEUE;

export const getSubmissionQueueConfig = (value) =>
    MENTOR_SUBMISSION_FILTERS.find(
        (filter) => filter.value === value
    ) || MENTOR_SUBMISSION_FILTERS[0];

const isValidCount = (value) =>
    Number.isSafeInteger(value) &&
    value >= 0;

const NUMBER_FORMATTER = new Intl.NumberFormat("uz-UZ");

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
                rounded-md px-1.5
                text-[9px] font-bold
                leading-none tabular-nums

                ${active
                    ? `
                        bg-black/[0.055]
                        dark:bg-white/[0.08]
                    `
                    : `
                        bg-slate-100
                        text-slate-500
                        dark:bg-white/[0.045]
                        dark:text-slate-400
                    `}
            `}
        >
            {NUMBER_FORMATTER.format(count)}
        </span>
    );
});

// =========================================================
// INDIVIDUAL FILTER BUTTON
// =========================================================

const SubmissionFilterButton = memo(
    function SubmissionFilterButton({
        filter,
        active,
        count,
        disabled,
        onChange,
    }) {
        const Icon = filter.Icon;

        const handleClick = () => {
            if (
                active ||
                disabled ||
                typeof onChange !== "function"
            ) {
                return;
            }

            onChange(filter.value);
        };

        const accessibleLabel = isValidCount(count)
            ? `${filter.label}, ${count} ta yechim`
            : filter.label;

        return (
            <button
                type="button"
                aria-pressed={active}
                aria-label={accessibleLabel}
                title={accessibleLabel}
                disabled={
                    disabled ||
                    typeof onChange !== "function"
                }
                onClick={handleClick}
                className={`
                    ${FILTER_BUTTON_CLASS}

                    ${active
                        ? filter.activeClass
                        : INACTIVE_FILTER_CLASS}
                `}
            >
                <Icon
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`
                        shrink-0
                        ${filter.iconClass}
                    `}
                />

                <span
                    className="
                        min-w-0 break-words
                        [overflow-wrap:anywhere]
                    "
                >
                    {filter.shortLabel}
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
// MAIN SUBMISSION FILTERS
// =========================================================

function MentorSubmissionFilters({
    queue = DEFAULT_SUBMISSION_QUEUE,
    counts = null,
    disabled = false,
    onChange,
    className = "",
}) {
    const activeQueue =
        normalizeSubmissionQueue(queue);

    return (
        <div
            role="group"
            aria-label="Yechimlarni holati bo‘yicha filtrlash"
            className={`
                grid w-full min-w-0
                grid-cols-2 gap-1

                rounded-xl border
                border-slate-200/80
                bg-slate-50/80 p-1

                sm:grid-cols-4
                xl:w-auto

                dark:border-white/[0.07]
                dark:bg-[#0e1520]

                ${className}
            `}
        >
            {MENTOR_SUBMISSION_FILTERS.map((filter) => (
                <SubmissionFilterButton
                    key={filter.value}
                    filter={filter}
                    active={
                        activeQueue === filter.value
                    }
                    count={
                        counts?.[filter.value]
                    }
                    disabled={disabled}
                    onChange={onChange}
                />
            ))}
        </div>
    );
}

export default memo(MentorSubmissionFilters);