
// src/components/problems-page/ProblemsSort.jsx

import React, { memo, useId } from "react";

import {
    ArrowDownAZ,
    ChevronDown,
} from "lucide-react";

import {
    PROBLEM_ORDERING_OPTIONS,
} from "./problemPageHelpers";


// =========================================================
// CONFIGURATION
// =========================================================

const DEFAULT_ORDERING = "newest";


// =========================================================
// NORMALIZE ORDERING OPTIONS
// =========================================================

const getOrderingOptions = () => {

    if (!Array.isArray(PROBLEM_ORDERING_OPTIONS)) {
        return [];
    }

    const seenValues = new Set();

    return PROBLEM_ORDERING_OPTIONS

        .filter((item) => {

            if (
                !item ||
                item.value == null ||
                String(item.value).trim() === ""
            ) {
                return false;
            }

            const value = String(item.value);

            if (seenValues.has(value)) {
                return false;
            }

            seenValues.add(value);

            return true;
        })

        .map((item) => ({
            value: String(item.value),

            label: String(
                item.label || item.value
            ),
        }));
};


const ORDERING_OPTIONS = getOrderingOptions();


// =========================================================
// SHARED SELECT STYLE
// =========================================================

const SELECT_CLASS = `
    block h-10 w-full min-w-0

    appearance-none
    cursor-pointer

    rounded-lg border

    pl-2.5 pr-8

    font-sans text-xs
    font-semibold

    text-slate-800

    outline-none

    transition-colors duration-200

    hover:border-indigo-300

    focus:border-indigo-400
    focus:ring-2
    focus:ring-indigo-500/15

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:text-slate-200
    dark:[color-scheme:dark]

    dark:hover:border-indigo-400/30
    dark:focus:border-indigo-400/50

    motion-reduce:transition-none
`;


// =========================================================
// DEFAULT SELECT STYLE
// =========================================================

const DEFAULT_SELECT_CLASS = `
    border-slate-200

    bg-slate-50/90

    dark:border-white/[0.09]

    dark:bg-[#090f1b]
`;


// =========================================================
// ACTIVE SELECT STYLE
// =========================================================

const ACTIVE_SELECT_CLASS = `
    border-indigo-300

    bg-indigo-50/70

    dark:border-indigo-400/30

    dark:bg-indigo-400/[0.055]
`;


// =========================================================
// FSOCIETY — COMPACT PROBLEMS SORT
// =========================================================
//
// Preserved:
//
// - Controlled value
// - Existing ordering options
// - Existing callbacks
// - Disabled state
// - Native select accessibility
// - Light / Dark Mode
//
// Improved:
//
// - Compact height
// - Active sorting indicator
// - Developer Command Center styling
//
// =========================================================

const ProblemsSort = ({
    value = DEFAULT_ORDERING,

    onChange,

    disabled = false,
}) => {

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const selectId = useId();


    // =====================================================
    // SAFE ORDERING OPTIONS
    // =====================================================

    const options = ORDERING_OPTIONS.length

        ? ORDERING_OPTIONS

        : [
            {
                value: DEFAULT_ORDERING,

                label: "Eng yangilari",
            },
        ];


    // =====================================================
    // NORMALIZE CURRENT VALUE
    // =====================================================

    const normalizedValue = String(
        value ?? ""
    );

    const valueExists = options.some(

        (item) =>
            item.value === normalizedValue
    );

    const safeValue = valueExists

        ? normalizedValue

        : options[0].value;


    // =====================================================
    // DERIVED STATE
    // =====================================================

    const active =
        safeValue !== DEFAULT_ORDERING;

    const isDisabled =
        Boolean(disabled) ||
        typeof onChange !== "function";


    // =====================================================
    // HANDLE CHANGE
    // =====================================================

    const handleChange = (event) => {

        if (isDisabled) {
            return;
        }

        const nextValue =
            event.target.value;

        const validOption = options.some(

            (item) =>
                item.value === nextValue
        );

        if (!validOption) {
            return;
        }

        onChange(nextValue);
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="w-full min-w-0">

            {/* ============================================ */}
            {/* SORT LABEL                                   */}
            {/* ============================================ */}

            <div
                className="
                    mb-1.5 flex min-h-4
                    min-w-0 items-center
                    justify-between gap-1.5
                "
            >

                <label
                    htmlFor={selectId}

                    className="
                        flex min-w-0
                        items-center gap-1.5

                        font-mono text-[10px]
                        font-bold uppercase

                        tracking-wider

                        text-slate-600

                        dark:text-slate-400
                    "
                >

                    <ArrowDownAZ
                        size={13}

                        strokeWidth={1.9}

                        aria-hidden="true"

                        className="
                            shrink-0

                            text-indigo-600

                            dark:text-indigo-400
                        "
                    />

                    <span className="truncate">
                        Saralash
                    </span>

                </label>


                {/* ACTIVE SORT INDICATOR */}

                {active && (
                    <span

                        aria-hidden="true"

                        title="Saralash o‘zgartirilgan"

                        className="
                            h-1.5 w-1.5

                            shrink-0 rounded-full

                            bg-indigo-500

                            dark:bg-indigo-400

                            dark:shadow-[0_0_7px_rgba(129,140,248,0.45)]
                        "
                    />
                )}

            </div>


            {/* ============================================ */}
            {/* SORT SELECT                                  */}
            {/* ============================================ */}

            <div className="relative min-w-0">

                <select
                    id={selectId}

                    value={safeValue}

                    onChange={handleChange}

                    disabled={isDisabled}

                    className={`
                        ${SELECT_CLASS}

                        ${
                            active
                                ? ACTIVE_SELECT_CLASS
                                : DEFAULT_SELECT_CLASS
                        }
                    `}
                >
                    {options.map((item) => (

                        <option
                            key={item.value}

                            value={item.value}
                        >
                            {item.label}
                        </option>

                    ))}
                </select>


                {/* ======================================== */}
                {/* DROPDOWN INDICATOR                       */}
                {/* ======================================== */}

                <ChevronDown
                    size={14}

                    strokeWidth={1.9}

                    aria-hidden="true"

                    className={`
                        pointer-events-none

                        absolute right-2.5 top-1/2

                        -translate-y-1/2

                        ${
                            active

                                ? `
                                    text-indigo-600

                                    dark:text-indigo-400
                                `

                                : `
                                    text-slate-400

                                    dark:text-slate-500
                                `
                        }
                    `}
                />

            </div>

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsSort);
