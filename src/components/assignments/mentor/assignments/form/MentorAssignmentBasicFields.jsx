
// src/components/assignments/mentor/assignments/form/MentorAssignmentBasicFields.jsx

import React, { memo, useId } from "react";

import {
    AlertCircle,
    AlignLeft,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Code2,
    Loader2,
    RefreshCw,
    SignalLow,
    SignalMedium,
    SignalHigh,
    Type,
} from "lucide-react";

import {
    ASSIGNMENT_FORM_LIMITS,
} from "../../../../../utils/assignments/assignmentFormConstants";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT BASIC FIELDS
// =========================================================

const INPUT_CLASS = `
    block w-full min-w-0 rounded-xl border
    border-slate-200 bg-slate-50/80
    px-3 py-3 text-sm text-slate-900

    outline-none transition-colors
    placeholder:text-slate-400

    focus:border-cyan-400
    focus:ring-2 focus:ring-cyan-500/10

    disabled:cursor-not-allowed
    disabled:opacity-60

    dark:border-white/[0.08]
    dark:bg-[#0a111b]
    dark:text-slate-100
    dark:focus:border-cyan-400/60

    motion-reduce:transition-none
`;

const ERROR_CLASS = `
    !border-rose-400/70
    focus:!border-rose-400
    focus:!ring-rose-500/10
`;

const LABEL_CLASS = `
    flex items-center gap-1.5
    text-xs font-bold text-slate-700
    dark:text-slate-200
`;


// =========================================================
// DIFFICULTY OPTIONS
// =========================================================

const DIFFICULTY_OPTIONS = [
    {
        value: "easy",
        label: "Oson",
        description: "Boshlang‘ich daraja",
        icon: SignalLow,
        colorClass: `
            text-emerald-600
            dark:text-emerald-400
        `,
        selectedClass: `
            border-emerald-300 bg-emerald-50
            dark:border-emerald-400/25
            dark:bg-emerald-400/[0.07]
        `,
    },
    {
        value: "medium",
        label: "O‘rta",
        description: "Amaliy bilimlar",
        icon: SignalMedium,
        colorClass: `
            text-amber-600
            dark:text-amber-400
        `,
        selectedClass: `
            border-amber-300 bg-amber-50
            dark:border-amber-400/25
            dark:bg-amber-400/[0.07]
        `,
    },
    {
        value: "hard",
        label: "Qiyin",
        description: "Murakkab yechimlar",
        icon: SignalHigh,
        colorClass: `
            text-rose-600
            dark:text-rose-400
        `,
        selectedClass: `
            border-rose-300 bg-rose-50
            dark:border-rose-400/25
            dark:bg-rose-400/[0.07]
        `,
    },
];


// =========================================================
// HELPERS
// =========================================================

const getText = (value) =>
    typeof value === "string"
        ? value
        : "";

const getLength = (value) =>
    Array.from(getText(value)).length;

const getId = (value) => {
    const id =
        value && typeof value === "object"
            ? value.id ?? value.pk
            : value;

    const normalized = String(id ?? "");

    return /^[1-9]\d*$/.test(normalized)
        ? normalized
        : "";
};

const getCatalogName = (item) => {
    return (
        getText(item?.name).trim() ||
        getText(item?.title).trim() ||
        getText(item?.label).trim() ||
        `#${getId(item)}`
    );
};

const getErrorMessage = (error) => {
    if (typeof error === "string") {
        return error;
    }

    if (Array.isArray(error)) {
        return error
            .map(getErrorMessage)
            .filter(Boolean)
            .join(" ");
    }

    if (typeof error?.message === "string") {
        return error.message;
    }

    return "";
};


// =========================================================
// FIELD ERROR
// =========================================================

function FieldError({ id, error }) {
    const message = getErrorMessage(error);

    if (!message) {
        return null;
    }

    return (
        <p
            id={id}
            role="alert"
            className="
                mt-2 flex items-start gap-1.5
                text-[11px] leading-relaxed
                text-rose-600
                dark:text-rose-400
            "
        >
            <AlertCircle
                size={14}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
            />

            {message}
        </p>
    );
}


// =========================================================
// CHARACTER COUNTER
// =========================================================

function CharacterCounter({ value, limit }) {
    const length = getLength(value);

    return (
        <span
            className={`
                font-mono text-[10px]
                font-medium
                ${length > limit
                    ? "text-rose-500"
                    : "text-slate-400"}
            `}
        >
            {length} / {limit}
        </span>
    );
}


