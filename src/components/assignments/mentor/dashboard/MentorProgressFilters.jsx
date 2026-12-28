// src/components/assignments/mentor/dashboard/MentorProgressFilters.jsx

import React, {
    memo,
    useEffect,
    useId,
    useMemo,
    useState,
} from "react";

import {
    Search,
    Users,
    SlidersHorizontal,
    ChevronDown,
    RotateCcw,
    RefreshCw,
    Check,
    X,
} from "lucide-react";

import {
    DASHBOARD_MATRIX_DEFAULTS,
    normalizeDashboardMatrixParams,
} from "../../../../services/assignments/mentorDashboardApi";

// ============================================================
// FSOCIETY — MENTOR PROGRESS FILTERS
// ============================================================
//
// Responsibilities:
//
// - Compact search toolbar
// - Collapsible advanced filters
// - Assignment and student search
// - Assignment status filtering
// - Topic filtering
// - Language filtering
// - Independent pagination configuration
// - Explicit filter application
// - Active filter indicators
// - Dark / Light mode
// - Responsive layout
//
// All requests are managed by useMentorDashboard.
//
// ============================================================


// ============================================================
// CONFIGURATION
// ============================================================

const SEARCH_MAX_LENGTH = 150;

const ASSIGNMENT_PAGE_SIZES =
    Object.freeze([3, 5, 8, 10, 12]);

const STUDENT_PAGE_SIZES =
    Object.freeze([10, 20, 30, 50]);

const ASSIGNMENT_STATUS_OPTIONS = Object.freeze([
    {
        value: "all",
        label: "Barcha holatlar",
    },

    {
        value: "published",
        label: "E’lon qilingan",
    },

    {
        value: "closed",
        label: "Yopilgan",
    },
]);

const FILTER_FIELDS = Object.freeze([
    "assignment_search",

    "student_search",

    "assignment_status",

    "topic",

    "language",

    "assignment_page_size",

    "student_page_size",
]);


// ============================================================
// STYLES
// ============================================================

const PANEL_CLASS = `
    min-w-0 rounded-xl border
    border-slate-200/90
    bg-white/95
    shadow-sm
    dark:border-white/[0.08]
    dark:bg-[#101827]/95
    dark:shadow-none
`;

const CONTROL_CLASS = `
    min-h-[36px] w-full min-w-0
    rounded-lg border
    border-slate-200
    bg-slate-50
    text-xs text-slate-800
    outline-none
    transition-colors
    placeholder:text-slate-400
    focus:border-violet-400
    focus:ring-2
    focus:ring-violet-500/15
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
    dark:border-white/[0.08]
    dark:bg-[#0b1421]
    dark:text-slate-200
    dark:placeholder:text-slate-500
    dark:focus:border-violet-500/50
`;

const BUTTON_CLASS = `
    inline-flex min-h-[36px]
    shrink-0 items-center justify-center
    gap-1.5 rounded-lg border
    px-2.5 py-2
    text-xs font-semibold
    outline-none transition-colors
    focus-visible:ring-2
    focus-visible:ring-violet-500/40
    disabled:cursor-not-allowed
    disabled:opacity-50
    motion-reduce:transition-none
`;

const SECONDARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-slate-200
    bg-slate-50
    text-slate-600
    hover:border-violet-300
    hover:text-violet-600
    dark:border-white/[0.08]
    dark:bg-white/[0.035]
    dark:text-slate-300
    dark:hover:border-violet-500/30
    dark:hover:text-violet-300
`;

const PRIMARY_BUTTON_CLASS = `
    ${BUTTON_CLASS}

    border-violet-600
    bg-violet-600 text-white
    hover:border-violet-700
    hover:bg-violet-700
    dark:border-violet-500/40
    dark:hover:bg-violet-500
