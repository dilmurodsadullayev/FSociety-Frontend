
// src/components/problems-page/ProblemsFilters.jsx

import React, { memo, useId } from "react";

import {
    Activity,
    Zap,
    Code2,
    Layers,
    ChevronDown,
    Loader2,
} from "lucide-react";


// =========================================================
// FILTER VISUAL CONFIGURATION
// =========================================================

const FILTER_STYLES = {
    status: {
        Icon: Activity,

        icon: `
            text-emerald-600
            dark:text-emerald-400
        `,

        active: `
            border-emerald-300
            bg-emerald-50/70

            dark:border-emerald-400/30
            dark:bg-emerald-400/[0.055]
        `,
    },

    urgent: {
        Icon: Zap,

        icon: `
            text-amber-600
            dark:text-amber-400
        `,

        active: `
            border-amber-300
            bg-amber-50/70

            dark:border-amber-400/30
            dark:bg-amber-400/[0.055]
        `,
    },

    language: {
        Icon: Code2,

        icon: `
            text-cyan-600
            dark:text-cyan-400
        `,

        active: `
            border-cyan-300
            bg-cyan-50/70

            dark:border-cyan-400/30
            dark:bg-cyan-400/[0.055]
        `,
    },

    technology: {
        Icon: Layers,

        icon: `
            text-violet-600
            dark:text-violet-400
        `,

        active: `
            border-violet-300
            bg-violet-50/70

            dark:border-violet-400/30
            dark:bg-violet-400/[0.055]
        `,
    },
};


// =========================================================
// SHARED SELECT STYLES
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


const DEFAULT_SELECT_CLASS = `
    border-slate-200
    bg-slate-50/90

    dark:border-white/[0.09]
    dark:bg-[#090f1b]
`;


// =========================================================
// SHARED FILTER SELECT
// =========================================================

const FilterSelect = memo(({
    label,

    variant = "status",

    value = "",
    defaultValue = "",

    onChange,
    children,

    disabled = false,
    isLoading = false,
}) => {

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const selectId = useId();


    // =====================================================
    // VISUAL CONFIGURATION
    // =====================================================

    const styles =
        FILTER_STYLES[variant] ??
        FILTER_STYLES.status;

    const Icon = styles.Icon;


    // =====================================================
    // CONTROLLED VALUE
    // =====================================================

    const safeValue = String(value ?? "");

    const active =
        safeValue !== String(defaultValue ?? "");

    const loading = Boolean(isLoading);

    const isDisabled =
        Boolean(disabled) ||
        loading ||
        typeof onChange !== "function";


    // =====================================================
    // CHANGE HANDLER
    // =====================================================

    const handleChange = (event) => {
        if (isDisabled) {
            return;
        }

        onChange(event.target.value);
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="w-full min-w-0">

            {/* ============================================ */}
            {/* FILTER LABEL                                 */}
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
                    <Icon
                        size={13}
                        strokeWidth={1.9}
                        aria-hidden="true"

                        className={`
                            shrink-0
                            ${styles.icon}
                        `}
                    />

                    <span
                        title={label}
                        className="truncate"
                    >
                        {label}
                    </span>
                </label>


                {/* ACTIVE FILTER INDICATOR */}

                {active && !loading && (
                    <span
                        title="Filtr faol"
                        aria-hidden="true"

                        className="
                            h-1.5 w-1.5

                            shrink-0 rounded-full

                            bg-indigo-500
                            dark:bg-cyan-400

                            dark:shadow-[0_0_7px_rgba(34,211,238,0.45)]
                        "
                    />
                )}

            </div>


            {/* ============================================ */}
            {/* SELECT CONTROL                               */}
            {/* ============================================ */}

            <div className="relative min-w-0">

                <select
                    id={selectId}

                    value={safeValue}
                    onChange={handleChange}

                    disabled={isDisabled}
                    aria-busy={loading}

                    className={`
                        ${SELECT_CLASS}

                        ${
                            active
                                ? styles.active
                                : DEFAULT_SELECT_CLASS
                        }
                    `}
                >
                    {children}
                </select>


                {/* ======================================== */}
                {/* LOADING / DROPDOWN ICON                  */}
                {/* ======================================== */}

                <div
                    className="
                        pointer-events-none

                        absolute inset-y-0 right-2.5

                        flex items-center
                        justify-center
                    "
                >
                    {loading ? (
                        <span
                            role="status"

                            className="
                                inline-flex items-center

                                text-cyan-600
                                dark:text-cyan-400
                            "
                        >
                            <Loader2
                                size={14}
                                strokeWidth={2}
                                aria-hidden="true"

                                className="
                                    animate-spin

                                    motion-reduce:animate-none
                                "
                            />

                            <span className="sr-only">
                                {label} yuklanmoqda
                            </span>
                        </span>
                    ) : (
                        <ChevronDown
                            size={14}
                            strokeWidth={1.9}
                            aria-hidden="true"

                            className={`
                                ${
                                    active
                                        ? styles.icon
                                        : `
                                            text-slate-400
                                            dark:text-slate-500
                                        `
                                }
                            `}
                        />
                    )}
                </div>

            </div>
        </div>
    );
});

