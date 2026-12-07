import React, {
    memo,
} from "react";

import {
    AlertCircle,
    Check,
    ChevronRight,
    Code2,
    Eye,
    FileText,
    Layers3,
    Lock,
    Settings2,
    Users,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR CONTROL CENTER
// ASSIGNMENT FORM STEPS
// =========================================================
//
// - Five-step assignment wizard
// - Controlled navigation
// - Completed step indicators
// - Validation error indicators
// - Locked future steps
// - Dynamic progress
// - Responsive layout
// - Dark / light mode
// - Reduced motion support
//
// Validation and navigation permissions are
// controlled by the parent form.
//
// =========================================================


// =========================================================
// STEP IDENTIFIERS
// =========================================================

export const MENTOR_ASSIGNMENT_FORM_STEP = Object.freeze({
    BASIC: "basic",
    CONTENT: "content",
    RULES: "rules",
    AUDIENCE: "audience",
    PREVIEW: "preview",
});


// =========================================================
// STEP CONFIGURATION
// =========================================================

export const MENTOR_ASSIGNMENT_FORM_STEPS = Object.freeze([
    {
        id: MENTOR_ASSIGNMENT_FORM_STEP.BASIC,

        label: "Asosiy ma’lumotlar",
        shortLabel: "Asosiy",

        description: "Nom, mavzu, til va mukofot",

        Icon: FileText,
    },

    {
        id: MENTOR_ASSIGNMENT_FORM_STEP.CONTENT,

        label: "Topshiriq mazmuni",
        shortLabel: "Mazmun",

        description: "Markdown va Starter Code",

        Icon: Code2,
    },

    {
        id: MENTOR_ASSIGNMENT_FORM_STEP.RULES,

        label: "Topshiriq qoidalari",
        shortLabel: "Qoidalar",

        description: "Muddat va urinishlar soni",

        Icon: Settings2,
    },

    {
        id: MENTOR_ASSIGNMENT_FORM_STEP.AUDIENCE,

        label: "Auditoriya",
        shortLabel: "Auditoriya",

        description: "O‘quvchilar va bildirishnomalar",

        Icon: Users,
    },

    {
        id: MENTOR_ASSIGNMENT_FORM_STEP.PREVIEW,

        label: "Yakuniy ko‘rinish",
        shortLabel: "Preview",

        description: "Tekshirish va saqlash",

        Icon: Eye,
    },
].map((step) => Object.freeze(step)));


// =========================================================
// STEP VALIDATION
// =========================================================

export function isValidMentorAssignmentFormStep(value) {
    return MENTOR_ASSIGNMENT_FORM_STEPS.some(
        (step) => step.id === value
    );
}

export function getMentorAssignmentFormStepIndex(value) {
    return MENTOR_ASSIGNMENT_FORM_STEPS.findIndex(
        (step) => step.id === value
    );
}

function normalizeStepIds(values) {
    if (!Array.isArray(values)) {
        return [];
    }

    return [...new Set(
        values.filter(
            isValidMentorAssignmentFormStep
        )
    )];
}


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

const STATE_STYLES = {
    active: `
        border-cyan-200 bg-cyan-50

        dark:border-cyan-500/20
        dark:bg-cyan-500/[0.07]
    `,

    completed: `
        border-emerald-200/80 bg-emerald-50/60

        dark:border-emerald-500/15
        dark:bg-emerald-500/[0.035]
    `,

    error: `
        border-red-200 bg-red-50/80

        dark:border-red-500/20
        dark:bg-red-500/[0.05]
    `,

    idle: `
        border-transparent

        enabled:hover:border-slate-200
        enabled:hover:bg-slate-50

        dark:enabled:hover:border-[#263244]
        dark:enabled:hover:bg-white/[0.025]
    `,
};

const ICON_STYLES = {
    active: `
        border-cyan-200 bg-white
        text-cyan-700

        dark:border-cyan-500/20
        dark:bg-cyan-500/10
        dark:text-cyan-400
    `,

    completed: `
        border-emerald-200 bg-emerald-50
        text-emerald-700

        dark:border-emerald-500/15
        dark:bg-emerald-500/10
        dark:text-emerald-400
    `,

    error: `
        border-red-200 bg-red-50
        text-red-600

        dark:border-red-500/20
        dark:bg-red-500/10
        dark:text-red-400
    `,

    idle: `
        border-slate-200 bg-slate-50
        text-slate-500

        dark:border-[#263244]
        dark:bg-[#182333]
        dark:text-slate-400
    `,
};


// =========================================================
// STEP STATE
// =========================================================

function getStepState({
    active,
    completed,
    hasError,
}) {
    if (hasError) {
        return "error";
    }

    if (active) {
        return "active";
    }

    if (completed) {
        return "completed";
    }

    return "idle";
}


// =========================================================
// STEP BUTTON
// =========================================================

const FormStepButton = memo(function FormStepButton({
    step,
    index,

    active,
    completed,
    hasError,
    locked,
    disabled,

    onSelect,
}) {
    const state = getStepState({
        active,
        completed,
        hasError,
    });

    const unavailable =
        disabled ||
        locked ||
        typeof onSelect !== "function";

    const Icon = hasError
        ? AlertCircle
        : completed && !active
            ? Check
            : step.Icon;

    const stateLabel = hasError
        ? "Xatolik mavjud"
        : active
            ? "Joriy bosqich"
            : completed
                ? "Bajarilgan"
                : locked
                    ? "Hozircha yopiq"
                    : "Bajarilmagan";

    return (
        <button
            type="button"

            aria-current={active ? "step" : undefined}

            aria-label={
                `${index + 1}. ${step.label}. ${stateLabel}`
            }

            title={`${step.label} — ${stateLabel}`}

            disabled={unavailable}

            onClick={() => {
                if (!unavailable && !active) {
                    onSelect(step.id);
                }
            }}

            className={`
                group flex w-full min-w-0

                flex-col items-center gap-1.5

                rounded-lg border p-2

                text-left

                transition-colors duration-150

                disabled:cursor-default

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-cyan-500

                lg:flex-row
                lg:gap-2.5
                lg:p-2.5

                motion-reduce:transition-none

                ${STATE_STYLES[state]}

                ${locked ? "opacity-50" : ""}
            `}
        >

            {/* Step icon */}

            <div
                className={`
                    relative flex h-9 w-9

                    shrink-0 items-center
                    justify-center

                    rounded-lg border

                    ${ICON_STYLES[state]}
                `}
            >
                <Icon
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />

                {locked && (
                    <div
                        className="
                            absolute -bottom-1 -right-1

                            rounded border border-slate-200
                            bg-white p-0.5

                            dark:border-[#344256]
                            dark:bg-[#111925]
                        "
                    >
                        <Lock
                            size={10}
                            aria-hidden="true"
                        />
                    </div>
                )}

            </div>


            {/* Mobile label */}

            <span
                className={`
                    w-full break-words

                    text-center text-[10px]
                    font-semibold leading-tight

                    lg:hidden

                    ${
                        active
                            ? "text-cyan-700 dark:text-cyan-300"
                            : "text-slate-600 dark:text-slate-400"
                    }
                `}
            >
                {step.shortLabel}
            </span>


            {/* Desktop information */}

            <div className="hidden min-w-0 flex-1 lg:block">

                <p
                    className={`
                        break-words text-xs font-semibold

                        ${
                            active
                                ? "text-cyan-800 dark:text-cyan-300"
                                : "text-slate-800 dark:text-slate-200"
                        }
                    `}
                >
                    {step.label}
                </p>

                <p
                    className="
                        mt-1 break-words

                        text-[10px] leading-relaxed

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {step.description}
                </p>

                {hasError && (
                    <p
                        className="
                            mt-1 text-[10px] font-medium

                            text-red-600 dark:text-red-400
                        "
                    >
                        Maydonlarni tekshiring
                    </p>
                )}

            </div>


            {/* Desktop step number */}

            <span
                aria-hidden="true"

                className="
                    hidden shrink-0

                    font-mono text-[10px]

                    text-slate-400
                    dark:text-slate-500

                    lg:block
                "
            >
                {active ? (
                    <ChevronRight
                        size={15}
                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />
                ) : (
                    String(index + 1).padStart(2, "0")
                )}
            </span>

        </button>
    );
});


// =========================================================
// FORM PROGRESS
// =========================================================

const FormProgress = memo(function FormProgress({
    completedCount,
    totalSteps,
    activeIndex,
}) {
    const progress = Math.round(
        (completedCount / totalSteps) * 100
    );

    return (
        <div
            className="
                space-y-2.5

                border-t border-slate-200

                bg-slate-50/60

                p-3

                dark:border-[#263244]
                dark:bg-[#101925]
            "
        >

            <div className="flex items-center justify-between gap-2">

                <span
                    className="
                        text-[11px] font-medium

                        text-slate-600
                        dark:text-slate-300
                    "
                >
                    Jarayon
                </span>

                <span
                    className="
                        font-mono text-xs
                        font-bold tabular-nums

                        text-cyan-700
                        dark:text-cyan-400
                    "
                >
                    {progress}%
                </span>

            </div>

            <div
                role="progressbar"

                aria-label="Bajarilgan bosqichlar"

                aria-valuemin={0}
                aria-valuemax={totalSteps}

                aria-valuenow={completedCount}

                className="
                    h-1.5 overflow-hidden

                    rounded-full

                    bg-slate-200
                    dark:bg-[#263244]
                "
            >
                <div
                    className="
                        h-full rounded-full

                        bg-gradient-to-r
                        from-cyan-500 to-indigo-500

                        transition-[width] duration-300

                        motion-reduce:transition-none
                    "

                    style={{
                        width: `${progress}%`,
                    }}
                />
            </div>

            <div
                className="
                    flex flex-wrap items-center

                    justify-between gap-1

                    font-mono text-[10px]

                    text-slate-500
                    dark:text-slate-400
                "
            >
                <span>
                    {completedCount}/{totalSteps} bajarildi
                </span>

                <span>
                    STEP{" "}

                    {
                        String(activeIndex + 1)
                            .padStart(2, "0")
                    }

                    {" / "}

                    {
                        String(totalSteps)
                            .padStart(2, "0")
                    }
                </span>
            </div>

        </div>
    );
});


// =========================================================
// MAIN FORM STEPS
// =========================================================
//
// Props:
//
// activeStep:
//     Currently selected step ID.
//
// completedSteps:
//     IDs of successfully validated steps.
//
// errorSteps:
//     IDs containing validation errors.
//
// accessibleSteps:
//     Explicitly allowed navigation targets.
//
// disabled:
//     Locks navigation during pending mutations.
//
// onStepChange:
//     Parent callback receiving the requested step ID.
//
// =========================================================

function MentorAssignmentFormSteps({
    activeStep = MENTOR_ASSIGNMENT_FORM_STEP.BASIC,

    completedSteps = [],

    errorSteps = [],

    accessibleSteps = null,

    disabled = false,

    onStepChange,

    className = "",
}) {
    const currentStep =
        isValidMentorAssignmentFormStep(activeStep)
            ? activeStep
            : MENTOR_ASSIGNMENT_FORM_STEP.BASIC;

    const activeIndex =
        getMentorAssignmentFormStepIndex(currentStep);

    const totalSteps =
        MENTOR_ASSIGNMENT_FORM_STEPS.length;

    const errors =
        new Set(normalizeStepIds(errorSteps));

    const completed =
        new Set(
            normalizeStepIds(completedSteps)
                .filter((id) => !errors.has(id))
        );

    // Parent controls access to future steps.
    // Default navigation permits only the current
    // and previous steps.

    const accessible = new Set(
        Array.isArray(accessibleSteps)
            ? normalizeStepIds(accessibleSteps)
            : MENTOR_ASSIGNMENT_FORM_STEPS
                .slice(0, activeIndex + 1)
                .map((step) => step.id)
    );

    accessible.add(currentStep);

    const handleStepChange = (nextStep) => {
        if (
            disabled ||

            !accessible.has(nextStep) ||

            nextStep === currentStep ||

            typeof onStepChange !== "function"
        ) {
            return;
        }

        onStepChange(nextStep);
    };


    return (
        <nav
            aria-label="Topshiriq yaratish bosqichlari"

            className={`
                ${PANEL_CLASS}
                ${className}
            `}
        >

            {/* =============================================
                HEADER
            ============================================= */}

            <header
                className="
                    flex items-center justify-between gap-2

                    border-b border-slate-200

                    bg-slate-50/60

                    px-3 py-3

                    dark:border-[#263244]
                    dark:bg-white/[0.015]
                "
            >
                <div className="flex items-center gap-2">

                    <Layers3
                        size={17}
                        aria-hidden="true"
                        className="
                            text-cyan-600
                            dark:text-cyan-400
                        "
                    />

                    <h2
                        className="
                            text-xs font-bold

                            text-slate-900
                            dark:text-slate-100
                        "
                    >
                        Mission Builder
                    </h2>

                </div>

                <span
                    className="
                        font-mono text-[9px]

                        text-slate-500
                        dark:text-slate-400
                    "
                >
                    {totalSteps} STEPS
                </span>
            </header>


            {/* =============================================
                STEP NAVIGATION
            ============================================= */}

            <ol
                className="
                    grid min-w-0

                    grid-cols-5 gap-1

                    p-2

                    sm:gap-1.5

                    lg:grid-cols-1
                "
            >
                {MENTOR_ASSIGNMENT_FORM_STEPS.map(
                    (step, index) => (
                        <li
                            key={step.id}
                            className="min-w-0"
                        >
                            <FormStepButton
                                step={step}
                                index={index}

                                active={
                                    currentStep === step.id
                                }

                                completed={
                                    completed.has(step.id)
                                }

                                hasError={
                                    errors.has(step.id)
                                }

                                locked={
                                    !accessible.has(step.id)
                                }

                                disabled={disabled}

                                onSelect={
                                    handleStepChange
                                }
                            />
                        </li>
                    )
                )}
            </ol>


            {/* =============================================
                VALIDATED PROGRESS
            ============================================= */}

            <FormProgress
                completedCount={completed.size}

                totalSteps={totalSteps}

                activeIndex={activeIndex}
            />

        </nav>
    );
}


// =========================================================
// DEFAULT EXPORT
// =========================================================

export default memo(MentorAssignmentFormSteps);