
// src/components/assignments/mentor/assignments/form/MentorAssignmentFormSteps.jsx

import React, { memo } from "react";

import {
    AlertCircle,
    Check,
    ClipboardList,
    Code2,
    Eye,
    Settings2,
    Users,
} from "lucide-react";


// =========================================================
// FSOCIETY — ASSIGNMENT FORM STEPS
// =========================================================

const FORM_STEPS = Object.freeze([
    {
        id: "basic",
        title: "Asosiy",
        description: "Asosiy ma’lumotlar",
        icon: ClipboardList,
    },
    {
        id: "content",
        title: "Mazmun",
        description: "Topshiriq sharti va kod",
        icon: Code2,
    },
    {
        id: "rules",
        title: "Qoidalar",
        description: "Mukofot va cheklovlar",
        icon: Settings2,
    },
    {
        id: "audience",
        title: "Auditoriya",
        description: "O‘quvchilar va xabarlar",
        icon: Users,
    },
    {
        id: "preview",
        title: "Preview",
        description: "Yakuniy tekshiruv",
        icon: Eye,
    },
]);


// =========================================================
// STEP BUTTON
// =========================================================

const StepButton = memo(function StepButton({
    step,
    index,
    active,
    completed,
    visited,
    hasError,
    disabled,
    onClick,
}) {
    const Icon = hasError
        ? AlertCircle
        : completed && !active
            ? Check
            : step.icon;

    const stateClass = hasError
        ? `
            border-rose-200 bg-rose-50 text-rose-700
            dark:border-rose-400/20
            dark:bg-rose-400/10 dark:text-rose-300
        `
        : active
            ? `
                border-cyan-300 bg-cyan-50 text-cyan-700
                dark:border-cyan-400/25
                dark:bg-cyan-400/10 dark:text-cyan-300
            `
            : completed
                ? `
                    border-emerald-200 bg-emerald-50
                    text-emerald-700
                    dark:border-emerald-400/15
                    dark:bg-emerald-400/10
                    dark:text-emerald-300
                `
                : `
                    border-slate-200 bg-slate-50
                    text-slate-500
                    dark:border-white/[0.08]
                    dark:bg-white/[0.035]
                    dark:text-slate-400
                `;

    return (
        <button
            type="button"
            aria-current={active ? "step" : undefined}
            aria-label={`${index + 1}. ${step.description}${
                hasError
                    ? ", xatolik mavjud"
                    : completed
                        ? ", yakunlangan"
                        : ""
            }`}
            disabled={disabled}
            onClick={() => onClick?.(step.id)}
            className={`
                group relative flex min-w-0 flex-col
                items-center gap-2 rounded-xl border
                p-2.5 text-center
                transition-colors

                hover:border-cyan-400
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-cyan-500

                disabled:cursor-not-allowed
                disabled:opacity-60

                sm:p-3

                motion-reduce:transition-none

                ${stateClass}
            `}
        >
            <span
                aria-hidden="true"
                className="
                    absolute right-1.5 top-1
                    font-mono text-[9px] opacity-60
                    sm:right-2 sm:top-2
                "
            >
                {String(index + 1).padStart(2, "0")}
            </span>

            <span
                className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-xl bg-current/[0.07]
                    sm:h-10 sm:w-10
                "
            >
                <Icon
                    size={19}
                    strokeWidth={1.9}
                    aria-hidden="true"
                />
            </span>

            <span
                className="
                    max-w-full break-words
                    text-[10px] font-bold
                    sm:text-xs
                "
            >
                {step.title}
            </span>

            <span
                className="
                    hidden text-[10px] leading-relaxed
                    opacity-75 lg:block
                "
            >
                {step.description}
            </span>

            {active && (
                <span
                    aria-hidden="true"
                    className="
                        absolute inset-x-3 bottom-0
                        h-0.5 rounded-full bg-cyan-500
                    "
                />
            )}

            {visited && !completed && !active && !hasError && (
                <span
                    aria-hidden="true"
                    className="
                        absolute bottom-1.5 right-1.5
                        h-1.5 w-1.5 rounded-full
                        bg-slate-400
                    "
                />
            )}
        </button>
    );
});


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentFormSteps = memo(
    function MentorAssignmentFormSteps({
        activeStep = "basic",
        completedSteps = [],
        visitedSteps = [],
        errorSteps = [],
        mode = "create",
        disabled = false,
        onStepChange,
    }) {
        const activeIndex = Math.max(
            0,
            FORM_STEPS.findIndex(
                (step) => step.id === activeStep
            )
        );

        const completed = new Set(
            Array.isArray(completedSteps)
                ? completedSteps
                : []
        );

        const visited = new Set(
            Array.isArray(visitedSteps)
                ? visitedSteps
                : []
        );

        const errors = new Set(
            Array.isArray(errorSteps)
                ? errorSteps
                : []
        );

        const currentStep = FORM_STEPS[activeIndex];

        const progress =
            ((activeIndex + 1) / FORM_STEPS.length) * 100;

        const isDisabled =
            disabled ||
            typeof onStepChange !== "function";

        return (
            <nav
                aria-label="Topshiriq formasi bosqichlari"
                className="
                    min-w-0 rounded-2xl border
                    border-slate-200/90
                    bg-white/95 p-3 shadow-sm

                    dark:border-white/[0.08]
                    dark:bg-[#101720]/95

                    sm:p-4
                "
            >
                {/* HEADER */}

                <div
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    "
                >
                    <div className="min-w-0">
                        <p
                            className="
                                font-mono text-[10px]
                                font-bold tracking-wider
                                text-cyan-700
                                dark:text-cyan-400
                            "
                        >
                            ASSIGNMENT BUILDER
                        </p>

                        <h2
                            className="
                                mt-1 text-sm font-bold
                                text-slate-900
                                dark:text-slate-100
                            "
                        >
                            {mode === "edit"
                                ? "Topshiriqni tahrirlash"
                                : "Topshiriq yaratish bosqichlari"}
                        </h2>
                    </div>

                    <div className="text-right">
                        <p
                            className="
                                font-mono text-xs font-bold
                                text-cyan-700
                                dark:text-cyan-300
                            "
                        >
                            {activeIndex + 1} / {FORM_STEPS.length}
                        </p>

                        <p
                            className="
                                mt-1 text-[10px]
                                text-slate-500
                                dark:text-slate-400
                            "
                        >
                            {currentStep.description}
                        </p>
                    </div>
                </div>

                {/* FORM STEPS */}

                <div
                    className="
                        mt-4 grid grid-cols-2 gap-2
                        min-[420px]:grid-cols-5
                    "
                >
                    {FORM_STEPS.map((step, index) => (
                        <StepButton
                            key={step.id}
                            step={step}
                            index={index}
                            active={index === activeIndex}
                            completed={completed.has(step.id)}
                            visited={visited.has(step.id)}
                            hasError={errors.has(step.id)}
                            disabled={isDisabled}
                            onClick={onStepChange}
                        />
                    ))}
                </div>

                {/* PROGRESS */}

                <div
                    role="progressbar"
                    aria-label="Joriy forma bosqichi"
                    aria-valuemin={0}
                    aria-valuemax={FORM_STEPS.length}
                    aria-valuenow={activeIndex + 1}
                    className="
                        mt-4 h-1.5 overflow-hidden
                        rounded-full bg-slate-100
                        dark:bg-white/[0.06]
                    "
                >
                    <div
                        style={{ width: `${progress}%` }}
                        className="
                            h-full rounded-full
                            bg-gradient-to-r
                            from-cyan-500 to-indigo-500
                            transition-all duration-300
                            motion-reduce:transition-none
                        "
                    />
                </div>
            </nav>
        );
    }
);

export default MentorAssignmentFormSteps;
