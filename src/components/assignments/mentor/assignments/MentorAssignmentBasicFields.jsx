import React, {
    memo,
    useId,
} from "react";

import {
    AlertCircle,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    Code2,
    FileText,
    Gauge,
    Info,
    RefreshCw,
} from "lucide-react";

import {
    ASSIGNMENT_DIFFICULTY,
} from "../../../../../services/assignments/assignmentsApi";


// =========================================================
// FSOCIETY — MISSION BUILDER
// MENTOR ASSIGNMENT BASIC FIELDS
// =========================================================
//
// Features:
//
// - Controlled assignment title
// - Controlled short summary
// - Backend language catalog
// - Backend topic catalog
// - Difficulty selection cards
// - Character counters
// - Field-level validation errors
// - Catalog loading and retry
// - Create and edit mode support
// - Dark and light mode
// - Responsive layout
//
// No API requests.
// No direct Redux mutations.
//
// The parent form controller owns all form values.
//
// =========================================================


// =========================================================
// FIELD IDENTIFIERS
// =========================================================

export const MENTOR_ASSIGNMENT_BASIC_FIELD =
    Object.freeze({
        TITLE: "title",

        SUMMARY: "summary",

        LANGUAGE: "language",

        TOPIC: "topic",

        DIFFICULTY: "difficulty",
    });

const FIELD =
    MENTOR_ASSIGNMENT_BASIC_FIELD;


// =========================================================
// INITIAL FIELD VALUES
// =========================================================
//
// Catalog values are positive integer IDs stored
// as strings until the payload is constructed.
//
// =========================================================

export const INITIAL_MENTOR_ASSIGNMENT_BASIC_FIELDS =
    Object.freeze({
        title: "",

        summary: "",

        language: "",

        topic: "",

        difficulty:
            ASSIGNMENT_DIFFICULTY.EASY,
    });


// =========================================================
// DIFFICULTY CONFIGURATION
// =========================================================