FilterSelect.displayName = "FilterSelect";


// =========================================================
// CATALOG OPTIONS
// =========================================================
//
// Preserve existing backend IDs.
//
// Invalid and duplicate IDs are ignored.
// No API requests are performed here.
//
// =========================================================

const CatalogOptions = ({
    items = [],
    fallbackLabel,
}) => {

    const safeItems = Array.isArray(items)
        ? items
        : [];

    const seenIds = new Set();

    return safeItems.map((item) => {

        if (
            !item ||
            item.id == null ||
            String(item.id).trim() === ""
        ) {
            return null;
        }

        const id = String(item.id);

        if (seenIds.has(id)) {
            return null;
        }

        seenIds.add(id);

        return (
            <option
                key={id}
                value={id}
            >
                {
                    item.name ||
                    `${fallbackLabel} #${id}`
                }
            </option>
        );
    });
};


// =========================================================
// FSOCIETY — COMPACT PROBLEMS FILTERS
// =========================================================
//
// Preserved:
//
// - All existing filter values
// - All controlled props
// - Existing callbacks
// - Catalog loading states
// - Native accessible selects
// - Light / Dark Mode
//
// Improved:
//
// - Compact controls
// - Filter-specific icons and colors
// - Active filter highlighting
// - Compact loading indicators
//
// =========================================================

const ProblemsFilters = ({

    // SELECTED VALUES

    status = "all",
    urgent = "all",

    language = "",
    technology = "",


    // CATALOG DATA

    languages = [],
    technologies = [],

    languagesIsLoading = false,
    technologiesIsLoading = false,


    // CALLBACKS

    onStatusChange,
    onUrgentChange,

    onLanguageChange,
    onTechnologyChange,

}) => {

    return (
        <div className="contents">

            {/* ============================================ */}
            {/* STATUS FILTER                                */}
            {/* ============================================ */}

            <FilterSelect
                label="Holat"

                variant="status"

                value={status}
                defaultValue="all"

                onChange={onStatusChange}
            >
                <option value="all">
                    Barcha holatlar
                </option>

                <option value="pending">
                    Jarayonda
                </option>

                <option value="solved">
                    Yechilgan
                </option>

                <option value="rejected">
                    Rad etilgan
                </option>
            </FilterSelect>


            {/* ============================================ */}
            {/* URGENCY FILTER                               */}
            {/* ============================================ */}

            <FilterSelect
                label="Turi"

                variant="urgent"

                value={urgent}
                defaultValue="all"

                onChange={onUrgentChange}
            >
                <option value="all">
                    Barcha muammolar
                </option>

                <option value="true">
                    Faqat tezkor
                </option>

                <option value="false">
                    Oddiy muammolar
                </option>
            </FilterSelect>


            {/* ============================================ */}
            {/* PROGRAMMING LANGUAGE                         */}
            {/* ============================================ */}

            <FilterSelect
                label="Dasturlash tili"

                variant="language"

                value={language}
                defaultValue=""

                isLoading={languagesIsLoading}

                onChange={onLanguageChange}
            >
                <option value="">
                    Barcha tillar
                </option>

                <CatalogOptions
                    items={languages}
                    fallbackLabel="Til"
                />

            </FilterSelect>


            {/* ============================================ */}
            {/* TECHNOLOGY FILTER                            */}
            {/* ============================================ */}

            <FilterSelect
                label="Texnologiya"

                variant="technology"

                value={technology}
                defaultValue=""

                isLoading={technologiesIsLoading}

                onChange={onTechnologyChange}
            >
                <option value="">
                    Barcha texnologiyalar
                </option>

                <CatalogOptions
                    items={technologies}
                    fallbackLabel="Texnologiya"
                />

            </FilterSelect>

        </div>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsFilters);
