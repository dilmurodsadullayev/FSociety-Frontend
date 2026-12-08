
// src/components/assignments/mentor/assignments/form/MentorAssignmentFormActions.jsx

import React, { memo } from "react";

import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Loader2,
    Lock,
    Rocket,
    Save,
    X,
} from "lucide-react";


// =========================================================
// FSOCIETY — MENTOR ASSIGNMENT FORM ACTIONS
// =========================================================
//
// Responsibilities:
//
// - Previous / next navigation
// - Save draft action
// - Publish action
// - Loading states
// - Request locking
// - Publish retry
// - Responsive action bar
//
// No direct API requests.
//
// =========================================================


// =========================================================
// SHARED STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-[42px]

    items-center justify-center gap-2

    rounded-xl border

    px-4 py-2.5

    text-xs font-semibold

    transition-colors

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-cyan-500
    focus-visible:ring-offset-2

    disabled:cursor-not-allowed
    disabled:opacity-50

    dark:focus-visible:ring-offset-[#101720]

    motion-reduce:transition-none
`;

const SECONDARY_CLASS = `
    ${BUTTON_CLASS}

    border-slate-200

    bg-slate-50

    text-slate-700

    hover:border-cyan-300
    hover:text-cyan-700

    dark:border-white/10
    dark:bg-white/[0.035]
    dark:text-slate-300

    dark:hover:text-cyan-300
`;

const NEXT_CLASS = `
    ${BUTTON_CLASS}

    border-cyan-600

    bg-cyan-600

    text-white

    hover:border-cyan-700
    hover:bg-cyan-700
`;

const PUBLISH_CLASS = `
    ${BUTTON_CLASS}

    border-emerald-600

    bg-emerald-600

    text-white

    hover:border-emerald-700
    hover:bg-emerald-700

    focus-visible:ring-emerald-500
`;


// =========================================================
// MAIN COMPONENT
// =========================================================

const MentorAssignmentFormActions = memo(
    function MentorAssignmentFormActions({

        currentStep = 1,
        totalSteps = 5,

        isFirstStep = false,
        isLastStep = false,

        isSaving = false,
        isPublishing = false,

        isPublished = false,
        isDraftSaved = false,

        isDirty = false,

        disabled = false,

        recoveryMode = null,

        canSaveDraft = true,
        canPublish = true,

        onPrevious,
        onNext,

        onSaveDraft,
        onPublish,

        onCancel,

    }) {

        const isBusy =
            isSaving ||
            isPublishing;

        const isLocked =
            disabled ||
            isBusy ||
            isPublished ||
            Boolean(recoveryMode);

        const safeTotal =
            Number.isSafeInteger(totalSteps) &&
            totalSteps > 0

                ? totalSteps
                : 5;

        const safeCurrent =
            Math.min(
                safeTotal,

                Math.max(
                    1,
                    Number(currentStep) || 1
                )
            );

        const progress =
            (safeCurrent / safeTotal) * 100;


        // =================================================
        // STATUS TEXT
        // =================================================

        const statusText =
            isPublished

                ? "Topshiriq e’lon qilindi"

                : isPublishing

                    ? "Topshiriq e’lon qilinmoqda..."

                    : isSaving

                        ? "Qoralama saqlanmoqda..."

                        : recoveryMode === "publish"

                            ? "E’lon qilish natijasi tekshirilishi kerak"

                            : recoveryMode === "create"

                                ? "Yaratish natijasi noma’lum"

                                : isDirty

                                    ? "Saqlanmagan o‘zgarishlar mavjud"

                                    : isDraftSaved

                                        ? "Qoralama saqlangan"

                                        : "Yangi topshiriq";


        // =================================================
        // RENDER
        // =================================================

        return (
            <section
                aria-label="Forma boshqaruvi"

                aria-busy={isBusy}

                className="
                    min-w-0 overflow-hidden

                    rounded-2xl border

                    border-slate-200/90

                    bg-white/95

                    shadow-sm

                    dark:border-white/[0.08]
                    dark:bg-[#101720]/95
                "
            >

                {/* PROGRESS */}

                <div
                    className="
                        border-b border-slate-200

                        p-3

                        sm:p-4

                        dark:border-white/[0.08]
                    "
                >

                    <div
                        className="
                            flex flex-wrap

                            items-center justify-between

                            gap-2
                        "
                    >

                        <div>

                            <p
                                className="
                                    font-mono text-[10px]

                                    font-semibold

                                    tracking-wide

                                    text-cyan-700

                                    dark:text-cyan-400
                                "
                            >
                                {safeCurrent} / {safeTotal} BOSQICH
                            </p>

                            <p
                                className="
                                    mt-1 text-xs font-bold

                                    text-slate-800

                                    dark:text-slate-200
                                "
                            >
                                {
                                    isLastStep

                                        ? "Topshiriqni yakunlash"

                                        : "Topshiriq yaratish"
                                }
                            </p>

                        </div>

                        <div
                            role="status"

                            className="
                                flex items-center gap-1.5

                                text-[11px]

                                text-slate-500

                                dark:text-slate-400
                            "
                        >

                            {
                                isBusy

                                    ? (
                                        <Loader2
                                            size={15}

                                            className="
                                                animate-spin
                                                text-cyan-500
                                            "
                                        />
                                    )

                                    : isPublished ||
                                        (
                                            isDraftSaved &&
                                            !isDirty &&
                                            !recoveryMode
                                        )

                                        ? (
                                            <CheckCircle2
                                                size={15}

                                                className="text-emerald-500"
                                            />
                                        )

                                        : recoveryMode

                                            ? (
                                                <Lock
                                                    size={14}

                                                    className="text-amber-500"
                                                />
                                            )

                                            : (
                                                <span
                                                    className="
                                                        h-2 w-2 rounded-full

                                                        bg-amber-400
                                                    "
                                                />
                                            )
                            }

                            {statusText}

                        </div>

                    </div>


                    {/* PROGRESS BAR */}

                    <div
                        role="progressbar"

                        aria-label="Forma bosqichlari"

                        aria-valuemin={0}
                        aria-valuemax={safeTotal}
                        aria-valuenow={safeCurrent}

                        className="
                            mt-3 h-1.5

                            overflow-hidden rounded-full

                            bg-slate-100

                            dark:bg-white/[0.06]
                        "
                    >

                        <div
                            style={{
                                width: `${progress}%`,
                            }}

                            className="
                                h-full rounded-full

                                bg-cyan-500

                                transition-all duration-300

                                motion-reduce:transition-none
                            "
                        />

                    </div>

                </div>


                {/* ACTIONS */}

                <div
                    className="
                        flex flex-col gap-3

                        p-3

                        sm:p-4

                        xl:flex-row

                        xl:items-center
                        xl:justify-between
                    "
                >

                    {/* LEFT ACTIONS */}

                    <div
                        className="
                            flex flex-wrap

                            items-center gap-2
                        "
                    >

                        {
                            typeof onCancel === "function" && (
                                <button
                                    type="button"

                                    disabled={
                                        disabled ||
                                        isBusy
                                    }

                                    onClick={onCancel}

                                    className={SECONDARY_CLASS}
                                >

                                    <X size={16}/>

                                    {
                                        isPublished

                                            ? "Chiqish"

                                            : "Bekor qilish"
                                    }

                                </button>
                            )
                        }

                        <button
                            type="button"

                            disabled={
                                isLocked ||
                                isFirstStep ||
                                typeof onPrevious !== "function"
                            }

                            onClick={onPrevious}

                            className={SECONDARY_CLASS}
                        >

                            <ArrowLeft size={16}/>

                            Oldingi

                        </button>

                    </div>


                    {/* RIGHT ACTIONS */}

                    <div
                        className="
                            flex flex-col gap-2

                            sm:flex-row
                            sm:flex-wrap

                            sm:justify-end
                        "
                    >

                        {
                            !isPublished &&
                            !recoveryMode && (
                                <button
                                    type="button"

                                    disabled={
                                        isLocked ||
                                        !canSaveDraft ||
                                        typeof onSaveDraft !== "function"
                                    }

                                    onClick={onSaveDraft}

                                    className={SECONDARY_CLASS}
                                >

                                    {
                                        isSaving &&
                                        !isPublishing

                                            ? (
                                                <Loader2
                                                    size={16}

                                                    className="animate-spin"
                                                />
                                            )

                                            : (
                                                <Save size={16}/>
                                            )
                                    }

                                    Qoralamani saqlash

                                </button>
                            )
                        }

                        {
                            !isLastStep &&
                            !isPublished &&
                            !recoveryMode && (
                                <button
                                    type="button"

                                    disabled={
                                        isLocked ||
                                        typeof onNext !== "function"
                                    }

                                    onClick={onNext}

                                    className={NEXT_CLASS}
                                >

                                    Keyingi bosqich

                                    <ArrowRight size={16}/>

                                </button>
                            )
                        }

                        {
                            (isLastStep ||
                                recoveryMode === "publish") &&
                            !isPublished &&
                            recoveryMode !== "create" && (
                                <button
                                    type="button"

                                    disabled={
                                        disabled ||
                                        isBusy ||
                                        !canPublish ||
                                        typeof onPublish !== "function"
                                    }

                                    onClick={onPublish}

                                    className={PUBLISH_CLASS}
                                >

                                    {
                                        isPublishing

                                            ? (
                                                <Loader2
                                                    size={16}

                                                    className="animate-spin"
                                                />
                                            )

                                            : (
                                                <Rocket size={16}/>
                                            )
                                    }

                                    {
                                        recoveryMode === "publish"

                                            ? "E’lon qilishni qayta tekshirish"

                                            : isPublishing

                                                ? "E’lon qilinmoqda..."

                                                : "E’lon qilish"
                                    }

                                </button>
                            )
                        }

                        {
                            isPublished && (
                                <span
                                    className="
                                        inline-flex min-h-[42px]

                                        items-center justify-center

                                        gap-2 rounded-xl

                                        bg-emerald-50

                                        px-4 py-2.5

                                        text-xs font-semibold

                                        text-emerald-700

                                        dark:bg-emerald-400/10
                                        dark:text-emerald-300
                                    "
                                >

                                    <CheckCircle2 size={17}/>

                                    Muvaffaqiyatli e’lon qilindi

                                </span>
                            )
                        }

                    </div>

                </div>

            </section>
        );
    }
);


export default MentorAssignmentFormActions;