const DIFFICULTY_OPTIONS = Object.freeze([

    {
        value:
            ASSIGNMENT_DIFFICULTY.EASY,

        label: "Oson",

        description:
            "Boshlang‘ich bilimlar",

        level: 1,

        text:
            "text-emerald-700 dark:text-emerald-400",

        bar:
            "bg-emerald-500",

        active: `
            border-emerald-400

            bg-emerald-50

            dark:border-emerald-500/35
            dark:bg-emerald-500/[0.07]
        `,
    },

    {
        value:
            ASSIGNMENT_DIFFICULTY.MEDIUM,

        label: "O‘rta",

        description:
            "Amaliy fikrlash",

        level: 2,

        text:
            "text-amber-700 dark:text-amber-400",

        bar:
            "bg-amber-500",

        active: `
            border-amber-400

            bg-amber-50

            dark:border-amber-500/35
            dark:bg-amber-500/[0.07]
        `,
    },

    {
        value:
            ASSIGNMENT_DIFFICULTY.HARD,

        label: "Qiyin",

        description:
            "Murakkab yechimlar",

        level: 3,

        text:
            "text-red-600 dark:text-red-400",

        bar:
            "bg-red-500",

        active: `
            border-red-400

            bg-red-50

            dark:border-red-500/35
            dark:bg-red-500/[0.07]
        `,
    },

]);


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0 overflow-hidden

    rounded-xl border

    border-slate-200
    bg-white

    shadow-sm

    dark:border-[#263244]
    dark:bg-[#111925]
`;

const BASE_INPUT_CLASS = `
    block w-full min-w-0

    rounded-lg border

    bg-slate-50

    px-3 py-2.5

    text-sm text-slate-900

    outline-none

    transition-colors duration-150

    placeholder:text-slate-400

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:bg-[#0b111b]
    dark:text-slate-100

    dark:placeholder:text-slate-500

    motion-reduce:transition-none
`;

const NORMAL_INPUT_CLASS = `
    border-slate-200

    focus:border-cyan-500
    focus:ring-2
    focus:ring-cyan-500/10

    dark:border-[#344256]
`;

const INVALID_INPUT_CLASS = `
    border-red-400

    focus:border-red-500
    focus:ring-2
    focus:ring-red-500/10

    dark:border-red-500/40
`;


// =========================================================
// VALUE VALIDATION
// =========================================================

const isRecord = (value) =>
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value);

const getText = (value) =>
    typeof value === "string"
        ? value
        : "";

const isPositiveIntegerString = (value) =>
    typeof value === "string" &&
    /^[1-9]\d*$/.test(value) &&
    Number.isSafeInteger(Number(value));


// =========================================================
// NORMALIZE CATALOG ID
// =========================================================
//
// Supports:
//
// - Numeric IDs
// - String IDs
// - Nested API objects with id or pk
//
// =========================================================

export function normalizeMentorAssignmentCatalogId(
    value
) {
    const raw =
        isRecord(value)
            ? value.id ?? value.pk
            : value;

    if (
        typeof raw !== "number" &&
        typeof raw !== "string"
    ) {
        return "";
    }

    const normalized =
        String(raw).trim();

    return isPositiveIntegerString(normalized)
        ? normalized
        : "";
}


// =========================================================
// NORMALIZE FIELD LIMIT
// =========================================================
//
// Limits are supplied by the form controller.
//
// Do not guess backend MAX_TITLE_LENGTH or
// MAX_SUMMARY_LENGTH values.
//
// =========================================================

function normalizeLimit(value) {
    return (
        Number.isSafeInteger(value) &&
        value > 0
    )
        ? value
        : null;
}


// =========================================================
// NORMALIZE DIFFICULTY
// =========================================================

function normalizeDifficulty(value) {
    return DIFFICULTY_OPTIONS.some(
        (item) => item.value === value
    )
        ? value
        : "";
}


// =========================================================
// NORMALIZE FORM VALUES
// =========================================================
//
// Preserve entered source text.
//
// Trimming and final payload normalization belong
// to the parent form controller.
//
// =========================================================

export function normalizeMentorAssignmentBasicFields(
    values
) {
    return {
        title:
            getText(values?.title),

        summary:
            getText(values?.summary),

        language:
            normalizeMentorAssignmentCatalogId(
                values?.language
            ),

        topic:
            normalizeMentorAssignmentCatalogId(
                values?.topic
            ),

        difficulty:
            normalizeDifficulty(
                values?.difficulty
            ),
    };
}


// =========================================================
// NORMALIZE FIELD ERROR
// =========================================================
//
// Supports DRF field error arrays:
//
// {
//     title: ["This field is required."]
// }
//
// Also supports a single validation message.
//
// Never render raw response objects.
//
// =========================================================

function normalizeFieldError(value) {
    if (typeof value === "string") {
        return value.trim();
    }

    if (Array.isArray(value)) {
        return value
            .filter(
                (item) =>
                    typeof item === "string" &&
                    Boolean(item.trim())
            )
            .join(" ");
    }

    if (isRecord(value)) {
        return typeof value.message === "string"
            ? value.message.trim()
            : "";
    }

    return "";
}


// =========================================================
// NORMALIZE CATALOG OPTIONS
// =========================================================
//
// Supports raw arrays and DRF pagination.
//
// Inactive entries are displayed but cannot
// be selected for a new assignment.
//
// =========================================================

function normalizeCatalogOptions(catalog) {
    const items =
        Array.isArray(catalog)
            ? catalog
            : Array.isArray(catalog?.results)
                ? catalog.results
                : [];

    const seen = new Set();

    return items.reduce((result, item) => {

        if (!isRecord(item)) {
            return result;
        }

        const value =
            normalizeMentorAssignmentCatalogId(
                item
            );

        const label =
            getText(item.name).trim();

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

            disabled:
                item.is_active === false,
        });

        return result;

    }, []);
}


// =========================================================
// BASIC FIELD VALIDATION
// =========================================================
//
// Client-side validation only.
//
// Backend validation remains authoritative.
//
// Optional limits must match assignments/validators.py.
//
// =========================================================

export function validateMentorAssignmentBasicFields(
    values,

    {
        titleMaxLength = null,

        summaryMaxLength = null,
    } = {}
) {
    const normalized =
        normalizeMentorAssignmentBasicFields(
            values
        );

    const titleLimit =
        normalizeLimit(titleMaxLength);

    const summaryLimit =
        normalizeLimit(summaryMaxLength);

    const errors = {};


    // Title validation.

    if (!normalized.title.trim()) {

        errors.title =
            "Topshiriq nomini kiriting.";

    } else if (
        titleLimit !== null &&
        Array.from(normalized.title.trim()).length >
            titleLimit
    ) {

        errors.title =
            `Topshiriq nomi ${titleLimit} belgidan oshmasligi kerak.`;
    }


    // Summary validation.

    if (
        summaryLimit !== null &&
        Array.from(normalized.summary).length >
            summaryLimit
    ) {
        errors.summary =
            `Qisqa tavsif ${summaryLimit} belgidan oshmasligi kerak.`;
    }


    // Catalog validation.

    if (!normalized.language) {
        errors.language =
            "Dasturlash tilini tanlang.";
    }

    if (!normalized.topic) {
        errors.topic =
            "Topshiriq mavzusini tanlang.";
    }


    // Difficulty validation.

    if (!normalized.difficulty) {
        errors.difficulty =
            "Qiyinlik darajasini tanlang.";
    }

    return errors;
}


// =========================================================
// FIELD LABEL
// =========================================================

const FieldLabel = memo(
    function FieldLabel({
        Icon,

        htmlFor,

        required = false,

        children,
    }) {
        return (
            <label
                htmlFor={htmlFor}

                className="
                    mb-2 flex min-w-0

                    items-center gap-1.5

                    text-xs font-semibold

                    text-slate-700
                    dark:text-slate-200
                "
            >

                {Icon && (
                    <Icon
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"

                        className="
                            shrink-0

                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />
                )}

                <span>{children}</span>

                {required && (
                    <span
                        aria-hidden="true"

                        className="
                            text-red-500
                            dark:text-red-400
                        "
                    >
                        *
                    </span>
                )}

            </label>
        );
    }
);


// =========================================================
// FIELD ERROR
// =========================================================

const FieldError = memo(
    function FieldError({
        id,
        error,
    }) {
        const message =
            normalizeFieldError(error);

        if (!message) {
            return null;
        }

        return (
            <p
                id={id}
                role="alert"

                className="
                    mt-1.5 flex items-start gap-1.5

                    break-words

                    text-[11px] leading-relaxed

                    text-red-600
                    dark:text-red-400
                "
            >

                <AlertCircle
                    size={14}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                />

                <span className="min-w-0">
                    {message}
                </span>

            </p>
        );
    }
);


// =========================================================
// CHARACTER COUNTER
// =========================================================

const CharacterCounter = memo(
    function CharacterCounter({
        value,
        maxLength,
    }) {
        const length =
            Array.from(getText(value)).length;

        const limit =
            normalizeLimit(maxLength);

        const exceeded =
            limit !== null &&
            length > limit;

        return (
            <span
                className={`
                    shrink-0

                    font-mono text-[10px]

                    tabular-nums

                    ${
                        exceeded
                            ? "text-red-600 dark:text-red-400"
                            : "text-slate-500 dark:text-slate-400"
                    }
                `}
            >
                {length}

                {limit !== null
                    ? ` / ${limit}`
                    : " belgi"}

            </span>
        );
    }
);


// =========================================================
// TEXT FIELD
// =========================================================

const AssignmentTextField = memo(
    function AssignmentTextField({
        field,

        Icon,

        label,

        value,

        placeholder,

        description,

        required = false,

        multiline = false,

        rows = 4,

        maxLength = null,

        error = null,

        disabled = false,

        onChange,

        onBlur,
    }) {

        const inputId =
            useId();

        const errorId =
            `${inputId}-error`;

        const descriptionId =
            `${inputId}-description`;

        const message =
            normalizeFieldError(error);

        const describedBy = [
            description
                ? descriptionId
                : null,

            message
                ? errorId
                : null,
        ]
            .filter(Boolean)
            .join(" ") || undefined;

        const inputClass = `
            ${BASE_INPUT_CLASS}

            ${
                message
                    ? INVALID_INPUT_CLASS
                    : NORMAL_INPUT_CLASS
            }
        `;


        // =================================================
        // CONTROLLED INPUT PROPS
        // =================================================

        const commonProps = {
            id: inputId,

            name: field,

            value,

            required,

            disabled,

            placeholder,

            "aria-invalid":
                Boolean(message),

            "aria-describedby":
                describedBy,

            onChange: (event) =>
                onChange(
                    field,
                    event.target.value
                ),

            onBlur: () => {
                if (typeof onBlur === "function") {
                    onBlur(field);
                }
            },
        };


        // =================================================
        // RENDER
        // =================================================

        return (
            <div className="min-w-0">

                <FieldLabel
                    Icon={Icon}

                    htmlFor={inputId}

                    required={required}
                >
                    {label}
                </FieldLabel>


                {/* Text input or textarea */}

                {multiline ? (

                    <textarea
                        {...commonProps}

                        rows={rows}

                        className={`
                            ${inputClass}

                            min-h-[100px]

                            resize-y
                        `}
                    />

                ) : (

                    <input
                        {...commonProps}

                        type="text"

                        autoComplete="off"

                        className={`
                            ${inputClass}

                            min-h-[42px]
                        `}
                    />

                )}


                {/* Field help and character count */}

                <div
                    className="
                        mt-1.5 flex min-w-0

                        flex-wrap items-start

                        justify-between gap-2
                    "
                >
                    {description && (
                        <p
                            id={descriptionId}

                            className="
                                min-w-0 flex-1

                                text-[11px] leading-relaxed

                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>
                    )}

                    <CharacterCounter
                        value={value}

                        maxLength={maxLength}
                    />

                </div>


                <FieldError
                    id={errorId}

                    error={message}
                />

            </div>
        );
    }
);


// =========================================================
// CATALOG SELECT
// =========================================================

const AssignmentCatalogSelect = memo(
    function AssignmentCatalogSelect({
        field,

        Icon,

        label,

        value,

        catalog,

        loading = false,

        catalogError = null,

        error = null,

        disabled = false,

        placeholder,

        onChange,

        onBlur,

        onRetry,
    }) {

        const inputId =
            useId();

        const errorId =
            `${inputId}-error`;

        const catalogStatusId =
            `${inputId}-catalog-status`;

        const options =
            normalizeCatalogOptions(
                catalog
            );

        const message =
            normalizeFieldError(error);

        const hasCatalogError =
            Boolean(catalogError);

        const hasSelectedOption =
            options.some(
                (option) =>
                    option.value === value
            );

        const activeOptions =
            options.filter(
                (option) =>
                    !option.disabled
            );

        const describedBy = [
            message
                ? errorId
                : null,

            loading ||
            hasCatalogError ||
            activeOptions.length === 0
                ? catalogStatusId
                : null,
        ]
            .filter(Boolean)
            .join(" ") || undefined;


        // =================================================
        // RENDER
        // =================================================

        return (
            <div className="min-w-0">

                <FieldLabel
                    Icon={Icon}

                    htmlFor={inputId}

                    required
                >
                    {label}
                </FieldLabel>


                {/* Select input */}

                <div className="relative">

                    <select
                        id={inputId}

                        name={field}

                        value={value}

                        required

                        disabled={
                            disabled ||
                            loading ||
                            hasCatalogError
                        }

                        aria-busy={loading}

                        aria-invalid={
                            Boolean(message)
                        }

                        aria-describedby={
                            describedBy
                        }

                        onChange={(event) =>
                            onChange(
                                field,

                                event.target.value
                            )
                        }

                        onBlur={() => {
                            if (
                                typeof onBlur === "function"
                            ) {
                                onBlur(field);
                            }
                        }}

                        className={`
                            ${BASE_INPUT_CLASS}

                            ${
                                message
                                    ? INVALID_INPUT_CLASS
                                    : NORMAL_INPUT_CLASS
                            }

                            min-h-[42px]

                            appearance-none

                            pr-9
                        `}
                    >

                        <option value="" disabled>

                            {loading
                                ? "Yuklanmoqda..."
                                : hasCatalogError
                                    ? "Yuklanmadi"
                                    : placeholder}

                        </option>


                        {/* Preserve existing edit value
                            while catalog is loading. */}

                        {value &&
                            !hasSelectedOption && (
                                <option
                                    value={value}
                                    disabled
                                >
                                    Tanlangan ID: {value}
                                </option>
                            )}


                        {/* Backend catalog items */}

                        {options.map((option) => (
                            <option
                                key={option.value}

                                value={option.value}

                                disabled={option.disabled}
                            >
                                {option.label}

                                {option.disabled
                                    ? " (Faol emas)"
                                    : ""}
                            </option>
                        ))}

                    </select>

                    <ChevronDown
                        size={17}
                        aria-hidden="true"

                        className="
                            pointer-events-none absolute

                            right-3 top-1/2

                            -translate-y-1/2

                            text-slate-400
                        "
                    />

                </div>


                {/* Catalog loading */}

                {loading && (
                    <p
                        id={catalogStatusId}

                        role="status"

                        className="
                            mt-1.5 flex items-center gap-1.5

                            text-[10px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >

                        <RefreshCw
                            size={12}
                            aria-hidden="true"

                            className="
                                motion-safe:animate-spin
                            "
                        />

                        Katalog yuklanmoqda...

                    </p>
                )}


                {/* Catalog error */}

                {!loading && hasCatalogError && (
                    <div
                        id={catalogStatusId}

                        className="
                            mt-1.5 flex flex-wrap

                            items-center gap-2
                        "
                    >

                        <span
                            role="alert"

                            className="
                                inline-flex items-center gap-1

                                text-[10px]

                                text-red-600
                                dark:text-red-400
                            "
                        >
                            <AlertCircle size={12} />

                            Katalog yuklanmadi.

                        </span>

                        {typeof onRetry === "function" && (
                            <button
                                type="button"

                                disabled={disabled}

                                onClick={onRetry}

                                className="
                                    inline-flex items-center gap-1

                                    rounded

                                    text-[10px] font-semibold

                                    text-cyan-700
                                    dark:text-cyan-400

                                    disabled:opacity-50

                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-cyan-500
                                "
                            >
                                <RefreshCw size={12} />

                                Qayta urinish

                            </button>
                        )}

                    </div>
                )}


                {/* Empty catalog */}

                {!loading &&
                    !hasCatalogError &&
                    activeOptions.length === 0 && (
                        <p
                            id={catalogStatusId}

                            className="
                                mt-1.5 text-[10px]

                                text-amber-700
                                dark:text-amber-400
                            "
                        >
                            Faol katalog elementlari mavjud emas.
                        </p>
                    )}


                {/* Validation error */}

                <FieldError
                    id={errorId}

                    error={message}
                />

            </div>
        );
    }
);


// =========================================================
// DIFFICULTY LEVEL BARS
// =========================================================

const DifficultyBars = memo(
    function DifficultyBars({
        level,
        colorClass,
    }) {
        return (
            <div
                aria-hidden="true"

                className="
                    flex h-7 shrink-0

                    items-end gap-1
                "
            >

                {[1, 2, 3].map((index) => (
                    <span
                        key={index}

                        className={`
                            w-1.5 rounded-sm

                            ${
                                index <= level
                                    ? colorClass
                                    : "bg-slate-200 dark:bg-[#344256]"
                            }
                        `}

                        style={{
                            height: 7 + index * 6,
                        }}
                    />
                ))}

            </div>
        );
    }
);


// =========================================================
// DIFFICULTY OPTION
// =========================================================

const DifficultyOption = memo(
    function DifficultyOption({
        option,

        name,

        selected,

        disabled,

        onChange,

        onBlur,

        errorId,
    }) {
        return (
            <label
                className={`
                    relative flex min-w-0

                    flex-col gap-2

                    rounded-lg border

                    p-3

                    transition-colors duration-150

                    focus-within:ring-2
                    focus-within:ring-cyan-500

                    motion-reduce:transition-none

                    ${
                        disabled
                            ? "cursor-not-allowed opacity-50"
                            : "cursor-pointer"
                    }

                    ${
                        selected
                            ? option.active
                            : `
                                border-slate-200

                                bg-slate-50

                                dark:border-[#263244]
                                dark:bg-[#0b111b]
                            `
                    }
                `}
            >

                <input
                    type="radio"

                    name={name}

                    value={option.value}

                    checked={selected}

                    disabled={disabled}

                    required

                    aria-describedby={errorId}

                    onChange={() =>
                        onChange(
                            FIELD.DIFFICULTY,
                            option.value
                        )
                    }

                    onBlur={() => {
                        if (typeof onBlur === "function") {
                            onBlur(FIELD.DIFFICULTY);
                        }
                    }}

                    className="sr-only"
                />


                {/* Level indicators */}

                <div
                    className="
                        flex items-start

                        justify-between gap-2
                    "
                >

                    <DifficultyBars
                        level={option.level}

                        colorClass={option.bar}
                    />

                    {selected ? (

                        <CheckCircle2
                            size={17}
                            aria-hidden="true"

                            className={option.text}
                        />

                    ) : (

                        <span
                            aria-hidden="true"

                            className="
                                h-4 w-4

                                rounded-full border

                                border-slate-300
                                dark:border-[#475569]
                            "
                        />

                    )}

                </div>


                {/* Difficulty label */}

                <div className="min-w-0">

                    <p
                        className={`
                            text-sm font-bold

                            ${option.text}
                        `}
                    >
                        {option.label}
                    </p>

                    <p
                        className="
                            mt-1 break-words

                            text-[10px] leading-relaxed

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        {option.description}
                    </p>

                </div>

            </label>
        );
    }
);


// =========================================================
// DIFFICULTY SELECTOR
// =========================================================

const DifficultySelector = memo(
    function DifficultySelector({
        value,

        error,

        disabled,

        onChange,

        onBlur,
    }) {

        const groupId =
            useId();

        const errorId =
            `${groupId}-error`;

        const message =
            normalizeFieldError(error);

        return (
            <fieldset
                disabled={disabled}

                aria-invalid={
                    Boolean(message)
                }

                aria-describedby={
                    message
                        ? errorId
                        : undefined
                }

                className="min-w-0"
            >

                <legend
                    className="
                        mb-2 flex items-center gap-1.5

                        text-xs font-semibold

                        text-slate-700
                        dark:text-slate-200
                    "
                >

                    <Gauge
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"

                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    Qiyinlik darajasi

                    <span
                        aria-hidden="true"
                        className="text-red-500"
                    >
                        *
                    </span>

                </legend>


                <div
                    className="
                        grid min-w-0

                        grid-cols-1 gap-2

                        min-[380px]:grid-cols-3
                    "
                >

                    {DIFFICULTY_OPTIONS.map(
                        (option) => (
                            <DifficultyOption
                                key={option.value}

                                option={option}

                                name={`${groupId}-difficulty`}

                                selected={
                                    option.value === value
                                }

                                disabled={disabled}

                                onChange={onChange}

                                onBlur={onBlur}

                                errorId={
                                    message
                                        ? errorId
                                        : undefined
                                }
                            />
                        )
                    )}

                </div>

                <FieldError
                    id={errorId}

                    error={message}
                />

            </fieldset>
        );
    }
);


// =========================================================
// BASIC FIELDS HEADER
// =========================================================

const BasicFieldsHeader = memo(
    function BasicFieldsHeader() {
        return (
            <header
                className="
                    flex min-w-0 items-center gap-3

                    border-b border-slate-200

                    bg-slate-50/60

                    p-3.5

                    dark:border-[#263244]
                    dark:bg-white/[0.015]

                    sm:p-4
                "
            >

                <div
                    className="
                        flex h-10 w-10

                        shrink-0 items-center
                        justify-center

                        rounded-lg border

                        border-cyan-200
                        bg-cyan-50
                        text-cyan-700

                        dark:border-cyan-500/15
                        dark:bg-cyan-500/[0.07]
                        dark:text-cyan-400
                    "
                >
                    <FileText
                        size={21}
                        strokeWidth={1.7}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">

                    <p
                        className="
                            font-mono text-[9px]

                            tracking-wider

                            text-cyan-700
                            dark:text-cyan-400
                        "
                    >
                        STEP 01 / BASIC INFORMATION
                    </p>

                    <h2
                        className="
                            mt-1 text-base font-bold

                            tracking-tight

                            text-slate-900
                            dark:text-white
                        "
                    >
                        Asosiy ma’lumotlar
                    </h2>

                    <p
                        className="
                            mt-1 text-[11px]

                            text-slate-500
                            dark:text-slate-400
                        "
                    >
                        Topshiriqning asosiy xususiyatlarini belgilang.
                    </p>

                </div>

            </header>
        );
    }
);


// =========================================================
// FORM INFORMATION
// =========================================================

function BasicFieldsInformation() {
    return (
        <div
            className="
                flex items-start gap-2

                rounded-lg border

                border-cyan-200
                bg-cyan-50/70

                p-3

                dark:border-cyan-500/15
                dark:bg-cyan-500/[0.04]
            "
        >

            <Info
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"

                className="
                    mt-0.5 shrink-0

                    text-cyan-700
                    dark:text-cyan-400
                "
            />

            <p
                className="
                    min-w-0 text-[11px]

                    leading-relaxed

                    text-cyan-800
                    dark:text-cyan-300
                "
            >
                Bu ma’lumotlar o‘quvchilarga
                topshiriqlar katalogida ko‘rinadi.
                Topshiriqning to‘liq sharti va
                boshlang‘ich kodi keyingi
                bosqichda kiritiladi.
            </p>

        </div>
    );
}


// =========================================================
// MAIN BASIC FIELDS COMPONENT
// =========================================================
//
// Props:
//
// values:
//     Controlled assignment form object.
//
// errors:
//     Client-side or backend field validation errors.
//
// languages:
//     Backend language catalog.
//
// topics:
//     Backend topic catalog.
//
// languagesLoading / topicsLoading:
//     Independent loading state.
//
// languagesError / topicsError:
//     Independent catalog errors.
//
// limits:
//     Confirmed backend field limits.
//
// disabled:
//     Disable editing.
//
// onChange(field, value):
//     Update one field without replacing other
//     assignment form values.
//
// onBlur(field):
//     Mark a field as touched.
//
// onRetryLanguages / onRetryTopics:
//     Reload a failed catalog.
//
// =========================================================

function MentorAssignmentBasicFields({
    values =
        INITIAL_MENTOR_ASSIGNMENT_BASIC_FIELDS,

    errors = {},

    languages = [],
    topics = [],

    languagesLoading = false,
    topicsLoading = false,

    languagesError = null,
    topicsError = null,

    limits = {},

    disabled = false,

    onChange,
    onBlur,

    onRetryLanguages,
    onRetryTopics,

    className = "",
}) {

    // =====================================================
    // NORMALIZED FORM VALUES
    // =====================================================

    const current =
        normalizeMentorAssignmentBasicFields(
            values
        );

    const titleMaxLength =
        normalizeLimit(
            limits?.title
        );

    const summaryMaxLength =
        normalizeLimit(
            limits?.summary
        );


    // =====================================================
    // INPUT PROTECTION
    // =====================================================

    const controlsDisabled =
        disabled ||
        typeof onChange !== "function";


    // =====================================================
    // HANDLE FIELD CHANGE
    // =====================================================

    const handleChange = (
        field,
        value
    ) => {
        if (
            controlsDisabled ||

            !Object.prototype.hasOwnProperty.call(
                INITIAL_MENTOR_ASSIGNMENT_BASIC_FIELDS,

                field
            )
        ) {
            return;
        }

        onChange(
            field,
            value
        );
    };


    // =====================================================
    // MAIN RENDER
    // =====================================================

    return (
        <section
            aria-label="Topshiriq asosiy ma’lumotlari"

            className={`
                ${PANEL_CLASS}

                ${className}
            `}
        >

            <BasicFieldsHeader />


            {/* =============================================
                FORM CONTENT
            ============================================= */}

            <div
                className="
                    min-w-0 space-y-4

                    p-3.5

                    sm:p-4
                "
            >

                {/* Assignment title */}

                <AssignmentTextField
                    field={FIELD.TITLE}

                    Icon={FileText}

                    label="Topshiriq nomi"

                    value={current.title}

                    placeholder="Masalan: Python Mini Bankomat"

                    description="Aniq va tushunarli nom kiriting."

                    required

                    maxLength={titleMaxLength}

                    error={errors?.title}

                    disabled={controlsDisabled}

                    onChange={handleChange}

                    onBlur={onBlur}
                />


                {/* =========================================
                    LANGUAGE AND TOPIC CATALOG
                ========================================= */}

                <div
                    className="
                        grid min-w-0

                        grid-cols-1 gap-3

                        sm:grid-cols-2
                    "
                >

                    <AssignmentCatalogSelect
                        field={FIELD.LANGUAGE}

                        Icon={Code2}

                        label="Dasturlash tili"

                        value={current.language}

                        catalog={languages}

                        placeholder="Dasturlash tilini tanlang"

                        loading={languagesLoading}

                        catalogError={languagesError}

                        error={errors?.language}

                        disabled={controlsDisabled}

                        onChange={handleChange}

                        onBlur={onBlur}

                        onRetry={onRetryLanguages}
                    />


                    <AssignmentCatalogSelect
                        field={FIELD.TOPIC}

                        Icon={BookOpen}

                        label="Topshiriq mavzusi"

                        value={current.topic}

                        catalog={topics}

                        placeholder="Mavzuni tanlang"

                        loading={topicsLoading}

                        catalogError={topicsError}

                        error={errors?.topic}

                        disabled={controlsDisabled}

                        onChange={handleChange}

                        onBlur={onBlur}

                        onRetry={onRetryTopics}
                    />

                </div>


                {/* =========================================
                    DIFFICULTY
                ========================================= */}

                <DifficultySelector
                    value={current.difficulty}

                    error={errors?.difficulty}

                    disabled={controlsDisabled}

                    onChange={handleChange}

                    onBlur={onBlur}
                />


                {/* =========================================
                    SHORT SUMMARY
                ========================================= */}

                <AssignmentTextField
                    field={FIELD.SUMMARY}

                    Icon={FileText}

                    label="Qisqa tavsif"

                    value={current.summary}

                    placeholder="Topshiriq haqida qisqacha ma’lumot yozing..."

                    description="Bu tavsif topshiriqlar katalogidagi kartada ko‘rsatiladi."

                    multiline

                    rows={4}

                    maxLength={summaryMaxLength}

                    error={errors?.summary}

                    disabled={controlsDisabled}

                    onChange={handleChange}

                    onBlur={onBlur}
                />


                {/* Information */}

                <BasicFieldsInformation />

            </div>

        </section>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorAssignmentBasicFields);