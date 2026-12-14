
// src/components/problems-page/ProblemsToolbar.jsx

import React, {
    memo,
    useId,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    Plus,
    RotateCcw,
    SlidersHorizontal,
    ChevronDown,
    ChevronUp,
} from "lucide-react";


// =========================================================
// EXISTING CHILD COMPONENTS
// =========================================================

import ProblemsSearch from "./ProblemsSearch";
import ProblemsFilters from "./ProblemsFilters";
import ProblemsSort from "./ProblemsSort";


// =========================================================
// SHARED ACTION BUTTON STYLES
// =========================================================

const ACTION_BUTTON_CLASS = `
    inline-flex min-h-11 min-w-0

    items-center justify-center

    gap-1.5

    rounded-xl border

    px-3 py-2

    text-xs font-bold

    transition-colors duration-200

    focus-visible:outline-none

    focus-visible:ring-2

    focus-visible:ring-indigo-500

    motion-reduce:transition-none
`;


// =========================================================
// INITIAL FILTER VISIBILITY
// =========================================================
//
// Desktop: expanded.
// Mobile / tablet: collapsed.
//
// Filter values remain controlled by the parent.
//
// =========================================================

const getInitialFiltersVisibility = () => {

    if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
    ) {
        return true;
    }

    return window.matchMedia(
        "(min-width: 1024px)"
    ).matches;
};


// =========================================================
// FILTER TOGGLE BUTTON
// =========================================================

const FilterToggleButton = memo(({
    expanded = false,
    activeFilters = false,
    panelId,
    onClick,
}) => {

    const ChevronIcon = expanded

        ? ChevronUp

        : ChevronDown;

    return (
        <button

            type="button"

            onClick={onClick}

            aria-expanded={expanded}

            aria-controls={panelId}

            aria-label={
                activeFilters

                    ? "Filtrlar, aktiv filtrlar mavjud"

                    : "Filtrlar"
            }

            className={`
                ${ACTION_BUTTON_CLASS}

                flex-1

                sm:flex-none

                ${
                    expanded

                        ? `
                            border-indigo-200

                            bg-indigo-50

                            text-indigo-700

                            dark:border-indigo-400/20

                            dark:bg-indigo-400/[0.10]

                            dark:text-indigo-300
                        `

                        : `
                            border-slate-200

                            bg-slate-50

                            text-slate-600

                            hover:border-indigo-300

                            hover:bg-indigo-50

                            hover:text-indigo-700

                            dark:border-white/[0.09]

                            dark:bg-white/[0.035]

                            dark:text-slate-300

                            dark:hover:border-indigo-400/25

                            dark:hover:bg-indigo-400/[0.08]
                        `
                }
            `}
        >

            <SlidersHorizontal
                size={16}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0"
            />

            <span>
                Filtrlar
            </span>

            {/* ACTIVE FILTER INDICATOR */}

            {activeFilters && (
                <span

                    aria-hidden="true"

                    className="
                        h-1.5 w-1.5

                        shrink-0 rounded-full

                        bg-cyan-500

                        shadow-[0_0_8px_rgba(6,182,212,0.35)]

                        dark:bg-cyan-400
                    "
                />
            )}

            <ChevronIcon

                size={13}

                strokeWidth={1.9}

                aria-hidden="true"

                className="
                    hidden shrink-0

                    opacity-70

                    sm:block
                "
            />

        </button>
    );
});

FilterToggleButton.displayName =
    "FilterToggleButton";


// =========================================================
// RESET FILTER BUTTON
// =========================================================

const ResetFiltersButton = memo(({
    onClick,
    disabled = false,
}) => (

    <button

        type="button"

        onClick={onClick}

        disabled={disabled}

        aria-label="Filtrlarni tozalash"

        title="Filtrlarni tozalash"

        className={`
            ${ACTION_BUTTON_CLASS}

            shrink-0

            border-slate-200

            bg-slate-50

            text-slate-500

            hover:border-rose-200

            hover:bg-rose-50

            hover:text-rose-600

            disabled:cursor-not-allowed

            disabled:opacity-40

            dark:border-white/[0.09]

            dark:bg-white/[0.035]

            dark:text-slate-400

            dark:hover:border-rose-400/25

            dark:hover:bg-rose-400/[0.08]

            dark:hover:text-rose-300
        `}
    >

        <RotateCcw
            size={15}
            strokeWidth={1.9}
            aria-hidden="true"
        />

        <span className="hidden xl:inline">
            Tozalash
        </span>

    </button>
));

ResetFiltersButton.displayName =
    "ResetFiltersButton";


// =========================================================
// CREATE PROBLEM BUTTON
// =========================================================

const CreateProblemButton = memo(({
    href = "/problem-create",
}) => (

    <Link

        to={href}

        className={`
            ${ACTION_BUTTON_CLASS}

            flex-1

            border-indigo-500/30

            bg-gradient-to-r

            from-indigo-600

            to-purple-600

            text-white

            shadow-sm shadow-indigo-500/20

            hover:from-indigo-500

            hover:to-purple-500

            sm:flex-none

            sm:px-4

            dark:border-indigo-400/30

            dark:shadow-indigo-950/30
        `}
    >

        <Plus

            size={17}

            strokeWidth={2}

            aria-hidden="true"

            className="shrink-0"
        />

        <span className="leading-tight">
            Yangi muammo
        </span>

    </Link>
));

CreateProblemButton.displayName =
    "CreateProblemButton";


