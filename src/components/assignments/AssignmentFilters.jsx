// src/components/assignments/AssignmentFilters.jsx

import React, {
    memo,
    useId,
    useState,
} from "react";

import {
    BookOpen,
    ChevronDown,
    Code2,
    Gauge,
    ListFilter,
    RefreshCw,
    SlidersHorizontal,
    Users,
    X,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
    ASSIGNMENT_STATUS,
    ASSIGNMENT_AUDIENCE,
} from "../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — ASSIGNMENT FILTERS
// =========================================================
//
// Features:
// - Controlled filter state
// - Server-side filtering support
// - Responsive collapsible filter panel
// - Independent catalog loading states
// - Active filter counter
// - Dark / light mode
// - Winter Background compatibility
// - Accessible native select controls
//
// =========================================================


// =========================================================
// INITIAL FILTER VALUES
// =========================================================

export const INITIAL_ASSIGNMENT_FILTERS = Object.freeze({
    language: "",
    topic: "",
    difficulty: "",
    status: "",
    audience: "",
});


// =========================================================
// DIFFICULTY OPTIONS
// =========================================================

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


// =========================================================
// STUDENT STATUS OPTIONS
// =========================================================

const STUDENT_STATUS_OPTIONS = [
    {
        value: ASSIGNMENT_STATUS.PUBLISHED,
        label: "E’lon qilingan",
    },
    {
        value: ASSIGNMENT_STATUS.CLOSED,
        label: "Yopilgan",
    },
];


// =========================================================
// MENTOR STATUS OPTIONS
// =========================================================

const MENTOR_STATUS_OPTIONS = [
    {
        value: ASSIGNMENT_STATUS.DRAFT,
        label: "Qoralama",
    },

    ...STUDENT_STATUS_OPTIONS,

    {
        value: ASSIGNMENT_STATUS.ARCHIVED,
        label: "Arxivlangan",
    },
];


// =========================================================
// AUDIENCE OPTIONS
// =========================================================

const AUDIENCE_OPTIONS = [
    {
        value: ASSIGNMENT_AUDIENCE.ALL,
        label: "Barcha foydalanuvchilar",
    },
    {
        value: ASSIGNMENT_AUDIENCE.SELECTED,
        label: "Tanlangan o‘quvchilar",
    },
];


// =========================================================
// CATALOG OPTION NORMALIZATION
// =========================================================

const normalizeOptions = (items) => {
    if (!Array.isArray(items)) {
        return [];
    }

    const seen = new Set();

    return items.reduce((options, item) => {
        const id = item?.id ?? item?.pk;
        const name = item?.name;

        if (
            id === null ||
            id === undefined ||
            !/^[1-9]\d*$/.test(String(id)) ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return options;
        }

        const value = String(id);

        if (seen.has(value)) {
            return options;
        }

        seen.add(value);

        options.push({
            value,
            label: name.trim(),
        });

        return options;
    }, []);
};


// =========================================================
// FILTER SELECT
// =========================================================

