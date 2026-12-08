
// src/components/assignments/mentor/assignments/form/MentorAssignmentSettingsFields.jsx

import React, {
    memo,
    useId,
} from "react";

import {
    AlertCircle,
    CalendarClock,
    Coins,
    Infinity as InfinityIcon,
    Info,
    MessageSquareCode,
    RefreshCw,
    Settings2,
    ShieldCheck,
    Target,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT SETTINGS
// =========================================================
//
// Responsibilities:
//
// - FCoin reward
// - Assignment deadline
// - Required code comments
// - Resubmission settings
// - Maximum submission attempts
// - Backend field validation errors
// - Controlled form state
// - Dark / light mode
// - Responsive design
//
// No API requests are sent by this component.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const PANEL_CLASS = `
    min-w-0

    rounded-2xl border

    border-slate-200/90
    bg-white/95

    p-3 shadow-sm

    sm:p-5

    dark:border-white/[0.08]
    dark:bg-[#101720]/95
`;

const INPUT_CLASS = `
    block min-h-[44px]

    w-full min-w-0

    rounded-xl border

    bg-slate-50/80

    px-3 py-2.5

    text-sm font-medium
    text-slate-800

    outline-none

    transition-colors

    placeholder:text-slate-400

    focus:ring-2

    disabled:cursor-not-allowed
    disabled:opacity-60

    dark:bg-white/[0.035]
    dark:text-slate-200
    dark:placeholder:text-slate-600

    motion-reduce:transition-none
`;

const LABEL_CLASS = `
    mb-2 block

    text-xs font-semibold
    text-slate-700

    dark:text-slate-200
`;

const HELP_CLASS = `
    mt-2

    text-[11px]
    leading-relaxed

    text-slate-500

    dark:text-slate-400
`;


// =========================================================
// ERROR HELPERS
// =========================================================

const getFieldError = (error) => {

    if (typeof error === "string") {
        return error;
    }

    if (Array.isArray(error)) {
        return error
            .map(getFieldError)
            .filter(Boolean)
            .join(" ");
    }

    if (typeof error?.message === "string") {
        return error.message;
    }

    return "";
};


const getInputClass = (hasError) => `
    ${INPUT_CLASS}

    ${
        hasError
            ? `
                border-rose-400

                focus:border-rose-400
                focus:ring-rose-500/10
            `
            : `
                border-slate-200

                focus:border-cyan-400
                focus:ring-cyan-500/10

                dark:border-white/10
                dark:focus:border-cyan-400
            `
    }
`;


// =========================================================
// DATE HELPERS
// =========================================================
//
// Assignment dates use Asia/Tashkent.
//
// The backend receives an ISO datetime containing
// timezone information.
//
// An empty deadline becomes null.
//
// =========================================================

const tashkentFormatter = new Intl.DateTimeFormat(
    "en-GB",
    {
        timeZone: "Asia/Tashkent",

        year: "numeric",
        month: "2-digit",
        day: "2-digit",

        hour: "2-digit",
        minute: "2-digit",

        hourCycle: "h23",
    }
);


const formatDeadlineInput = (value) => {

    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return "";
    }

    // Accept an existing datetime-local form value.

    if (
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/
            .test(value)
    ) {
        return value;
    }

    const date = new Date(value);

    if (
        !Number.isFinite(date.getTime())
    ) {
        return "";
    }

    const parts = Object.fromEntries(

        tashkentFormatter
            .formatToParts(date)
            .filter(
                (part) =>
                    part.type !== "literal"
            )
            .map(
                (part) => [
                    part.type,
                    part.value,
                ]
            )
    );

    return (
        `${parts.year}-${parts.month}-${parts.day}` +
        `T${parts.hour}:${parts.minute}`
    );
};


const normalizeDeadline = (value) => {

    if (!value) {
        return null;
    }

    // Asia/Tashkent currently uses UTC+05:00.

    const date = new Date(
        `${value}:00+05:00`
    );

    if (
        !Number.isFinite(date.getTime())
    ) {
        return null;
    }

    return date.toISOString();
};


// =========================================================
// NUMERIC HELPERS
// =========================================================

const normalizeNumber = (
    value,
    emptyValue = null
) => {

    if (value === "") {
        return emptyValue;
    }

    if (!/^\d+$/.test(value)) {
        return undefined;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number)
    ) {
        return undefined;
    }

    return number;
};


const getNumericError = ({
    value,
    min,
    max,
    label,
    nullable = false,
}) => {

    if (
        nullable &&
        (
            value === null ||
            value === undefined ||
            value === ""
        )
    ) {
        return "";
    }

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return `${label}ni kiriting.`;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < min
    ) {
        return (
            `${label} kamida ` +
            `${min} bo‘lishi kerak.`
        );
    }

    if (
        Number.isSafeInteger(max) &&
        number > max
    ) {
        return (
            `${label} ${max} dan ` +
            "oshmasligi kerak."
        );
    }

    return "";
};


// =========================================================
// FIELD ERROR
// =========================================================

const FieldError = memo(
    function FieldError({
        id,
        error,
    }) {

        if (!error) {
            return null;
        }

        return (
            <div
                id={id}
                role="alert"

                className="
                    mt-2 flex items-start gap-1.5

                    text-[11px]
                    leading-relaxed

                    text-rose-600

                    dark:text-rose-400
                "
            >

                <AlertCircle
                    size={14}

                    className="mt-0.5 shrink-0"

                    aria-hidden="true"
                />

                <span>
                    {error}
                </span>

            </div>
        );
    }
);


// =========================================================
// SETTINGS SWITCH
// =========================================================

const SettingsSwitch = memo(
    function SettingsSwitch({

        icon: Icon,

        title,
        description,

        checked = false,
        disabled = false,

        onChange,

        error = "",

    }) {

        const switchId = useId();

        return (
            <div
                className={`
                    rounded-xl border

                    p-3

                    ${
                        error
                            ? "border-rose-400/60"
                            : `
                                border-slate-200

                                dark:border-white/[0.08]
                            `
                    }

                    bg-slate-50/50

                    dark:bg-white/[0.025]
                `}
            >

                <div className="flex items-center gap-3">

                    <div
                        className="
                            flex h-10 w-10 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-cyan-50
                            text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >

                        <Icon
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                    </div>


                    {/* TEXT */}

                    <div className="min-w-0 flex-1">

                        <p
                            id={`${switchId}-label`}

                            className="
                                text-xs font-semibold

                                text-slate-800

                                dark:text-slate-200
                            "
                        >
                            {title}
                        </p>

                        <p
                            id={`${switchId}-description`}

                            className="
                                mt-1

                                text-[11px]
                                leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            {description}
                        </p>

                    </div>


                    {/* SWITCH */}

                    <button
                        type="button"
                        role="switch"

                        aria-checked={checked}

                        aria-labelledby={
                            `${switchId}-label`
                        }

                        aria-describedby={
                            error
                                ? `${switchId}-description ${switchId}-error`
                                : `${switchId}-description`
                        }

                        disabled={disabled}

                        onClick={() =>
                            onChange?.(!checked)
                        }

                        className={`
                            relative

                            inline-flex h-6 w-11

                            shrink-0 items-center

                            rounded-full

                            transition-colors

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500
                            focus-visible:ring-offset-2

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            dark:focus-visible:ring-offset-[#101720]

                            motion-reduce:transition-none

                            ${
                                checked
                                    ? "bg-cyan-600"
                                    : `
                                        bg-slate-300
                                        dark:bg-slate-700
                                    `
                            }
                        `}
                    >

                        <span
                            className={`
                                inline-block

                                h-[18px] w-[18px]

                                rounded-full

                                bg-white

                                shadow-sm

                                transition-transform

                                motion-reduce:transition-none

                                ${
                                    checked
                                        ? "translate-x-[23px]"
                                        : "translate-x-[3px]"
                                }
                            `}
                        />

                    </button>

                </div>

                <FieldError
                    id={`${switchId}-error`}
                    error={error}
                />

            </div>
        );
    }
);


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentSettingsFields = memo(
    function MentorAssignmentSettingsFields({

        values = {},
        errors = {},

        onFieldChange,

        // Optional atomic multi-field update.
        onFieldsChange,

        disabled = false,

        maxRewardCoins = null,
        maxSubmissionAttempts = null,

    }) {

        const fieldId = useId();

        const isDisabled =
            disabled ||
            typeof onFieldChange !== "function";


        // =================================================
        // SAFE VALUES
        // =================================================

        const rewardCoins =
            values?.reward_coins ?? 0;

        const requireComments =
            values?.require_comments !== false;

        const allowResubmission =
            values?.allow_resubmission !== false;

        const maxAttempts =
            values?.max_attempts ?? null;

        const deadline =
            formatDeadlineInput(
                values?.deadline
            );


        // =================================================
        // FIELD UPDATE
        // =================================================

        const updateField = (
            name,
            value
        ) => {

            if (isDisabled) {
                return;
            }

            onFieldChange(
                name,
                value
            );
        };


        const updateFields = (patch) => {

            if (isDisabled) {
                return;
            }

            if (
                typeof onFieldsChange === "function"
            ) {

                onFieldsChange(patch);

                return;
            }

            Object.entries(patch).forEach(
                ([name, value]) => {

                    onFieldChange(
                        name,
                        value
                    );
                }
            );
        };


        // =================================================
        // REWARD VALIDATION
        // =================================================

        const rewardError =
            getFieldError(
                errors?.reward_coins
            ) ||
            getNumericError({
                value: rewardCoins,

                min: 0,
                max: maxRewardCoins,

                label: "FCoin miqdori",
            });


        // =================================================
        // ATTEMPT VALIDATION
        // =================================================

        const attemptsError =
            getFieldError(
                errors?.max_attempts
            ) ||
            (
                !allowResubmission &&
                maxAttempts !== null &&
                Number(maxAttempts) !== 1

                    ? "Qayta topshirish o‘chirilganda faqat bitta urinish mumkin."

                    : getNumericError({
                        value: maxAttempts,

                        min: 1,
                        max: maxSubmissionAttempts,

                        label: "Urinishlar soni",

                        nullable: true,
                    })
            );


        // =================================================
        // DEADLINE VALIDATION
        // =================================================

        const deadlineTimestamp =
            deadline
                ? new Date(
                    `${deadline}:00+05:00`
                ).getTime()
                : null;

        const invalidDeadline =
            Boolean(values?.deadline) &&
            !deadline;

        const expiredDeadline =
            deadlineTimestamp !== null &&
            deadlineTimestamp <= Date.now();

        const deadlineError =
            getFieldError(
                errors?.deadline
            ) ||
            (
                invalidDeadline
                    ? "Topshirish muddati noto‘g‘ri."
                    : expiredDeadline
                        ? "Topshirish muddati kelajakdagi vaqt bo‘lishi kerak."
                        : ""
            );


        // =================================================
        // REWARD CHANGE
        // =================================================

        const handleRewardChange = (event) => {

            const value = normalizeNumber(
                event.target.value,
                ""
            );

            if (value === undefined) {
                return;
            }

            updateField(
                "reward_coins",
                value
            );
        };


        // =================================================
        // RESUBMISSION CHANGE
        // =================================================

        const handleResubmissionChange = (
            checked
        ) => {

            if (!checked) {

                updateFields({
                    allow_resubmission: false,
                    max_attempts: 1,
                });

                return;
            }

            updateFields({
                allow_resubmission: true,

                max_attempts:
                    maxAttempts === 1
                        ? null
                        : maxAttempts,
            });
        };


        // =================================================
        // ATTEMPTS CHANGE
        // =================================================

        const handleAttemptsChange = (event) => {

            const value = normalizeNumber(
                event.target.value,
                null
            );

            if (value === undefined) {
                return;
            }

            updateField(
                "max_attempts",
                value
            );
        };


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                className={PANEL_CLASS}

                aria-labelledby={`${fieldId}-title`}
            >

                {/* HEADER */}

                <div className="flex items-start gap-3">

                    <div
                        className="
                            flex h-11 w-11 shrink-0

                            items-center justify-center

                            rounded-xl

                            bg-cyan-50
                            text-cyan-700

                            dark:bg-cyan-400/10
                            dark:text-cyan-300
                        "
                    >

                        <Settings2
                            size={21}
                            strokeWidth={1.8}
                        />

                    </div>

                    <div className="min-w-0">

                        <h2
                            id={`${fieldId}-title`}

                            className="
                                text-sm font-bold

                                text-slate-900

                                sm:text-base

                                dark:text-white
                            "
                        >
                            Topshiriq sozlamalari
                        </h2>

                        <p
                            className="
                                mt-1

                                text-xs leading-relaxed

                                text-slate-500

                                dark:text-slate-400
                            "
                        >
                            Topshiriq qoidalari, mukofoti
                            va bajarish muddatini belgilang.
                        </p>

                    </div>

                </div>


                {/* REWARD & DEADLINE */}

                <div
                    className="
                        mt-5 grid grid-cols-1

                        items-start gap-4

                        lg:grid-cols-2
                    "
                >

                    {/* REWARD */}

                    <div className="min-w-0">

                        <label
                            htmlFor={`${fieldId}-reward`}

                            className={LABEL_CLASS}
                        >
                            FCoin mukofoti
                        </label>

                        <div className="relative">

                            <Coins
                                size={17}

                                className="
                                    pointer-events-none

                                    absolute left-3
                                    top-1/2

                                    -translate-y-1/2

                                    text-amber-500
                                "
                            />

                            <input
                                id={`${fieldId}-reward`}

                                name="reward_coins"

                                type="number"
                                inputMode="numeric"

                                min={0}

                                max={
                                    maxRewardCoins ??
                                    undefined
                                }

                                step={1}

                                value={rewardCoins}

                                onChange={
                                    handleRewardChange
                                }

                                disabled={isDisabled}

                                aria-invalid={
                                    Boolean(rewardError)
                                }

                                aria-describedby={
                                    `${fieldId}-reward-help` +
                                    (
                                        rewardError
                                            ? ` ${fieldId}-reward-error`
                                            : ""
                                    )
                                }

                                className={`
                                    ${getInputClass(
                                        Boolean(rewardError)
                                    )}

                                    pl-10 pr-16
                                `}
                            />

                            <span
                                className="
                                    pointer-events-none

                                    absolute right-3
                                    top-1/2

                                    -translate-y-1/2

                                    text-[10px] font-bold

                                    text-amber-600

                                    dark:text-amber-400
                                "
                            >
                                FCoin
                            </span>

                        </div>

                        <p
                            id={`${fieldId}-reward-help`}

                            className={HELP_CLASS}
                        >
                            Mentor yechimni tasdiqlagandan
                            keyin beriladigan maksimal mukofot.
                            0 — mukofotsiz topshiriq.
                        </p>

                        <FieldError
                            id={`${fieldId}-reward-error`}

                            error={rewardError}
                        />

                    </div>


                    {/* DEADLINE */}

                    <div className="min-w-0">

                        <div
                            className="
                                mb-2 flex items-center
                                justify-between gap-2
                            "
                        >

                            <label
                                htmlFor={`${fieldId}-deadline`}

                                className="
                                    text-xs font-semibold

                                    text-slate-700

                                    dark:text-slate-200
                                "
                            >
                                Topshirish muddati
                            </label>

                            {
                                values?.deadline && (
                                    <button
                                        type="button"

                                        disabled={isDisabled}

                                        onClick={() =>
                                            updateField(
                                                "deadline",
                                                null
                                            )
                                        }

                                        className="
                                            text-[10px] font-semibold

                                            text-cyan-700

                                            hover:underline

                                            disabled:opacity-50

                                            dark:text-cyan-400
                                        "
                                    >
                                        Tozalash
                                    </button>
                                )
                            }

                        </div>

                        <div className="relative">

                            <CalendarClock
                                size={16}

                                className="
                                    pointer-events-none

                                    absolute left-3
                                    top-1/2

                                    -translate-y-1/2

                                    text-cyan-600

                                    dark:text-cyan-400
                                "
                            />

                            <input
                                id={`${fieldId}-deadline`}

                                name="deadline"

                                type="datetime-local"

                                step={60}

                                min={
                                    formatDeadlineInput(
                                        new Date().toISOString()
                                    )
                                }

                                value={deadline}

                                onChange={(event) =>
                                    updateField(
                                        "deadline",
                                        normalizeDeadline(
                                            event.target.value
                                        )
                                    )
                                }

                                disabled={isDisabled}

                                aria-invalid={
                                    Boolean(deadlineError)
                                }

                                aria-describedby={
                                    `${fieldId}-deadline-help` +
                                    (
                                        deadlineError
                                            ? ` ${fieldId}-deadline-error`
                                            : ""
                                    )
                                }

                                className={`
                                    ${getInputClass(
                                        Boolean(deadlineError)
                                    )}

                                    pl-9

                                    dark:[color-scheme:dark]
                                `}
                            />

                        </div>

                        <p
                            id={`${fieldId}-deadline-help`}

                            className={HELP_CLASS}
                        >
                            Bo‘sh qoldirilsa vaqt chegarasi
                            bo‘lmaydi. Vaqt zonasi: UTC+5,
                            Toshkent.
                        </p>

                        <FieldError
                            id={`${fieldId}-deadline-error`}

                            error={deadlineError}
                        />

                    </div>

                </div>


                {/* SUBMISSION RULES */}

                <div className="mt-5 space-y-3">

                    <p
                        className="
                            text-xs font-semibold

                            text-slate-700

                            dark:text-slate-300
                        "
                    >
                        Topshirish qoidalari
                    </p>

                    <SettingsSwitch
                        icon={MessageSquareCode}

                        title="Kod commentlari majburiy"

                        description={
                            "O‘quvchi kodini commentlar " +
                            "orqali tushuntirishi kerak."
                        }

                        checked={requireComments}

                        disabled={isDisabled}

                        error={
                            getFieldError(
                                errors?.require_comments
                            )
                        }

                        onChange={(checked) =>
                            updateField(
                                "require_comments",
                                checked
                            )
                        }
                    />

                    <SettingsSwitch
                        icon={RefreshCw}

                        title="Qayta topshirishga ruxsat"

                        description={
                            "Mentor tuzatish so‘raganda " +
                            "o‘quvchi kodini qayta yuborishi mumkin."
                        }

                        checked={allowResubmission}

                        disabled={isDisabled}

                        error={
                            getFieldError(
                                errors?.allow_resubmission
                            )
                        }

                        onChange={
                            handleResubmissionChange
                        }
                    />

                </div>


                {/* MAXIMUM ATTEMPTS */}

                <div className="mt-5">

                    <label
                        htmlFor={`${fieldId}-attempts`}

                        className={LABEL_CLASS}
                    >
                        Maksimal urinishlar soni
                    </label>

                    <div
                        className="
                            flex flex-col gap-2

                            sm:flex-row
                        "
                    >

                        <div className="relative min-w-0 flex-1">

                            <Target
                                size={17}

                                className="
                                    pointer-events-none

                                    absolute left-3
                                    top-1/2

                                    -translate-y-1/2

                                    text-violet-500
                                "
                            />

                            <input
                                id={`${fieldId}-attempts`}

                                name="max_attempts"

                                type="number"
                                inputMode="numeric"

                                min={1}

                                max={
                                    maxSubmissionAttempts ??
                                    undefined
                                }

                                step={1}

                                value={
                                    allowResubmission
                                        ? maxAttempts ?? ""
                                        : 1
                                }

                                placeholder="Cheklanmagan"

                                onChange={
                                    handleAttemptsChange
                                }

                                disabled={
                                    isDisabled ||
                                    !allowResubmission
                                }

                                aria-invalid={
                                    Boolean(attemptsError)
                                }

                                aria-describedby={
                                    `${fieldId}-attempts-help` +
                                    (
                                        attemptsError
                                            ? ` ${fieldId}-attempts-error`
                                            : ""
                                    )
                                }

                                className={`
                                    ${getInputClass(
                                        Boolean(attemptsError)
                                    )}

                                    pl-10
                                `}
                            />

                        </div>

                        <button
                            type="button"

                            aria-pressed={
                                allowResubmission &&
                                maxAttempts === null
                            }

                            disabled={
                                isDisabled ||
                                !allowResubmission
                            }

                            onClick={() =>
                                updateField(
                                    "max_attempts",
                                    null
                                )
                            }

                            className={`
                                inline-flex min-h-[44px]

                                items-center justify-center
                                gap-2

                                rounded-xl border

                                px-4 py-2

                                text-xs font-semibold

                                transition-colors

                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-violet-500

                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                motion-reduce:transition-none

                                ${
                                    allowResubmission &&
                                    maxAttempts === null

                                        ? `
                                            border-violet-200
                                            bg-violet-50
                                            text-violet-700

                                            dark:border-violet-400/20
                                            dark:bg-violet-400/10
                                            dark:text-violet-300
                                        `

                                        : `
                                            border-slate-200
                                            bg-slate-50
                                            text-slate-600

                                            hover:border-violet-300

                                            dark:border-white/10
                                            dark:bg-white/[0.03]
                                            dark:text-slate-400
                                        `
                                }
                            `}
                        >

                            <InfinityIcon size={17}/>

                            Cheklanmagan

                        </button>

                    </div>

                    <p
                        id={`${fieldId}-attempts-help`}

                        className={HELP_CLASS}
                    >
                        {
                            allowResubmission

                                ? "Bo‘sh qoldirilsa topshirish urinishlari soni cheklanmaydi."

                                : "Qayta topshirish o‘chirilgan. O‘quvchiga faqat bitta urinish beriladi."
                        }
                    </p>

                    <FieldError
                        id={`${fieldId}-attempts-error`}

                        error={attemptsError}
                    />

                </div>


                {/* REWARD INFORMATION */}

                <div
                    className="
                        mt-5 flex items-start gap-2.5

                        rounded-xl border

                        border-amber-100
                        bg-amber-50/70

                        p-3

                        dark:border-amber-400/10
                        dark:bg-amber-400/[0.035]
                    "
                >

                    <Info
                        size={17}

                        className="
                            mt-0.5 shrink-0

                            text-amber-600

                            dark:text-amber-400
                        "
                    />

                    <div>

                        <p
                            className="
                                text-xs font-semibold

                                text-amber-800

                                dark:text-amber-300
                            "
                        >
                            FCoin mukofoti haqida
                        </p>

                        <p
                            className="
                                mt-1

                                text-[11px]
                                leading-relaxed

                                text-amber-700/80

                                dark:text-amber-200/60
                            "
                        >
                            Mukofot topshiriq yaratilganida
                            avtomatik berilmaydi.
                            O‘quvchining yechimi mentor
                            tomonidan tasdiqlangandan
                            keyin hisoblanadi.
                        </p>

                    </div>

                </div>


                {/* BACKEND VALIDATION NOTICE */}

                <div
                    className="
                        mt-3 flex items-center gap-2

                        text-[10px]

                        text-slate-500

                        dark:text-slate-400
                    "
                >

                    <ShieldCheck
                        size={14}

                        className="shrink-0 text-emerald-500"
                    />

                    Barcha sozlamalar backend tomonidan
                    qayta tekshiriladi.

                </div>

            </section>
        );
    }
);


export default MentorAssignmentSettingsFields;