// =========================================================
// FSOCIETY — COMPACT PROBLEMS TOOLBAR
// =========================================================
//
// Preserved:
//
// - Search
// - Status filters
// - Urgent filters
// - Languages
// - Technologies
// - Ordering
// - Catalog loading states
// - Reset filters
// - Create problem navigation
// - Expandable filter panel
// - Existing callbacks
// - Light / Dark Mode
//
// No direct API requests.
//
// =========================================================

const ProblemsToolbar = ({

    // SEARCH

    searchValue = "",
    onSearchChange,
    onSearchClear,
    isSearching = false,


    // FILTER VALUES

    status = "all",
    urgent = "all",

    language = "",
    technology = "",

    ordering = "newest",


    // CATALOG DATA

    languages = [],
    technologies = [],

    languagesIsLoading = false,
    technologiesIsLoading = false,


    // FILTER HANDLERS

    onStatusChange,
    onUrgentChange,

    onLanguageChange,
    onTechnologyChange,

    onOrderingChange,


    // RESET FILTERS

    hasActiveFilters = false,
    onResetFilters,


    // CREATE PROBLEM

    createHref = "/problem-create",

}) => {

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const filterPanelId = useId();


    // =====================================================
    // LOCAL FILTER VISIBILITY
    // =====================================================

    const [
        showFilters,
        setShowFilters,
    ] = useState(
        getInitialFiltersVisibility
    );


    // =====================================================
    // DERIVED STATE
    // =====================================================

    const activeFilters = Boolean(
        hasActiveFilters
    );

    const canReset =
        activeFilters &&
        typeof onResetFilters === "function";


    // =====================================================
    // TOGGLE FILTERS
    // =====================================================

    const handleToggleFilters = () => {

        setShowFilters(
            (previous) => !previous
        );
    };


    // =====================================================
    // RESET FILTERS
    // =====================================================

    const handleResetFilters = () => {

        if (!canReset) {
            return;
        }

        onResetFilters();
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section

            aria-label="Muammolarni qidirish va saralash"

            className="
                relative mb-4

                w-full min-w-0

                rounded-2xl

                border border-slate-200/90

                bg-white/95

                p-3

                shadow-[0_6px_24px_rgba(15,23,42,0.035)]

                backdrop-blur-xl

                sm:mb-5 sm:p-3.5

                dark:border-white/[0.09]

                dark:bg-[#0e1625]/95

                dark:shadow-[0_8px_28px_rgba(0,0,0,0.15)]
            "
        >

            {/* ============================================ */}
            {/* SEARCH AND ACTIONS                           */}
            {/* ============================================ */}

            <div
                className="
                    grid w-full min-w-0

                    gap-2.5

                    lg:grid-cols-[minmax(0,1fr)_auto]

                    lg:items-center
                "
            >

                {/* SEARCH */}

                <div className="min-w-0">

                    <ProblemsSearch

                        value={searchValue}

                        onChange={onSearchChange}

                        onClear={onSearchClear}

                        isLoading={isSearching}
                    />

                </div>


                {/* ======================================== */}
                {/* ACTION BUTTONS                           */}
                {/* ======================================== */}

                <div
                    className="
                        flex w-full min-w-0

                        items-stretch gap-2

                        lg:w-auto

                        lg:shrink-0
                    "
                >

                    {/* FILTER TOGGLE */}

                    <FilterToggleButton

                        expanded={showFilters}

                        activeFilters={activeFilters}

                        panelId={filterPanelId}

                        onClick={handleToggleFilters}
                    />


                    {/* RESET ACTIVE FILTERS */}

                    {activeFilters && (

                        <ResetFiltersButton

                            onClick={handleResetFilters}

                            disabled={!canReset}
                        />
                    )}


                    {/* CREATE PROBLEM */}

                    <CreateProblemButton

                        href={createHref}
                    />

                </div>
            </div>


            {/* ============================================ */}
            {/* EXPANDABLE FILTER PANEL                      */}
            {/* ============================================ */}
            {/*
                Keep the panel in the DOM so aria-controls
                always references an existing element.

                Hiding the panel does not reset filters.
            */}

            <div

                id={filterPanelId}

                role="region"

                aria-label="Muammo filtrlari"

                hidden={!showFilters}

                className="
                    mt-2.5 min-w-0

                    border-t border-slate-200/80

                    pt-2.5

                    dark:border-white/[0.07]
                "
            >

                {/* ======================================== */}
                {/* FILTER GRID                              */}
                {/* ======================================== */}

                <div
                    className="
                        grid w-full min-w-0

                        grid-cols-1

                        gap-2

                        sm:grid-cols-2

                        lg:grid-cols-5

                        xl:gap-2.5
                    "
                >

                    {/* STATUS / TYPE / LANGUAGE / TECHNOLOGY */}

                    <ProblemsFilters

                        status={status}

                        urgent={urgent}

                        language={language}

                        technology={technology}

                        languages={languages}

                        technologies={technologies}

                        languagesIsLoading={
                            languagesIsLoading
                        }

                        technologiesIsLoading={
                            technologiesIsLoading
                        }

                        onStatusChange={
                            onStatusChange
                        }

                        onUrgentChange={
                            onUrgentChange
                        }

                        onLanguageChange={
                            onLanguageChange
                        }

                        onTechnologyChange={
                            onTechnologyChange
                        }
                    />


                    {/* ORDERING */}

                    <ProblemsSort

                        value={ordering}

                        onChange={
                            onOrderingChange
                        }
                    />

                </div>

            </div>

        </section>
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(ProblemsToolbar);