const FilterSelect = memo(function FilterSelect({
    label,
    Icon,
    value,
    options = [],
    placeholder,
    onChange,
    disabled = false,
    loading = false,
    error = null,
}) {
    const inputId = useId();

    const errorId = `${inputId}-error`;

    const normalizedValue = String(value ?? "");

    const hasSelectedOption = options.some(
        (option) =>
            option.value === normalizedValue
    );

    return (
        <div className="min-w-0 space-y-2">

            <label
                htmlFor={inputId}
                className="
                    flex items-center gap-1.5
                    text-xs font-medium
                    text-slate-600
                    dark:text-slate-400
                "
            >
                {Icon && (
                    <Icon
                        size={14}
                        aria-hidden="true"
                        className="shrink-0"
                    />
                )}

                {label}
            </label>

            <div className="relative">

                <select
                    id={inputId}
                    value={normalizedValue}
                    disabled={disabled || loading}
                    aria-describedby={
                        error ? errorId : undefined
                    }
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="
                        min-h-[44px] w-full min-w-0
                        appearance-none rounded-xl
                        border border-slate-200
                        bg-white px-3 py-2.5 pr-9
                        text-sm font-medium
                        text-slate-700
                        outline-none
                        transition-colors
                        hover:border-cyan-400
                        focus:border-cyan-500
                        focus:ring-2
                        focus:ring-cyan-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                        dark:border-slate-700
                        dark:bg-slate-950/80
                        dark:text-slate-200
                        dark:focus:border-cyan-400
                        dark:[color-scheme:dark]
                        motion-reduce:transition-none
                    "
                >

                    <option value="">
                        {loading
                            ? "Yuklanmoqda..."
                            : placeholder}
                    </option>

                    {normalizedValue &&
                        !hasSelectedOption && (
                            <option
                                value={normalizedValue}
                            >
                                Tanlangan qiymat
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

                {loading ? (
                    <RefreshCw
                        size={15}
                        aria-hidden="true"
                        className="
                            pointer-events-none
                            absolute right-3 top-1/2
                            -translate-y-1/2
                            text-slate-400
                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="
                            pointer-events-none
                            absolute right-3 top-1/2
                            -translate-y-1/2
                            text-slate-400
                        "
                    />
                )}

            </div>

            {error && (
                <p
                    id={errorId}
                    className="
                        text-[11px]
                        text-red-600
                        dark:text-red-400
                    "
                >
                    Ma’lumotlar yuklanmadi.
                </p>
            )}

        </div>
    );
});


// =========================================================
// ACTIVE FILTER CHIP
// =========================================================

const FilterChip = memo(function FilterChip({
    label,
    onRemove,
}) {
    return (
        <span
            className="
                inline-flex max-w-full
                items-center gap-1.5
                rounded-lg
                border border-cyan-200
                bg-cyan-50 px-2.5 py-1.5
                text-xs font-medium
                text-cyan-700
                dark:border-cyan-500/20
                dark:bg-cyan-500/10
                dark:text-cyan-300
            "
        >
            <span className="truncate">
                {label}
            </span>

            <button
                type="button"
                onClick={onRemove}
                aria-label={`${label} filtrini olib tashlash`}
                className="
                    shrink-0 rounded p-0.5
                    hover:bg-cyan-200/60
                    dark:hover:bg-cyan-500/20
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500
                "
            >
                <X
                    size={13}
                    aria-hidden="true"
                />
            </button>
        </span>
    );
});


// =========================================================
// ASSIGNMENT FILTERS COMPONENT
// =========================================================

function AssignmentFilters({
    filters = INITIAL_ASSIGNMENT_FILTERS,

    languages = [],
    topics = [],

    languagesLoading = false,
    topicsLoading = false,

    languagesError = null,
    topicsError = null,

    isMentor = false,

    onChange,
    onReset,
    onRetryCatalog,
}) {
    const panelId = useId();

    const [isOpen, setIsOpen] = useState(true);

    const languageOptions =
        normalizeOptions(languages);

    const topicOptions =
        normalizeOptions(topics);

    const statusOptions =
        isMentor
            ? MENTOR_STATUS_OPTIONS
            : STUDENT_STATUS_OPTIONS;


    // =====================================================
    // FILTER CONFIGURATION
    // =====================================================

    const fields = [
        {
            name: "language",
            label: "Dasturlash tili",
            Icon: Code2,
            options: languageOptions,
            placeholder: "Barcha tillar",
            loading: languagesLoading,
            error: languagesError,
            disabled: Boolean(languagesError),
        },
        {
            name: "topic",
            label: "Mavzu",
            Icon: BookOpen,
            options: topicOptions,
            placeholder: "Barcha mavzular",
            loading: topicsLoading,
            error: topicsError,
            disabled: Boolean(topicsError),
        },
        {
            name: "difficulty",
            label: "Murakkablik",
            Icon: Gauge,
            options: DIFFICULTY_OPTIONS,
            placeholder: "Barchasi",
        },
        {
            name: "status",
            label: "Holati",
            Icon: ListFilter,
            options: statusOptions,
            placeholder: "Barcha holatlar",
        },
        {
            name: "audience",
            label: "Auditoriya",
            Icon: Users,
            options: AUDIENCE_OPTIONS,
            placeholder: "Barcha auditoriyalar",
        },
    ];


    // =====================================================
    // ACTIVE FILTERS
    // =====================================================

    const activeFields = fields.filter(
        (field) =>
            Boolean(filters[field.name])
    );

    const activeCount = activeFields.length;

    const hasCatalogError =
        Boolean(languagesError || topicsError);


    // =====================================================
    // UPDATE FILTER
    // =====================================================

    const handleChange = (name, value) => {
        onChange?.({
            ...INITIAL_ASSIGNMENT_FILTERS,
            ...filters,
            [name]: value,
        });
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Topshiriq filtrlari"
            className="
                overflow-hidden rounded-2xl
                border border-slate-200/80
                bg-white/80
                shadow-sm backdrop-blur-md
                dark:border-white/[0.08]
                dark:bg-[#101720]/85
            "
        >

            {/* FILTER HEADER */}

            <div
                className="
                    flex items-center
                    justify-between gap-3
                    p-4 sm:p-5
                "
            >
                <button
                    type="button"
                    onClick={() =>
                        setIsOpen((previous) => !previous)
                    }
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="
                        flex min-w-0 items-center gap-2
                        rounded-lg text-left
                        focus-visible:ring-2
                        focus-visible:ring-cyan-500
                    "
                >
                    <SlidersHorizontal
                        size={19}
                        aria-hidden="true"
                        className="
                            shrink-0 text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <span
                        className="
                            truncate text-sm font-semibold
                            text-slate-800
                            dark:text-slate-200
                        "
                    >
                        Filtrlar
                    </span>

                    {activeCount > 0 && (
                        <span
                            className="
                                flex h-5 min-w-[20px]
                                items-center justify-center
                                rounded-full bg-cyan-600
                                px-1 text-[10px]
                                font-bold text-white
                            "
                        >
                            {activeCount}
                        </span>
                    )}

                    <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={`
                            shrink-0 text-slate-400
                            transition-transform
                            motion-reduce:transition-none
                            ${isOpen ? "rotate-180" : ""}
                        `}
                    />

                </button>

                <button
                    type="button"
                    onClick={onReset}
                    disabled={activeCount === 0}
                    className="
                        inline-flex shrink-0
                        items-center gap-1.5
                        rounded-lg px-2 py-1.5
                        text-xs font-medium
                        text-slate-500
                        hover:bg-slate-100
                        hover:text-cyan-700
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                        dark:text-slate-400
                        dark:hover:bg-white/[0.05]
                        dark:hover:text-cyan-400
                    "
                >
                    <RefreshCw
                        size={13}
                        aria-hidden="true"
                    />

                    Tozalash
                </button>

            </div>


            {/* FILTER PANEL */}

            <div
                id={panelId}
                hidden={!isOpen}
            >
                <div
                    className="
                        grid grid-cols-1 gap-4
                        border-t border-slate-200/70
                        p-4
                        sm:grid-cols-2 sm:p-5
                        lg:grid-cols-3
                        xl:grid-cols-5
                        dark:border-white/[0.06]
                    "
                >
                    {fields.map((field) => (
                        <FilterSelect
                            key={field.name}
                            label={field.label}
                            Icon={field.Icon}
                            value={filters[field.name] ?? ""}
                            options={field.options}
                            placeholder={field.placeholder}
                            loading={field.loading}
                            error={field.error}
                            disabled={field.disabled}
                            onChange={(value) =>
                                handleChange(
                                    field.name,
                                    value
                                )
                            }
                        />
                    ))}
                </div>

                {hasCatalogError && (
                    <div
                        role="alert"
                        className="
                            mx-4 mb-4 flex flex-wrap
                            items-center justify-between gap-2
                            rounded-lg bg-amber-50
                            p-3 text-xs text-amber-700
                            dark:bg-amber-500/10
                            dark:text-amber-300
                            sm:mx-5
                        "
                    >
                        <span>
                            Ayrim filtrlar yuklanmadi.
                        </span>

                        <button
                            type="button"
                            onClick={onRetryCatalog}
                            className="
                                font-semibold underline
                                underline-offset-2
                            "
                        >
                            Qayta urinish
                        </button>
                    </div>
                )}

            </div>


            {/* ACTIVE FILTERS */}

            {activeCount > 0 && (
                <div
                    className="
                        flex flex-wrap items-center gap-2
                        border-t border-slate-200/70
                        px-4 py-3 sm:px-5
                        dark:border-white/[0.06]
                    "
                >
                    {activeFields.map((field) => {
                        const selectedOption =
                            field.options.find(
                                (option) =>
                                    option.value ===
                                    String(filters[field.name])
                            );

                        return (
                            <FilterChip
                                key={field.name}
                                label={
                                    selectedOption?.label ??
                                    field.label
                                }
                                onRemove={() =>
                                    handleChange(
                                        field.name,
                                        ""
                                    )
                                }
                            />
                        );
                    })}
                </div>
            )}

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(AssignmentFilters);