`;


// ============================================================
// HELPERS
// ============================================================

const cn = (...classes) =>
    classes.filter(Boolean).join(" ");

const normalizeText = (value) =>
    typeof value === "string"
        ? value.trim()
        : "";

const toFieldValue = (
    value,

    fallback = ""
) =>
    value === null ||
    value === undefined

        ? String(fallback)

        : String(value);


// ============================================================
// FILTER DRAFT
// ============================================================

const getFilterDraft = (
    params = {}
) => ({
    assignment_search:
        params.assignment_search ?? "",

    student_search:
        params.student_search ?? "",

    assignment_status:
        params.assignment_status || "all",

    topic:
        toFieldValue(params.topic),

    language:
        toFieldValue(params.language),

    assignment_page_size:
        toFieldValue(
            params.assignment_page_size,

            DASHBOARD_MATRIX_DEFAULTS.assignment_page_size
        ),

    student_page_size:
        toFieldValue(
            params.student_page_size,

            DASHBOARD_MATRIX_DEFAULTS.student_page_size
        ),
});


// ============================================================
// FILTER COMPARISON
// ============================================================

const getFilterKey = (params) =>
    JSON.stringify(
        getFilterDraft(params)
    );

const DEFAULT_FILTER_DRAFT =
    Object.freeze(
        getFilterDraft(
            DASHBOARD_MATRIX_DEFAULTS
        )
    );


// ============================================================
// BUILD NEXT MATRIX PARAMETERS
// ============================================================
//
// Assignment filters can change the available
// assignments and eligible student population.
//
// Student search changes only student pagination.
//
// Page-size changes reset only their own page.
//
// ============================================================

export const buildNextMatrixParams = (
    currentParams = {},

    changes = {}
) => {
    const current =
        normalizeDashboardMatrixParams({
            ...DASHBOARD_MATRIX_DEFAULTS,

            ...currentParams,
        });

    const next =
        normalizeDashboardMatrixParams({
            ...current,

            ...changes,
        });

    const currentDraft =
        getFilterDraft(current);

    const nextDraft =
        getFilterDraft(next);

    const assignmentFiltersChanged = [
        "assignment_search",

        "assignment_status",

        "topic",

        "language",
    ].some(
        (key) =>
            currentDraft[key] !== nextDraft[key]
    );

    const studentSearchChanged =
        currentDraft.student_search !==
        nextDraft.student_search;

    const assignmentPageSizeChanged =
        currentDraft.assignment_page_size !==
        nextDraft.assignment_page_size;

    const studentPageSizeChanged =
        currentDraft.student_page_size !==
        nextDraft.student_page_size;

    if (
        assignmentFiltersChanged ||
        assignmentPageSizeChanged
    ) {
        next.assignment_page = 1;
    }

    if (
        assignmentFiltersChanged ||
        studentSearchChanged ||
        studentPageSizeChanged
    ) {
        next.student_page = 1;
    }

    return next;
};


// ============================================================
// ACTIVE FILTER DETECTION
// ============================================================

export const hasActiveMentorProgressFilters = (
    params = {}
) => {
    const normalized =
        normalizeDashboardMatrixParams({
            ...DASHBOARD_MATRIX_DEFAULTS,

            ...params,
        });

    const draft =
        getFilterDraft(normalized);

    return FILTER_FIELDS.some(
        (key) =>
            draft[key] !==
            DEFAULT_FILTER_DRAFT[key]
    );
};


// ============================================================
// REFERENCE CATALOG OPTIONS
// ============================================================

const getCatalogOptions = (
    items,

    defaultLabel
) => {
    const result = [
        {
            value: "",

            label: defaultLabel,
        },
    ];

    const seen = new Set();

    if (!Array.isArray(items)) {
        return result;
    }

    items.forEach((item) => {
        const value =
            toFieldValue(item?.id);

        const label =
            normalizeText(item?.name);

        if (
            !value ||
            !label ||
            seen.has(value)
        ) {
            return;
        }

        seen.add(value);

        result.push({
            value,

            label,
        });
    });

    return result;
};


// ============================================================
// PAGE SIZE OPTIONS
// ============================================================

const getPageSizeOptions = (
    sizes
) =>
    sizes.map((size) => ({
        value: String(size),

        label: `${size} ta`,
    }));


// ============================================================
// OPTION LABEL HELPER
// ============================================================

const getOptionLabel = (
    options,

    value
) =>
    options.find(
        (option) =>
            option.value ===
            String(value)
    )?.label ??
    String(value);


// ============================================================
// ADVANCED FILTER COUNT
// ============================================================

const getAdvancedFilterCount = (
    draft
) => {
    const fields = [
        "assignment_status",

        "topic",

        "language",

        "assignment_page_size",

        "student_page_size",
    ];

    return fields.filter(
        (key) =>
            draft[key] !==
            DEFAULT_FILTER_DRAFT[key]
    ).length;
};


// ============================================================
// SEARCH INPUT
// ============================================================

const FilterSearchInput = memo(
    function FilterSearchInput({
        icon: Icon,

        label,

        placeholder,

        value,

        disabled,

        onChange,
    }) {
        return (
            <div className="
                relative min-w-[135px] flex-1
            ">
                <Icon
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="
                        pointer-events-none
                        absolute left-3 top-1/2
                        -translate-y-1/2
                        text-slate-400
                        dark:text-slate-500
                    "
                />

                <input
                    type="search"
                    autoComplete="off"
                    aria-label={label}
                    placeholder={placeholder}
                    value={value}
                    maxLength={SEARCH_MAX_LENGTH}
                    disabled={disabled}
                    onChange={(event) =>
                        onChange(
                            event.target.value
                        )
                    }
                    className={cn(
                        CONTROL_CLASS,

                        "py-2 pl-9 pr-3"
                    )}
                />
            </div>
        );
    }
);


// ============================================================
// SELECT FIELD
// ============================================================

const FilterSelect = memo(
    function FilterSelect({
        label,

        value,

        options,

        loading = false,

        disabled = false,

        onChange,
    }) {
        const fieldId = useId();

        const selectedValue =
            String(value);

        const hasSelectedOption =
            options.some(
                (option) =>
                    option.value === selectedValue
            );

        return (
            <div className="
                min-w-0 space-y-1.5
            ">
                <label
                    htmlFor={fieldId}
                    className="
                        block text-[11px]
                        font-medium
                        text-slate-600
                        dark:text-slate-400
                    "
                >
                    {label}
                </label>

                <select
                    id={fieldId}
                    value={selectedValue}
                    disabled={
                        disabled ||
                        loading
                    }
                    onChange={(event) =>
                        onChange(
                            event.target.value
                        )
                    }
                    className={cn(
                        CONTROL_CLASS,

                        "px-2.5 py-2"
                    )}
                >
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}

                    {!hasSelectedOption && (
                        <option value={selectedValue}>
                            {selectedValue}
                        </option>
                    )}
                </select>

                {loading && (
                    <span className="
                        block text-[10px]
                        text-slate-500
                        dark:text-slate-400
                    ">
                        Ma’lumotlar yuklanmoqda...
                    </span>
                )}
            </div>
        );
    }
);


// ============================================================
// ADVANCED FILTER BUTTON
// ============================================================

const AdvancedFilterButton = memo(
    function AdvancedFilterButton({
        expanded,

        count,

        panelId,

        disabled,

        onClick,
    }) {
        return (
            <button
                type="button"
                disabled={disabled}
                onClick={onClick}
                aria-expanded={expanded}
                aria-controls={
                    expanded
                        ? panelId
                        : undefined
                }
                className={cn(
                    SECONDARY_BUTTON_CLASS,

                    expanded && `
                        border-violet-300
                        text-violet-600
                        dark:border-violet-500/30
                        dark:bg-violet-500/10
                        dark:text-violet-300
                    `
                )}
            >
                <SlidersHorizontal
                    size={15}
                    aria-hidden="true"
                />

                Filtrlar

                {count > 0 && (
                    <span className="
                        inline-flex min-w-[17px]
                        justify-center rounded
                        bg-violet-100 px-1
                        text-[10px] font-bold
                        text-violet-700
                        dark:bg-violet-500/20
                        dark:text-violet-300
                    ">
                        {count}
                    </span>
                )}

                <ChevronDown
                    size={13}
                    className={cn(
                        `
                            transition-transform
                            motion-reduce:transition-none
                        `,

                        expanded && "rotate-180"
                    )}
                    aria-hidden="true"
                />
            </button>
        );
    }
);


// ============================================================
// ACTIVE FILTER CHIP
// ============================================================

const ActiveFilterChip = memo(
    function ActiveFilterChip({
        label,

        value,

        disabled,

        onRemove,
    }) {
        return (
            <button
                type="button"
                disabled={disabled}
                onClick={onRemove}
                title={`${label}: ${value} — olib tashlash`}
                aria-label={`${label} filtrini olib tashlash`}
                className="
                    inline-flex min-w-0
                    max-w-full items-center gap-1
                    rounded-md border
                    border-violet-200
                    bg-violet-50
                    px-2 py-1
                    text-[10px] font-medium
                    text-violet-700
                    outline-none
                    transition-colors
                    hover:bg-violet-100
                    focus-visible:ring-2
                    focus-visible:ring-violet-500/40
                    disabled:opacity-50
                    dark:border-violet-500/20
                    dark:bg-violet-500/10
                    dark:text-violet-300
                    dark:hover:bg-violet-500/15
                "
            >
                <span className="truncate">
                    {label}: {value}
                </span>

                <X
                    size={11}
                    className="shrink-0"
                    aria-hidden="true"
                />
            </button>
        );
    }
);


// ============================================================
// MAIN FILTER COMPONENT
// ============================================================

function MentorProgressFilters({
    params = DASHBOARD_MATRIX_DEFAULTS,

    topics = [],

    languages = [],

    topicsLoading = false,

    languagesLoading = false,

    loading = false,

    disabled = false,

    onChange,

    className = "",
}) {
    // ========================================================
    // LOCAL FILTER STATE
    // ========================================================

    const panelId = useId();

    const appliedFilterKey =
        getFilterKey(params);

    const appliedDraft = useMemo(
        () => JSON.parse(appliedFilterKey),

        [appliedFilterKey]
    );

    const [
        draft,
        setDraft,
    ] = useState(appliedDraft);

    const [
        advancedOpen,
        setAdvancedOpen,
    ] = useState(false);


    // ========================================================
    // SYNCHRONIZE APPLIED FILTERS
    // ========================================================
    //
    // Pagination changes do not discard unsaved
    // filter inputs.
    //
    // ========================================================

    useEffect(() => {
        setDraft(
            appliedDraft
        );
    }, [appliedDraft]);


    // ========================================================
    // REFERENCE OPTIONS
    // ========================================================

    const topicOptions = useMemo(
        () =>
            getCatalogOptions(
                topics,

                "Barcha mavzular"
            ),

        [topics]
    );

    const languageOptions = useMemo(
        () =>
            getCatalogOptions(
                languages,

                "Barcha tillar"
            ),

        [languages]
    );


    // ========================================================
    // CALCULATE NEXT PARAMETERS
    // ========================================================

    const nextParams =
        buildNextMatrixParams(
            params,

            draft
        );

    const hasChanges =
        getFilterKey(nextParams) !==
        appliedFilterKey;

    const hasAppliedFilters =
        hasActiveMentorProgressFilters(
            params
        );

    const advancedCount =
        getAdvancedFilterCount(
            appliedDraft
        );

    const interactionDisabled =
        disabled ||
        typeof onChange !== "function";


    // ========================================================
    // UPDATE LOCAL FIELD
    // ========================================================

    const updateField = (
        name,

        value
    ) => {
        if (interactionDisabled) {
            return;
        }

        setDraft(
            (previous) => ({
                ...previous,

                [name]: value,
            })
        );
    };


    // ========================================================
    // APPLY FILTERS
    // ========================================================

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            interactionDisabled ||
            !hasChanges
        ) {
            return;
        }

        onChange(
            nextParams
        );

        setAdvancedOpen(false);
    };


    // ========================================================
    // RESET FILTERS
    // ========================================================

    const handleReset = () => {
        if (interactionDisabled) {
            return;
        }

        setDraft(
            DEFAULT_FILTER_DRAFT
        );

        if (hasAppliedFilters) {
            onChange(
                normalizeDashboardMatrixParams(
                    DASHBOARD_MATRIX_DEFAULTS
                )
            );
        }

        setAdvancedOpen(false);
    };


    // ========================================================
    // REMOVE INDIVIDUAL ADVANCED FILTER
    // ========================================================

    const handleRemoveFilter = (
        key
    ) => {
        if (
            interactionDisabled ||
            hasChanges
        ) {
            return;
        }

        const updatedDraft = {
            ...appliedDraft,

            [key]:
                DEFAULT_FILTER_DRAFT[key],
        };

        setDraft(
            updatedDraft
        );

        onChange(
            buildNextMatrixParams(
                params,

                updatedDraft
            )
        );
    };


    // ========================================================
    // ACTIVE FILTER CHIPS
    // ========================================================

    const activeChips = [
        {
            key: "assignment_status",

            label: "Holat",

            value: getOptionLabel(
                ASSIGNMENT_STATUS_OPTIONS,

                appliedDraft.assignment_status
            ),
        },

        {
            key: "topic",

            label: "Mavzu",

            value: getOptionLabel(
                topicOptions,

                appliedDraft.topic
            ),
        },

        {
            key: "language",

            label: "Til",

            value: getOptionLabel(
                languageOptions,

                appliedDraft.language
            ),
        },

        {
            key: "assignment_page_size",

            label: "Topshiriqlar",

            value:
                `${appliedDraft.assignment_page_size} ta`,
        },

        {
            key: "student_page_size",

            label: "O‘quvchilar",

            value:
                `${appliedDraft.student_page_size} ta`,
        },
    ].filter(
        (item) =>
            appliedDraft[item.key] !==
            DEFAULT_FILTER_DRAFT[item.key]
    );


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <form
            onSubmit={handleSubmit}
            className={cn(
                PANEL_CLASS,

                className
            )}
            aria-label="O‘quvchilar natijalarini filtrlash"
            aria-busy={loading}
        >
            {/* COMPACT SEARCH TOOLBAR */}

            <div className="
                flex min-w-0 flex-wrap
                items-center gap-2 p-2.5
            ">
                <FilterSearchInput
                    icon={Users}
                    label="O‘quvchi qidirish"
                    placeholder="O‘quvchi qidirish..."
                    value={draft.student_search}
                    disabled={interactionDisabled}
                    onChange={(value) =>
                        updateField(
                            "student_search",

                            value
                        )
                    }
                />

                <FilterSearchInput
                    icon={Search}
                    label="Topshiriq qidirish"
                    placeholder="Topshiriq qidirish..."
                    value={draft.assignment_search}
                    disabled={interactionDisabled}
                    onChange={(value) =>
                        updateField(
                            "assignment_search",

                            value
                        )
                    }
                />

                <div className="
                    flex shrink-0 flex-wrap
                    items-center gap-2
                ">
                    <AdvancedFilterButton
                        expanded={advancedOpen}
                        count={advancedCount}
                        panelId={panelId}
                        disabled={interactionDisabled}
                        onClick={() =>
                            setAdvancedOpen(
                                (previous) => !previous
                            )
                        }
                    />

                    <button
                        type="button"
                        title="Filtrlarni tozalash"
                        aria-label="Filtrlarni tozalash"
                        disabled={
                            interactionDisabled ||
                            (
                                !hasAppliedFilters &&
                                !hasChanges
                            )
                        }
                        onClick={handleReset}
                        className={SECONDARY_BUTTON_CLASS}
                    >
                        <RotateCcw size={14} />
                    </button>

                    <button
                        type="submit"
                        disabled={
                            interactionDisabled ||
                            !hasChanges
                        }
                        className={PRIMARY_BUTTON_CLASS}
                    >
                        <Check size={15} />

                        Qo‘llash
                    </button>

                    {loading && (
                        <RefreshCw
                            size={15}
                            className="
                                shrink-0
                                text-violet-500
                                motion-safe:animate-spin
                            "
                            aria-label="Natijalar yangilanmoqda"
                        />
                    )}
                </div>
            </div>


            {/* ADVANCED FILTERS */}

            {advancedOpen && (
                <div
                    id={panelId}
                    className="
                        grid grid-cols-2
                        gap-3 border-t
                        border-slate-100
                        p-3
                        md:grid-cols-3
                        2xl:grid-cols-5
                        dark:border-white/[0.06]
                    "
                >
                    <FilterSelect
                        label="Topshiriq holati"
                        value={draft.assignment_status}
                        options={ASSIGNMENT_STATUS_OPTIONS}
                        disabled={interactionDisabled}
                        onChange={(value) =>
                            updateField(
                                "assignment_status",

                                value
                            )
                        }
                    />

                    <FilterSelect
                        label="Mavzu"
                        value={draft.topic}
                        options={topicOptions}
                        loading={topicsLoading}
                        disabled={interactionDisabled}
                        onChange={(value) =>
                            updateField(
                                "topic",

                                value
                            )
                        }
                    />

                    <FilterSelect
                        label="Dasturlash tili"
                        value={draft.language}
                        options={languageOptions}
                        loading={languagesLoading}
                        disabled={interactionDisabled}
                        onChange={(value) =>
                            updateField(
                                "language",

                                value
                            )
                        }
                    />

                    <FilterSelect
                        label="Topshiriqlar soni"
                        value={draft.assignment_page_size}
                        options={getPageSizeOptions(
                            ASSIGNMENT_PAGE_SIZES
                        )}
                        disabled={interactionDisabled}
                        onChange={(value) =>
                            updateField(
                                "assignment_page_size",

                                value
                            )
                        }
                    />

                    <FilterSelect
                        label="O‘quvchilar soni"
                        value={draft.student_page_size}
                        options={getPageSizeOptions(
                            STUDENT_PAGE_SIZES
                        )}
                        disabled={interactionDisabled}
                        onChange={(value) =>
                            updateField(
                                "student_page_size",

                                value
                            )
                        }
                    />
                </div>
            )}


            {/* CURRENT APPLIED FILTERS */}

            {activeChips.length > 0 && (
                <div className="
                    flex min-w-0 flex-wrap
                    items-center gap-1.5
                    border-t border-slate-100
                    px-2.5 py-2
                    dark:border-white/[0.06]
                ">
                    {activeChips.map((item) => (
                        <ActiveFilterChip
                            key={item.key}
                            label={item.label}
                            value={item.value}
                            disabled={
                                interactionDisabled ||
                                hasChanges
                            }
                            onRemove={() =>
                                handleRemoveFilter(
                                    item.key
                                )
                            }
                        />
                    ))}
                </div>
            )}

        </form>
    );
}


// ============================================================
// EXPORT
// ============================================================

export default memo(MentorProgressFilters);