// =========================================================
// CATALOG SELECT
// =========================================================

const CatalogSelect = memo(function CatalogSelect({
    name,
    label,
    icon: Icon,
    value,
    items = [],
    placeholder,
    loading = false,
    catalogError,
    error,
    disabled = false,
    onChange,
    onBlur,
    onRetry,
}) {
    const fieldId = useId();

    const normalizedValue = getId(value);

    const fieldError = getErrorMessage(error);

    const options = Array.isArray(items)
        ? items.filter((item) => Boolean(getId(item)))
        : [];

    const containsValue = options.some(
        (item) => getId(item) === normalizedValue
    );

    const catalogErrorMessage =
        getErrorMessage(catalogError) ||
        "Ma’lumotlarni yuklab bo‘lmadi.";

    return (
        <div className="min-w-0">
            <label
                htmlFor={fieldId}
                className={LABEL_CLASS}
            >
                <Icon
                    size={15}
                    className="text-cyan-600 dark:text-cyan-400"
                    aria-hidden="true"
                />

                {label}

                <span className="text-rose-500">*</span>
            </label>

            <div className="relative mt-2">
                <select
                    id={fieldId}
                    name={name}
                    value={normalizedValue}
                    required
                    disabled={disabled || loading}
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                        fieldError
                            ? `${fieldId}-error`
                            : undefined
                    }
                    onChange={(event) =>
                        onChange?.(name, event.target.value)
                    }
                    onBlur={() => onBlur?.(name)}
                    className={`
                        ${INPUT_CLASS}
                        appearance-none pr-10
                        ${fieldError ? ERROR_CLASS : ""}
                    `}
                >
                    <option value="">
                        {loading
                            ? "Yuklanmoqda..."
                            : placeholder}
                    </option>

                    {normalizedValue && !containsValue && (
                        <option value={normalizedValue}>
                            {getText(value?.name) ||
                                getText(value?.title) ||
                                `Tanlangan ID: ${normalizedValue}`}
                        </option>
                    )}

                    {options.map((item) => (
                        <option
                            key={getId(item)}
                            value={getId(item)}
                        >
                            {getCatalogName(item)}
                        </option>
                    ))}
                </select>

                {loading ? (
                    <Loader2
                        size={16}
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            right-3 top-1/2 -translate-y-1/2
                            text-cyan-500
                            motion-safe:animate-spin
                        "
                    />
                ) : (
                    <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            right-3 top-1/2 -translate-y-1/2
                            text-slate-400
                        "
                    />
                )}
            </div>

            <FieldError
                id={`${fieldId}-error`}
                error={fieldError}
            />

            {catalogError && (
                <div
                    role="alert"
                    className="
                        mt-2 rounded-lg border
                        border-rose-200 bg-rose-50
                        p-2.5

                        dark:border-rose-400/15
                        dark:bg-rose-400/[0.05]
                    "
                >
                    <p
                        className="
                            text-[11px]
                            text-rose-600
                            dark:text-rose-400
                        "
                    >
                        {catalogErrorMessage}
                    </p>

                    {typeof onRetry === "function" && (
                        <button
                            type="button"
                            disabled={disabled || loading}
                            onClick={onRetry}
                            className="
                                mt-2 inline-flex
                                items-center gap-1.5
                                text-[11px] font-semibold
                                text-cyan-700
                                disabled:opacity-50
                                dark:text-cyan-300
                            "
                        >
                            <RefreshCw size={13} />

                            Qayta yuklash
                        </button>
                    )}
                </div>
            )}

            {!loading &&
                !catalogError &&
                options.length === 0 && (
                    <p className="mt-2 text-[11px] text-slate-400">
                        Hozircha variantlar mavjud emas.
                    </p>
                )}
        </div>
    );
});


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentBasicFields = memo(
    function MentorAssignmentBasicFields({
        values = {},
        errors = {},

        topics = [],
        languages = [],

        topicsLoading = false,
        languagesLoading = false,

        topicsError = null,
        languagesError = null,

        onRetryTopics,
        onRetryLanguages,

        onFieldChange,
        onChange,
        onBlur,

        limits = ASSIGNMENT_FORM_LIMITS,
        disabled = false,
    }) {
        const fieldId = useId();

        const title = getText(values.title);

        const summary = getText(values.summary);

        const maxTitleLength =
            limits.maxTitleLength ??
            ASSIGNMENT_FORM_LIMITS.maxTitleLength;

        const maxSummaryLength =
            limits.maxSummaryLength ??
            ASSIGNMENT_FORM_LIMITS.maxSummaryLength;

        const changeField =
            onFieldChange ?? onChange;

        const isDisabled =
            disabled ||
            typeof changeField !== "function";

        const titleError =
            getErrorMessage(errors.title) ||
            (
                getLength(title) > maxTitleLength
                    ? `Sarlavha ${maxTitleLength} belgidan oshmasligi kerak.`
                    : ""
            );

        const summaryError =
            getErrorMessage(errors.summary) ||
            (
                getLength(summary) > maxSummaryLength
                    ? `Tavsif ${maxSummaryLength} belgidan oshmasligi kerak.`
                    : ""
            );

        const difficultyError =
            getErrorMessage(errors.difficulty);

        const handleChange = (name, value) => {
            if (!isDisabled) {
                changeField(name, value);
            }
        };

        return (
            <section
                aria-labelledby={`${fieldId}-heading`}
                className="
                    min-w-0 rounded-2xl border
                    border-slate-200/90
                    bg-white/95 p-3 shadow-sm

                    dark:border-white/[0.08]
                    dark:bg-[#101720]/95

                    sm:p-5
                "
            >
                {/* HEADER */}

                <div className="flex items-start gap-3">
                    <div
                        className="
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl
                            bg-cyan-50 text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >
                        <ClipboardList size={22} />
                    </div>

                    <div className="min-w-0">
                        <h2
                            id={`${fieldId}-heading`}
                            className="
                                text-sm font-bold
                                text-slate-900
                                dark:text-white
                                sm:text-base
                            "
                        >
                            Asosiy ma’lumotlar
                        </h2>

                        <p
                            className="
                                mt-1 text-xs leading-relaxed
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            Topshiriqning nomi, yo‘nalishi
                            va qiyinlik darajasini belgilang.
                        </p>
                    </div>
                </div>

                {/* FORM FIELDS */}

                <div className="mt-5 space-y-5">

                    {/* TITLE */}

                    <div>
                        <div
                            className="
                                flex items-center
                                justify-between gap-2
                            "
                        >
                            <label
                                htmlFor={`${fieldId}-title`}
                                className={LABEL_CLASS}
                            >
                                <Type
                                    size={15}
                                    className="text-cyan-500"
                                />

                                Topshiriq sarlavhasi

                                <span className="text-rose-500">
                                    *
                                </span>
                            </label>

                            <CharacterCounter
                                value={title}
                                limit={maxTitleLength}
                            />
                        </div>

                        <input
                            id={`${fieldId}-title`}
                            name="title"
                            type="text"
                            value={title}
                            required
                            disabled={isDisabled}
                            placeholder="Masalan: Mini bankomat dasturi"
                            aria-invalid={Boolean(titleError)}
                            aria-describedby={
                                titleError
                                    ? `${fieldId}-title-error`
                                    : undefined
                            }
                            onChange={(event) =>
                                handleChange(
                                    "title",
                                    event.target.value
                                )
                            }
                            onBlur={() => onBlur?.("title")}
                            className={`
                                ${INPUT_CLASS} mt-2
                                ${titleError ? ERROR_CLASS : ""}
                            `}
                        />

                        <FieldError
                            id={`${fieldId}-title-error`}
                            error={titleError}
                        />
                    </div>

                    {/* SUMMARY */}

                    <div>
                        <div
                            className="
                                flex items-center
                                justify-between gap-2
                            "
                        >
                            <label
                                htmlFor={`${fieldId}-summary`}
                                className={LABEL_CLASS}
                            >
                                <AlignLeft
                                    size={15}
                                    className="text-cyan-500"
                                />

                                Qisqa tavsif
                            </label>

                            <CharacterCounter
                                value={summary}
                                limit={maxSummaryLength}
                            />
                        </div>

                        <textarea
                            id={`${fieldId}-summary`}
                            name="summary"
                            value={summary}
                            rows={3}
                            disabled={isDisabled}
                            placeholder="Topshiriq haqida qisqacha yozing..."
                            aria-invalid={Boolean(summaryError)}
                            aria-describedby={
                                summaryError
                                    ? `${fieldId}-summary-error`
                                    : undefined
                            }
                            onChange={(event) =>
                                handleChange(
                                    "summary",
                                    event.target.value
                                )
                            }
                            onBlur={() => onBlur?.("summary")}
                            className={`
                                ${INPUT_CLASS}
                                mt-2 min-h-[90px]
                                resize-y leading-relaxed
                                ${summaryError ? ERROR_CLASS : ""}
                            `}
                        />

                        <FieldError
                            id={`${fieldId}-summary-error`}
                            error={summaryError}
                        />

                        <p
                            className="
                                mt-2 text-[11px]
                                text-slate-400
                            "
                        >
                            Ushbu tavsif topshiriq kartasida
                            ko‘rsatiladi. To‘ldirish ixtiyoriy.
                        </p>
                    </div>

                    {/* TOPIC AND LANGUAGE */}

                    <div
                        className="
                            grid grid-cols-1 gap-4
                            sm:grid-cols-2
                        "
                    >
                        <CatalogSelect
                            name="topic"
                            label="Topshiriq mavzusi"
                            icon={BookOpen}
                            value={values.topic}
                            items={topics}
                            placeholder="Mavzuni tanlang"
                            loading={topicsLoading}
                            catalogError={topicsError}
                            error={errors.topic}
                            disabled={isDisabled}
                            onChange={handleChange}
                            onBlur={onBlur}
                            onRetry={onRetryTopics}
                        />

                        <CatalogSelect
                            name="language"
                            label="Dasturlash tili"
                            icon={Code2}
                            value={values.language}
                            items={languages}
                            placeholder="Tilni tanlang"
                            loading={languagesLoading}
                            catalogError={languagesError}
                            error={errors.language}
                            disabled={isDisabled}
                            onChange={handleChange}
                            onBlur={onBlur}
                            onRetry={onRetryLanguages}
                        />
                    </div>

                    {/* DIFFICULTY */}

                    <fieldset
                        disabled={isDisabled}
                        aria-describedby={
                            difficultyError
                                ? `${fieldId}-difficulty-error`
                                : undefined
                        }
                        className="min-w-0"
                    >
                        <legend className={LABEL_CLASS}>
                            Qiyinlik darajasi

                            <span className="text-rose-500">
                                *
                            </span>
                        </legend>

                        <div
                            className="
                                mt-3 grid grid-cols-1 gap-2
                                min-[420px]:grid-cols-3
                            "
                        >
                            {DIFFICULTY_OPTIONS.map((option) => {
                                const Icon = option.icon;

                                const selected =
                                    values.difficulty ===
                                    option.value;

                                return (
                                    <label
                                        key={option.value}
                                        className={`
                                            relative flex min-w-0
                                            cursor-pointer flex-col
                                            items-center gap-2
                                            rounded-xl border
                                            p-3 text-center

                                            transition-colors

                                            focus-within:ring-2
                                            focus-within:ring-cyan-500

                                            ${
                                                selected
                                                    ? option.selectedClass
                                                    : `
                                                        border-slate-200
                                                        bg-slate-50/70
                                                        hover:border-cyan-300

                                                        dark:border-white/[0.08]
                                                        dark:bg-white/[0.025]
                                                    `
                                            }

                                            ${isDisabled
                                                ? "cursor-not-allowed opacity-60"
                                                : ""}
                                        `}
                                    >
                                        <input
                                            type="radio"
                                            name={`${fieldId}-difficulty`}
                                            value={option.value}
                                            checked={selected}
                                            required
                                            onChange={() =>
                                                handleChange(
                                                    "difficulty",
                                                    option.value
                                                )
                                            }
                                            className="sr-only"
                                        />

                                        {selected && (
                                            <CheckCircle2
                                                size={14}
                                                aria-hidden="true"
                                                className={`
                                                    absolute right-2 top-2
                                                    ${option.colorClass}
                                                `}
                                            />
                                        )}

                                        <Icon
                                            size={27}
                                            aria-hidden="true"
                                            className={option.colorClass}
                                        />

                                        <span
                                            className={`
                                                text-xs font-bold
                                                ${option.colorClass}
                                            `}
                                        >
                                            {option.label}
                                        </span>

                                        <span
                                            className="
                                                text-[10px]
                                                leading-relaxed
                                                text-slate-500
                                                dark:text-slate-400
                                            "
                                        >
                                            {option.description}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>

                        <FieldError
                            id={`${fieldId}-difficulty-error`}
                            error={difficultyError}
                        />
                    </fieldset>
                </div>
            </section>
        );
    }
);

export default MentorAssignmentBasicFields;
