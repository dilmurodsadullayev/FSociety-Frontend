// src/components/assignments/AssignmentFilters.jsx

import React, {
    memo,
    useId,
    useMemo,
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
} from "../../../services/assignments/assignmentsApi";


// =========================================================
// INITIAL FILTERS
// =========================================================

export const INITIAL_ASSIGNMENT_FILTERS = Object.freeze({
    language: "",
    topic: "",
    difficulty: "",
    status: "",
    audience: "",
});


// =========================================================
// FILTER OPTIONS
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
// NORMALIZE CATALOG OPTIONS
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
        <div className="min-w-0 space-y-1.5">

            {/* Label */}

            <label
                htmlFor={inputId}
                className="
                    flex items-center gap-1.5

                    text-[11px] font-medium

                    text-slate-500
                    dark:text-slate-400
                "
            >
                {Icon && (
                    <Icon
                        size={13}
                        aria-hidden="true"
                        className="shrink-0"
                    />
                )}

                {label}
            </label>


            {/* Select */}

            <div className="relative">

                <select
                    id={inputId}
                    value={normalizedValue}
                    disabled={disabled || loading}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error ? errorId : undefined
                    }
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="
                        h-10 w-full min-w-0

                        appearance-none rounded-lg

                        border border-slate-200
                        bg-slate-50/80

                        px-3 pr-8

                        text-xs font-medium
                        text-slate-700

                        outline-none

                        transition-colors duration-200

                        hover:border-cyan-400/60

                        focus:border-cyan-500
                        focus:ring-2
                        focus:ring-cyan-500/10

                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        dark:border-white/[0.08]
                        dark:bg-[#0b111b]
                        dark:text-slate-200

                        dark:focus:border-cyan-400/60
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
                            <option value={normalizedValue}>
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


                {/* Select icon */}

                {loading ? (
                    <RefreshCw
                        size={14}
                        aria-hidden="true"
                        className="
                            pointer-events-none
                            absolute right-2.5 top-1/2

                            -translate-y-1/2

                            text-cyan-500

                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className="
                            pointer-events-none
                            absolute right-2.5 top-1/2

                            -translate-y-1/2

                            text-slate-400
                        "
                    />
                )}

            </div>


            {/* Error */}

            {error && (
                <p
                    id={errorId}
                    className="
                        text-[10px]
                        text-red-600
                        dark:text-red-400
                    "
                >
                    Yuklanmadi
                </p>
            )}

        </div>
    );
});


// =========================================================
// FILTER CHIP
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

                rounded-md border

                border-cyan-200/80
                bg-cyan-50

                px-2 py-1

                text-[11px] font-medium
                text-cyan-700

                dark:border-cyan-500/15
                dark:bg-cyan-500/[0.08]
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

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-cyan-500
                "
            >
                <X
                    size={12}
                    aria-hidden="true"
                />
            </button>

        </span>
    );
});


// =========================================================
// ASSIGNMENT FILTERS
// =========================================================

function AssignmentFilters({
    children,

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

    // Closed by default to save vertical space.

    const [isOpen, setIsOpen] = useState(false);


    // =====================================================
    // CATALOG OPTIONS
    // =====================================================

    const languageOptions = useMemo(
        () => normalizeOptions(languages),
        [languages]
    );

    const topicOptions = useMemo(
        () => normalizeOptions(topics),
        [topics]
    );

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

    const hasCatalogError = Boolean(
        languagesError || topicsError
    );


    // =====================================================
    // CHANGE HANDLER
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
            aria-label="Topshiriqlarni qidirish va filtrlash"
            className="
                overflow-hidden

                rounded-xl border

                border-slate-200/90
                bg-white/90

                shadow-sm
                backdrop-blur-xl

                dark:border-white/[0.08]
                dark:bg-[#101720]/95
            "
        >

            {/* =========================================
                COMPACT TOOLBAR
            ========================================= */}

            <div
                className="
                    flex flex-col gap-2

                    p-2.5

                    sm:flex-row
                    sm:items-center
                    sm:p-3
                "
            >

                {/* Search from the parent page */}

                {children && (
                    <div className="min-w-0 flex-1">
                        {children}
                    </div>
                )}


                {/* Filter controls */}

                <div
                    className="
                        flex shrink-0
                        items-center gap-2
                    "
                >

                    <button
                        type="button"
                        onClick={() =>
                            setIsOpen(
                                (previous) => !previous
                            )
                        }
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className={`
                            inline-flex h-10
                            flex-1 items-center
                            justify-center gap-2

                            rounded-lg border
                            px-3

                            text-xs font-semibold

                            outline-none

                            transition-colors duration-200

                            focus-visible:ring-2
                            focus-visible:ring-cyan-500

                            sm:flex-none

                            motion-reduce:transition-none

                            ${
                                isOpen || activeCount > 0
                                    ? `
                                        border-cyan-300
                                        bg-cyan-50
                                        text-cyan-700

                                        dark:border-cyan-500/20
                                        dark:bg-cyan-500/10
                                        dark:text-cyan-300
                                    `
                                    : `
                                        border-slate-200
                                        bg-slate-50
                                        text-slate-600

                                        hover:border-cyan-300
                                        hover:text-cyan-700

                                        dark:border-white/[0.08]
                                        dark:bg-white/[0.035]
                                        dark:text-slate-300

                                        dark:hover:text-cyan-300
                                    `
                            }
                        `}
                    >
                        <SlidersHorizontal
                            size={16}
                            aria-hidden="true"
                        />

                        Filtrlar

                        {activeCount > 0 && (
                            <span
                                className="
                                    flex h-4 min-w-[16px]
                                    items-center justify-center

                                    rounded bg-cyan-600
                                    px-1

                                    text-[10px]
                                    text-white
                                "
                            >
                                {activeCount}
                            </span>
                        )}

                        <ChevronDown
                            size={13}
                            aria-hidden="true"
                            className={`
                                transition-transform
                                motion-reduce:transition-none

                                ${isOpen ? "rotate-180" : ""}
                            `}
                        />
                    </button>


                    {/* Reset filters */}

                    {activeCount > 0 && (
                        <button
                            type="button"
                            onClick={onReset}
                            title="Filtrlarni tozalash"
                            aria-label="Filtrlarni tozalash"
                            className="
                                flex h-10 w-10 shrink-0

                                items-center justify-center

                                rounded-lg border

                                border-slate-200
                                text-slate-500

                                hover:border-red-200
                                hover:bg-red-50
                                hover:text-red-600

                                dark:border-white/[0.08]
                                dark:text-slate-400

                                dark:hover:bg-red-500/10
                                dark:hover:text-red-400

                                focus-visible:ring-2
                                focus-visible:ring-cyan-500
                            "
                        >
                            <X
                                size={17}
                                aria-hidden="true"
                            />
                        </button>
                    )}

                </div>

            </div>


            {/* =========================================
                COLLAPSIBLE FILTER PANEL
            ========================================= */}

            <div
                id={panelId}
                hidden={!isOpen}
            >

                <div
                    className="
                        grid grid-cols-1 gap-3

                        border-t border-slate-200/70

                        px-3 py-3

                        sm:grid-cols-2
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


                {/* Catalog error */}

                {hasCatalogError && (
                    <div
                        role="alert"
                        className="
                            mx-3 mb-3

                            flex flex-wrap
                            items-center
                            justify-between gap-2

                            rounded-lg
                            bg-amber-50

                            px-3 py-2

                            text-xs text-amber-700

                            dark:bg-amber-500/10
                            dark:text-amber-300
                        "
                    >
                        <span>
                            Ayrim filtrlar yuklanmadi.
                        </span>

                        <button
                            type="button"
                            onClick={onRetryCatalog}
                            className="
                                inline-flex items-center gap-1.5
                                font-medium
                                hover:underline
                            "
                        >
                            <RefreshCw
                                size={12}
                                aria-hidden="true"
                            />

                            Qayta urinish
                        </button>
                    </div>
                )}

            </div>


            {/* =========================================
                ACTIVE FILTER CHIPS
            ========================================= */}

            {activeCount > 0 && (
                <div
                    className="
                        flex flex-wrap
                        items-center gap-1.5

                        border-t border-slate-200/70

                        px-3 py-2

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