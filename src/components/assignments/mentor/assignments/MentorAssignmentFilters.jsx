import React, {
    memo,
    useId,
    useState,
} from "react";

import {
    AlertCircle,
    Archive,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    Code2,
    FileText,
    Gauge,
    Layers3,
    ListFilter,
    Lock,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Users,
    X,
} from "lucide-react";

import {
    ASSIGNMENT_STATUS,
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_AUDIENCE,
} from "../../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// MENTOR ASSIGNMENT FILTERS
// =========================================================
//
// - Controlled search input
// - Assignment lifecycle tabs
// - Programming language filter
// - Topic filter
// - Difficulty filter
// - Audience filter
// - Optional server-supported ordering
// - Collapsible advanced filters
// - Active filter counter
// - Catalog loading and error states
// - Responsive design
// - Dark and light mode
//
// This component does not fetch data directly.
//
// =========================================================


// =========================================================
// INITIAL FILTERS
// =========================================================

export const INITIAL_MENTOR_ASSIGNMENT_FILTERS =
    Object.freeze({
        search: "",
        status: "",
        language: "",
        topic: "",
        difficulty: "",
        audience: "",
        ordering: "",
    });


// =========================================================
// CONFIGURATION
// =========================================================

const MAX_SEARCH_LENGTH = 200;

const DEFAULT_CATALOG_VALUE_KEYS = Object.freeze({
    language: "id",
    topic: "id",
});

const STATUS_OPTIONS = [
    {
        value: "",
        label: "Barchasi",
        Icon: Layers3,
    },
    {
        value: ASSIGNMENT_STATUS.DRAFT,
        label: "Qoralama",
        Icon: FileText,
    },
    {
        value: ASSIGNMENT_STATUS.PUBLISHED,
        label: "E’lon qilingan",
        Icon: CheckCircle2,
    },
    {
        value: ASSIGNMENT_STATUS.CLOSED,
        label: "Yopilgan",
        Icon: Lock,
    },
    {
        value: ASSIGNMENT_STATUS.ARCHIVED,
        label: "Arxivlangan",
        Icon: Archive,
    },
];

const DIFFICULTY_OPTIONS = [
    {
        value: ASSIGNMENT_DIFFICULTY.EASY,
        label: "Oson",
    },
    {
        value: ASSIGNMENT_DIFFICULTY.MEDIUM,
        label: "O‘rta",
    },
    {
        value: ASSIGNMENT_DIFFICULTY.HARD,
        label: "Qiyin",
    },
];

const AUDIENCE_OPTIONS = [
    {
        value: ASSIGNMENT_AUDIENCE.ALL,
        label: "Barcha o‘quvchilar",
    },
    {
        value: ASSIGNMENT_AUDIENCE.SELECTED,
        label: "Tanlangan o‘quvchilar",
    },
];

const ADVANCED_FILTER_KEYS = [
    "language",
    "topic",
    "difficulty",
    "audience",
    "ordering",
];


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200 bg-white

    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const INPUT_CLASS = `
    block w-full min-w-0

    rounded-lg border

    border-slate-200 bg-slate-50

    text-sm text-slate-800

    outline-none

    transition-colors duration-150

    focus:border-cyan-500
    focus:ring-2
    focus:ring-cyan-500/10

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:border-[#344256]
    dark:bg-[#0b111b]
    dark:text-slate-200

    motion-reduce:transition-none
`;

const SMALL_BUTTON_CLASS = `
    inline-flex min-h-[32px]

    items-center justify-center gap-1.5

    rounded-md border

    border-slate-200 bg-slate-50

    px-2.5 py-1.5

    text-[11px] font-semibold

    text-slate-600

    enabled:hover:text-cyan-700

    disabled:cursor-not-allowed
    disabled:opacity-40

    dark:border-[#344256]
    dark:bg-[#182333]
    dark:text-slate-300

    dark:enabled:hover:text-cyan-400

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;


// =========================================================
// VALIDATION HELPERS
// =========================================================

function normalizeText(value) {
    return typeof value === "string"
        ? value.trim()
        : "";
}

function normalizeValue(value) {
    if (typeof value === "string") {
        return value;
    }

    if (
        Number.isSafeInteger(value) &&
        value > 0
    ) {
        return String(value);
    }

    return "";
}

function normalizeChoice(value, options) {
    const normalized =
        normalizeValue(value);

    return options.some(
        (option) => option.value === normalized
    )
        ? normalized
        : "";
}


// =========================================================
// NORMALIZE API CATALOG OPTIONS
// =========================================================
//
// Accepts an array or a paginated API response.
//
// The backend filter may require an ID or a slug.
// The parent explicitly configures the value key.
//
// =========================================================

function normalizeCatalogOptions(
    catalog,
    valueKey = "id"
) {
    const items =
        Array.isArray(catalog)
            ? catalog
            : Array.isArray(catalog?.results)
                ? catalog.results
                : [];

    const useSlug =
        valueKey === "slug";

    const seen = new Set();

    return items.reduce((result, item) => {
        if (
            !item ||
            typeof item !== "object" ||
            Array.isArray(item)
        ) {
            return result;
        }

        const rawValue =
            useSlug
                ? item.slug
                : item.id ?? item.pk;

        const value =
            normalizeValue(rawValue);

        const label =
            normalizeText(item.name);

        const validValue =
            useSlug
                ? /^[a-zA-Z0-9_-]+$/.test(value)
                : /^[1-9]\d*$/.test(value);

        if (
            !validValue ||
            !label ||
            seen.has(value)
        ) {
            return result;
        }

        seen.add(value);

        result.push({
            value,
            label,
        });

        return result;
    }, []);
}


// =========================================================
// OPTIONAL ORDERING OPTIONS
// =========================================================
//
// Ordering options must be provided by the parent
// after checking the backend API contract.
//
// =========================================================

function normalizeOrderingOptions(options) {
    if (!Array.isArray(options)) {
        return [];
    }

    const seen = new Set();

    return options.reduce((result, option) => {
        const value =
            normalizeText(option?.value);

        const label =
            normalizeText(option?.label);

        if (
            !value ||
            !label ||
            seen.has(value)
        ) {
            return result;
        }

        seen.add(value);

        result.push({
            value,
            label,
        });

        return result;
    }, []);
}


// =========================================================
// NORMALIZE CONTROLLED FILTERS
// =========================================================

export function normalizeMentorAssignmentFilters(
    filters
) {
    return {
        search:
            typeof filters?.search === "string"
                ? filters.search.slice(
                    0,
                    MAX_SEARCH_LENGTH
                )
                : "",

        status:
            normalizeChoice(
                filters?.status,
                STATUS_OPTIONS
            ),

        language:
            normalizeValue(filters?.language),

        topic:
            normalizeValue(filters?.topic),

        difficulty:
            normalizeChoice(
                filters?.difficulty,
                DIFFICULTY_OPTIONS
            ),

        audience:
            normalizeChoice(
                filters?.audience,
                AUDIENCE_OPTIONS
            ),

        ordering:
            normalizeText(filters?.ordering),
    };
}


// =========================================================
// BUILD SERVER QUERY PARAMETERS
// =========================================================
//
// Converts controlled filter values into non-empty
// query parameters.
//
// Pagination is managed by the parent page.
//
// =========================================================

export function buildMentorAssignmentFilterParams(
    filters,
    {
        catalogValueKeys = DEFAULT_CATALOG_VALUE_KEYS,
        orderingOptions = [],
    } = {}
) {
    const normalized =
        normalizeMentorAssignmentFilters(filters);

    const params = {};

    const search =
        normalized.search.trim();

    if (search) {
        params.search = search;
    }

    ["status", "difficulty", "audience"].forEach(
        (key) => {
            if (normalized[key]) {
                params[key] = normalized[key];
            }
        }
    );

    ["language", "topic"].forEach((key) => {
        const value = normalized[key];

        const pattern =
            catalogValueKeys?.[key] === "slug"
                ? /^[a-zA-Z0-9_-]+$/
                : /^[1-9]\d*$/;

        if (pattern.test(value)) {
            params[key] = value;
        }
    });

    const allowedOrdering =
        normalizeOrderingOptions(orderingOptions);

    if (
        normalized.ordering &&
        allowedOrdering.some(
            (item) =>
                item.value === normalized.ordering
        )
    ) {
        params.ordering =
            normalized.ordering;
    }

    return params;
}


// =========================================================
// FILTER LABEL
// =========================================================

function FilterLabel({
    Icon,
    htmlFor,
    children,
}) {
    return (
        <label
            htmlFor={htmlFor}
            className="
                mb-1.5 flex min-w-0
                items-center gap-1.5

                text-[11px] font-semibold

                text-slate-600
                dark:text-slate-300
            "
        >
            {Icon && (
                <Icon
                    size={13}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        shrink-0
                        text-cyan-600
                        dark:text-cyan-400
                    "
                />
            )}

            {children}
        </label>
    );
}


// =========================================================
// SEARCH INPUT
// =========================================================

const SearchInput = memo(function SearchInput({
    value,
    disabled,
    onChange,
}) {
    const inputId = useId();

    return (
        <div className="relative min-w-0">

            <label
                htmlFor={inputId}
                className="sr-only"
            >
                Topshiriqlarni qidirish
            </label>

            <Search
                size={17}
                strokeWidth={1.7}
                aria-hidden="true"
                className="
                    pointer-events-none absolute

                    left-3 top-1/2
                    -translate-y-1/2

                    text-slate-400
                "
            />

            <input
                id={inputId}

                type="text"
                autoComplete="off"

                value={value}

                maxLength={MAX_SEARCH_LENGTH}

                disabled={disabled}

                onChange={(event) =>
                    onChange(event.target.value)
                }

                placeholder="Topshiriqlarni qidirish..."

                className={`
                    ${INPUT_CLASS}

                    h-10 pl-10 pr-10

                    placeholder:text-slate-400
                    dark:placeholder:text-slate-500
                `}
            />

            {value && (
                <button
                    type="button"

                    disabled={disabled}

                    aria-label="Qidiruvni tozalash"

                    onClick={() => onChange("")}

                    className="
                        absolute right-2 top-1/2

                        flex h-7 w-7
                        -translate-y-1/2

                        items-center justify-center

                        rounded-md

                        text-slate-400

                        enabled:hover:bg-slate-200
                        enabled:hover:text-slate-700

                        dark:enabled:hover:bg-white/[0.06]
                        dark:enabled:hover:text-slate-200

                        disabled:opacity-40

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <X size={15} />
                </button>
            )}

        </div>
    );
});


// =========================================================
// STATUS FILTER TABS
// =========================================================

const StatusTabs = memo(function StatusTabs({
    value,
    disabled,
    onChange,
}) {
    return (
        <div
            role="group"
            aria-label="Topshiriq holati"

            className="
                flex min-w-0 flex-wrap

                items-center gap-1.5
            "
        >
            {STATUS_OPTIONS.map((option) => {
                const active =
                    value === option.value;

                const Icon =
                    option.Icon;

                return (
                    <button
                        key={option.value || "all"}

                        type="button"

                        aria-pressed={active}

                        disabled={disabled}

                        onClick={() =>
                            onChange(option.value)
                        }

                        className={`
                            inline-flex min-h-[34px]

                            items-center gap-1.5

                            rounded-lg border

                            px-2.5 py-1.5

                            text-[11px] font-medium

                            transition-colors duration-150

                            disabled:cursor-not-allowed
                            disabled:opacity-40

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            motion-reduce:transition-none

                            ${
                                active
                                    ? `
                                        border-cyan-300
                                        bg-cyan-50
                                        text-cyan-700

                                        dark:border-cyan-500/25
                                        dark:bg-cyan-500/10
                                        dark:text-cyan-300
                                    `
                                    : `
                                        border-slate-200
                                        bg-slate-50
                                        text-slate-500

                                        enabled:hover:text-cyan-700

                                        dark:border-[#263244]
                                        dark:bg-[#151e2c]
                                        dark:text-slate-400

                                        dark:enabled:hover:text-cyan-400
                                    `
                            }
                        `}
                    >
                        <Icon
                            size={13}
                            aria-hidden="true"
                            className="shrink-0"
                        />

                        {option.label}
                    </button>
                );
            })}
        </div>
    );
});


// =========================================================
// REUSABLE FILTER SELECT
// =========================================================

const FilterSelect = memo(function FilterSelect({
    Icon,
    label,

    value,
    options,

    placeholder = "Barchasi",

    loading = false,
    error = null,
    disabled = false,

    onChange,
}) {
    const selectId = useId();

    const hasCurrentOption =
        options.some(
            (option) => option.value === value
        );

    return (
        <div className="min-w-0">

            <FilterLabel
                htmlFor={selectId}
                Icon={Icon}
            >
                {label}
            </FilterLabel>

            <div className="relative">

                <select
                    id={selectId}

                    value={value}

                    disabled={
                        disabled ||
                        loading ||
                        Boolean(error)
                    }

                    aria-busy={loading}

                    onChange={(event) =>
                        onChange(event.target.value)
                    }

                    className={`
                        ${INPUT_CLASS}

                        h-10 appearance-none

                        pl-3 pr-8

                        text-xs
                    `}
                >

                    <option value="">
                        {loading
                            ? "Yuklanmoqda..."
                            : error
                                ? "Yuklanmadi"
                                : placeholder}
                    </option>


                    {/* Preserve selected values
                        while catalog data is reloading. */}

                    {value && !hasCurrentOption && (
                        <option value={value}>
                            Tanlangan: {value}
                        </option>
                    )}


                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}

                </select>

                <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute

                        right-3 top-1/2
                        -translate-y-1/2

                        text-slate-400
                    "
                />

            </div>

            {error && (
                <p
                    className="
                        mt-1.5 flex items-center gap-1

                        text-[10px]

                        text-red-600 dark:text-red-400
                    "
                >
                    <AlertCircle size={12} />

                    Ma’lumot yuklanmadi.
                </p>
            )}

        </div>
    );
});


// =========================================================
// ACTIVE FILTER CHIP
// =========================================================

const ActiveFilterChip = memo(
    function ActiveFilterChip({
        label,
        value,
        disabled,
        onRemove,
    }) {
        return (
            <span
                className="
                    inline-flex max-w-full

                    items-center gap-1.5

                    rounded-md border

                    border-cyan-200
                    bg-cyan-50

                    py-1 pl-2 pr-1

                    text-[10px]

                    text-cyan-700

                    dark:border-cyan-500/15
                    dark:bg-cyan-500/[0.07]
                    dark:text-cyan-300
                "
            >
                <span className="min-w-0 truncate">
                    {label}: {value}
                </span>

                <button
                    type="button"

                    disabled={disabled}

                    aria-label={`${label} filtrini olib tashlash`}

                    onClick={onRemove}

                    className="
                        flex h-5 w-5 shrink-0

                        items-center justify-center

                        rounded

                        enabled:hover:bg-cyan-100

                        dark:enabled:hover:bg-cyan-500/15

                        disabled:opacity-40

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <X size={12} />
                </button>

            </span>
        );
    }
);


// =========================================================
// SELECTED LABEL HELPER
// =========================================================

function getSelectedLabel(value, options) {
    return options.find(
        (option) => option.value === value
    )?.label || value;
}


// =========================================================
// MAIN MENTOR ASSIGNMENT FILTERS
// =========================================================

function MentorAssignmentFilters({
    filters = INITIAL_MENTOR_ASSIGNMENT_FILTERS,

    languages = [],
    topics = [],

    languagesLoading = false,
    topicsLoading = false,

    languagesError = null,
    topicsError = null,

    catalogValueKeys = DEFAULT_CATALOG_VALUE_KEYS,

    orderingOptions = [],

    disabled = false,

    onChange,
    onReset,
    onRetryCatalog,

    className = "",
}) {

    // =====================================================
    // ADVANCED FILTER VISIBILITY
    // =====================================================

    const [expanded, setExpanded] =
        useState(false);

    const advancedFiltersId =
        useId();


    // =====================================================
    // NORMALIZED CONTROLLED VALUES
    // =====================================================

    const current =
        normalizeMentorAssignmentFilters(
            filters
        );

    const languageOptions =
        normalizeCatalogOptions(
            languages,
            catalogValueKeys?.language
        );

    const topicOptions =
        normalizeCatalogOptions(
            topics,
            catalogValueKeys?.topic
        );

    const normalizedOrderingOptions =
        normalizeOrderingOptions(
            orderingOptions
        );

    const controlsDisabled =
        disabled ||
        typeof onChange !== "function";


    // =====================================================
    // ACTIVE FILTER INFORMATION
    // =====================================================

    const filterConfigs = [
        {
            key: "search",
            label: "Qidiruv",
            value: current.search.trim(),
        },
        {
            key: "status",
            label: "Holat",
            value: current.status
                ? getSelectedLabel(
                    current.status,
                    STATUS_OPTIONS
                )
                : "",
        },
        {
            key: "language",
            label: "Til",
            value: getSelectedLabel(
                current.language,
                languageOptions
            ),
        },
        {
            key: "topic",
            label: "Mavzu",
            value: getSelectedLabel(
                current.topic,
                topicOptions
            ),
        },
        {
            key: "difficulty",
            label: "Qiyinlik",
            value: getSelectedLabel(
                current.difficulty,
                DIFFICULTY_OPTIONS
            ),
        },
        {
            key: "audience",
            label: "Auditoriya",
            value: getSelectedLabel(
                current.audience,
                AUDIENCE_OPTIONS
            ),
        },
        {
            key: "ordering",
            label: "Saralash",
            value: getSelectedLabel(
                current.ordering,
                normalizedOrderingOptions
            ),
        },
    ];

    const activeFilters =
        filterConfigs.filter(
            (item) => Boolean(item.value)
        );

    const advancedCount =
        ADVANCED_FILTER_KEYS.filter(
            (key) => Boolean(current[key])
        ).length;


    // =====================================================
    // FILTER CHANGE
    // =====================================================

    const handleChange = (key, value) => {
        if (
            controlsDisabled ||
            !Object.prototype.hasOwnProperty.call(
                INITIAL_MENTOR_ASSIGNMENT_FILTERS,
                key
            )
        ) {
            return;
        }

        const nextFilters =
            normalizeMentorAssignmentFilters({
                ...current,
                [key]: value,
            });

        onChange(nextFilters);
    };


    // =====================================================
    // RESET ALL FILTERS
    // =====================================================

    const handleReset = () => {
        if (controlsDisabled) {
            return;
        }

        if (typeof onReset === "function") {
            onReset();
            return;
        }

        onChange({
            ...INITIAL_MENTOR_ASSIGNMENT_FILTERS,
        });
    };


    // =====================================================
    // CATALOG REQUEST STATUS
    // =====================================================

    const hasCatalogError =
        Boolean(
            languagesError ||
            topicsError
        );

    const catalogLoading =
        languagesLoading ||
        topicsLoading;


    // =====================================================
    // MAIN FILTER RENDER
    // =====================================================

    return (
        <section
            aria-label="Mentor topshiriqlari filtrlari"

            className={`
                ${PANEL_CLASS}
                ${className}
            `}
        >

            {/* =============================================
                FILTER CONSOLE HEADER
            ============================================= */}

            <header
                className="
                    flex flex-wrap items-center

                    justify-between gap-2

                    border-b border-slate-200

                    bg-slate-50/60

                    px-3 py-2.5

                    dark:border-[#263244]
                    dark:bg-white/[0.015]

                    sm:px-4
                "
            >

                <div className="flex items-center gap-2">

                    <ListFilter
                        size={18}
                        aria-hidden="true"
                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-sm font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Mission Filters
                    </h2>

                </div>

                <span
                    className="
                        hidden font-mono text-[9px]

                        tracking-wider

                        text-slate-500
                        dark:text-slate-400

                        sm:inline
                    "
                >
                    FILTER CONSOLE
                </span>

            </header>


            {/* =============================================
                PRIMARY FILTERS
            ============================================= */}

            <div className="space-y-3 p-3 sm:p-4">

                <div
                    className="
                        flex min-w-0 flex-col

                        gap-2.5

                        md:flex-row
                        md:items-center
                    "
                >

                    {/* Search field */}

                    <div className="min-w-0 flex-1">

                        <SearchInput
                            value={current.search}

                            disabled={controlsDisabled}

                            onChange={(value) =>
                                handleChange(
                                    "search",
                                    value
                                )
                            }
                        />

                    </div>


                    {/* Advanced filter toggle */}

                    <button
                        type="button"

                        aria-expanded={expanded}

                        aria-controls={
                            advancedFiltersId
                        }

                        onClick={() =>
                            setExpanded(
                                (previous) => !previous
                            )
                        }

                        className={`
                            ${SMALL_BUTTON_CLASS}

                            min-h-[40px]

                            md:shrink-0
                        `}
                    >
                        <SlidersHorizontal
                            size={16}
                            aria-hidden="true"
                        />

                        Filtrlar

                        {advancedCount > 0 && (
                            <span
                                className="
                                    rounded-md

                                    bg-cyan-100

                                    px-1.5 py-0.5

                                    font-mono text-[10px]

                                    text-cyan-700

                                    dark:bg-cyan-500/10
                                    dark:text-cyan-400
                                "
                            >
                                {advancedCount}
                            </span>
                        )}

                        <ChevronDown
                            size={14}
                            aria-hidden="true"

                            className={`
                                transition-transform

                                motion-reduce:transition-none

                                ${expanded ? "rotate-180" : ""}
                            `}
                        />

                    </button>

                </div>


                {/* Assignment lifecycle tabs */}

                <StatusTabs
                    value={current.status}

                    disabled={controlsDisabled}

                    onChange={(value) =>
                        handleChange(
                            "status",
                            value
                        )
                    }
                />


                {/* =========================================
                    ADVANCED FILTERS
                ========================================= */}

                <div
                    id={advancedFiltersId}

                    hidden={!expanded}

                    className="
                        border-t border-slate-200

                        pt-3

                        dark:border-[#263244]
                    "
                >

                    <div
                        className="
                            grid min-w-0

                            grid-cols-1 gap-3

                            sm:grid-cols-2

                            xl:grid-cols-4
                        "
                    >

                        <FilterSelect
                            Icon={Code2}
                            label="Dasturlash tili"

                            value={current.language}

                            options={languageOptions}

                            loading={languagesLoading}
                            error={languagesError}

                            disabled={controlsDisabled}

                            onChange={(value) =>
                                handleChange(
                                    "language",
                                    value
                                )
                            }
                        />

                        <FilterSelect
                            Icon={BookOpen}
                            label="Mavzu"

                            value={current.topic}

                            options={topicOptions}

                            loading={topicsLoading}
                            error={topicsError}

                            disabled={controlsDisabled}

                            onChange={(value) =>
                                handleChange(
                                    "topic",
                                    value
                                )
                            }
                        />

                        <FilterSelect
                            Icon={Gauge}
                            label="Qiyinlik darajasi"

                            value={current.difficulty}

                            options={DIFFICULTY_OPTIONS}

                            disabled={controlsDisabled}

                            onChange={(value) =>
                                handleChange(
                                    "difficulty",
                                    value
                                )
                            }
                        />

                        <FilterSelect
                            Icon={Users}
                            label="Auditoriya"

                            value={current.audience}

                            options={AUDIENCE_OPTIONS}

                            disabled={controlsDisabled}

                            onChange={(value) =>
                                handleChange(
                                    "audience",
                                    value
                                )
                            }
                        />

                        {normalizedOrderingOptions.length > 0 && (
                            <FilterSelect
                                Icon={ListFilter}
                                label="Saralash"

                                value={current.ordering}

                                placeholder="Standart tartib"

                                options={
                                    normalizedOrderingOptions
                                }

                                disabled={controlsDisabled}

                                onChange={(value) =>
                                    handleChange(
                                        "ordering",
                                        value
                                    )
                                }
                            />
                        )}

                    </div>


                    {/* Catalog retry */}

                    {hasCatalogError &&
                        typeof onRetryCatalog === "function" && (
                            <button
                                type="button"

                                disabled={
                                    disabled ||
                                    catalogLoading
                                }

                                onClick={onRetryCatalog}

                                className={`
                                    ${SMALL_BUTTON_CLASS}

                                    mt-3
                                `}
                            >
                                <RefreshCw
                                    size={13}
                                    aria-hidden="true"
                                    className={
                                        catalogLoading
                                            ? "motion-safe:animate-spin"
                                            : ""
                                    }
                                />

                                Filtrlarni qayta yuklash

                            </button>
                        )}

                </div>


                {/* =========================================
                    ACTIVE FILTER CHIPS
                ========================================= */}

                {activeFilters.length > 0 && (
                    <div
                        className="
                            flex min-w-0 flex-wrap

                            items-center gap-1.5

                            border-t border-slate-200

                            pt-2.5

                            dark:border-[#263244]
                        "
                    >
                        {activeFilters.map((item) => (
                            <ActiveFilterChip
                                key={item.key}

                                label={item.label}
                                value={item.value}

                                disabled={controlsDisabled}

                                onRemove={() =>
                                    handleChange(
                                        item.key,
                                        ""
                                    )
                                }
                            />
                        ))}
                    </div>
                )}

            </div>


            {/* =============================================
                FILTER STATUS FOOTER
            ============================================= */}

            <footer
                className="
                    flex flex-wrap items-center

                    justify-between gap-2

                    border-t border-slate-200

                    bg-slate-50/60

                    px-3 py-2

                    dark:border-[#263244]
                    dark:bg-[#101925]

                    sm:px-4
                "
            >

                <span
                    className="
                        text-[10px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    Faol filtrlar:{" "}

                    <span
                        className="
                            font-semibold

                            text-cyan-700
                            dark:text-cyan-400
                        "
                    >
                        {activeFilters.length}
                    </span>
                </span>


                <button
                    type="button"

                    disabled={
                        controlsDisabled ||
                        activeFilters.length === 0
                    }

                    onClick={handleReset}

                    className="
                        inline-flex items-center gap-1.5

                        rounded-md px-2 py-1

                        text-[11px] font-semibold

                        text-slate-500

                        enabled:hover:text-red-600

                        dark:text-slate-400

                        dark:enabled:hover:text-red-400

                        disabled:opacity-40
                        disabled:cursor-not-allowed

                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <RefreshCw
                        size={13}
                        aria-hidden="true"
                    />

                    Tozalash

                </button>

            </footer>

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorAssignmentFilters);