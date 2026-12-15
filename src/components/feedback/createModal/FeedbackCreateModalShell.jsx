
// src/components/feedback/createModal/FeedbackCreateModalShell.jsx

import React, {
    memo,
    useEffect,
    useId,
    useRef,
} from "react";

import { createPortal } from "react-dom";

import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    Check,
    CheckCircle2,
    Coins,
    HeartHandshake,
    Loader2,
    MessageSquareText,
    Send,
    Sparkles,
    X,
} from "lucide-react";


// =========================================================
// SHARED BUTTON STYLES
// =========================================================

const BUTTON_CLASS = `
    inline-flex min-h-11 min-w-0

    items-center justify-center gap-2

    rounded-xl border

    px-4 py-2

    text-xs font-bold

    transition-colors duration-200

    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:cursor-not-allowed
    disabled:opacity-50

    motion-reduce:transition-none
`;

const PRIMARY_BUTTON_CLASS = `
    border-indigo-500/30

    bg-gradient-to-r

    from-indigo-600
    to-purple-600

    text-white

    shadow-sm shadow-indigo-500/20

    hover:from-indigo-500
    hover:to-purple-500
`;

const SECONDARY_BUTTON_CLASS = `
    border-slate-200

    bg-white

    text-slate-700

    hover:bg-slate-50

    dark:border-white/[0.09]

    dark:bg-white/[0.04]

    dark:text-slate-300

    dark:hover:bg-white/[0.08]
`;


// =========================================================
// FOCUSABLE ELEMENTS
// =========================================================

const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
].join(", ");

const getFocusableElements = (container) => {
    if (!container) {
        return [];
    }

    return Array.from(
        container.querySelectorAll(
            FOCUSABLE_SELECTOR
        )
    ).filter((element) => (
        element.tabIndex >= 0 &&
        !element.matches(":disabled") &&
        !element.closest("[inert]") &&
        element.getClientRects().length > 0
    ));
};


// =========================================================
// CLOSE BUTTON
// =========================================================

const CloseButton = memo(({
    disabled = false,
    onClose,
}) => (
    <button
        type="button"
        onClick={onClose}
        disabled={disabled}
        aria-label="Modalni yopish"

        className="
            flex h-10 w-10 shrink-0

            items-center justify-center

            rounded-xl

            border border-slate-200

            bg-white

            text-slate-500

            transition-colors

            hover:border-rose-200
            hover:bg-rose-50
            hover:text-rose-600

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-indigo-500

            disabled:cursor-not-allowed
            disabled:opacity-40

            dark:border-white/[0.09]
            dark:bg-white/[0.04]
            dark:text-slate-400

            dark:hover:bg-rose-400/[0.08]
            dark:hover:text-rose-300

            motion-reduce:transition-none
        "
    >
        <X size={18} aria-hidden="true" />
    </button>
));

CloseButton.displayName = "CloseButton";


// =========================================================
// MODAL HEADER
// =========================================================

const ModalHeader = memo(({
    titleId,
    descriptionId,
    success = false,
    canClose = false,
    onClose,
}) => (
    <header
        className="
            relative z-20

            flex min-w-0 shrink-0

            items-center justify-between gap-3

            border-b border-slate-200

            bg-slate-50/90

            px-4 py-3

            sm:px-5

            dark:border-white/[0.07]
            dark:bg-[#101827]
        "
    >
        <div
            className="
                flex min-w-0

                items-center gap-2.5
            "
        >
            <div
                className={`
                    flex h-10 w-10 shrink-0

                    items-center justify-center

                    rounded-xl border

                    ${
                        success
                            ? `
                                border-emerald-200
                                bg-emerald-50
                                text-emerald-600

                                dark:border-emerald-400/20
                                dark:bg-emerald-400/[0.08]
                                dark:text-emerald-300
                            `
                            : `
                                border-indigo-200
                                bg-indigo-50
                                text-indigo-600

                                dark:border-indigo-400/20
                                dark:bg-indigo-400/[0.08]
                                dark:text-indigo-300
                            `
                    }
                `}
            >
                {success ? (
                    <CheckCircle2
                        size={21}
                        aria-hidden="true"
                    />
                ) : (
                    <MessageSquareText
                        size={20}
                        strokeWidth={1.9}
                        aria-hidden="true"
                    />
                )}
            </div>

            <div className="min-w-0">
                <p
                    className="
                        font-mono text-[9px]

                        font-bold uppercase

                        tracking-wider

                        text-cyan-700

                        dark:text-cyan-400
                    "
                >
                    FSOCIETY://FEEDBACK
                </p>

                <h2
                    id={titleId}

                    className="
                        mt-0.5 break-words

                        font-display

                        text-base font-black

                        text-slate-900

                        dark:text-white
                    "
                >
                    {success
                        ? "Feedback qabul qilindi"
                        : "Feedback yuborish"}
                </h2>

                <p
                    id={descriptionId}

                    className="
                        mt-0.5 text-[11px]

                        leading-relaxed

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    {success
                        ? "FSociety rivojiga hissa qo‘shganingiz uchun rahmat."
                        : "Platformamizni birgalikda yaxshilaymiz."}
                </p>
            </div>
        </div>

        <CloseButton
            disabled={!canClose}
            onClose={onClose}
        />
    </header>
));

ModalHeader.displayName = "ModalHeader";


// =========================================================
// SUCCESS REWARD INFORMATION
// =========================================================

const SuccessRewardInfo = memo(({
    reward = null,
}) => {
    const numericReward = Number(reward);

    const hasRewardAmount =
        Number.isFinite(numericReward) &&
        numericReward > 0;

    return (
        <div
            className="
                w-full min-w-0

                rounded-xl

                border border-amber-200

                bg-gradient-to-br

                from-amber-50
                to-orange-50/70

                p-3.5

                text-left

                dark:border-amber-400/20
                dark:from-amber-400/[0.08]
                dark:to-orange-400/[0.035]
            "
        >
            <div
                className="
                    flex min-w-0

                    items-center gap-2.5
                "
            >
                <div
                    className="
                        flex h-10 w-10 shrink-0

                        items-center justify-center

                        rounded-xl

                        bg-amber-100

                        text-amber-700

                        dark:bg-amber-400/[0.10]
                        dark:text-amber-300
                    "
                >
                    <Coins
                        size={22}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0">
                    <h3
                        className="
                            text-sm font-black

                            text-amber-800

                            dark:text-amber-300
                        "
                    >
                        FCoin mukofoti imkoniyati
                    </h3>

                    {hasRewardAmount && (
                        <p
                            className="
                                mt-0.5

                                text-xs font-bold

                                tabular-nums

                                text-amber-700

                                dark:text-amber-400
                            "
                        >
                            Ushbu tur uchun:
                            {" "}
                            {numericReward.toLocaleString("uz-UZ")}
                            {" "}FCoin
                        </p>
                    )}
                </div>
            </div>

            <p
                className="
                    mt-3

                    text-xs font-medium

                    leading-relaxed

                    text-amber-900/80

                    dark:text-amber-100/75
                "
            >
                Feedbackingiz tasdiqlansa va amaldagi
                mukofotlash talablariga javob bersa,
                FCoin mukofoti olishingiz mumkin.
            </p>

            <p
                className="
                    mt-2

                    text-[10px]

                    leading-relaxed

                    text-amber-700

                    dark:text-amber-300/70
                "
            >
                Mukofot hali hisobingizga qo‘shilmagan.
            </p>
        </div>
    );
});

SuccessRewardInfo.displayName =
    "SuccessRewardInfo";


// =========================================================
// SUCCESS CONTENT
// =========================================================

const FeedbackSuccessContent = memo(({
    success,
    reduceMotion = false,
}) => (
    <motion.div
        initial={
            reduceMotion
                ? false
                : { opacity: 0, y: 8 }
        }

        animate={{
            opacity: 1,
            y: 0,
        }}

        transition={{
            duration: reduceMotion ? 0 : 0.2,
        }}

        className="
            flex w-full min-w-0

            flex-col items-center gap-4

            text-center
        "
    >
        {/* SUCCESS ICON */}

        <div
            className="
                relative isolate

                flex h-[76px] w-[76px] shrink-0

                items-center justify-center

                rounded-full

                border border-emerald-200

                bg-emerald-50

                text-emerald-600

                dark:border-emerald-400/25
                dark:bg-emerald-400/[0.09]
                dark:text-emerald-300
            "
        >
            <span
                aria-hidden="true"

                className="
                    pointer-events-none

                    absolute -inset-2

                    rounded-full

                    border border-emerald-400/10
                "
            />

            <CheckCircle2
                size={40}
                strokeWidth={1.7}
                aria-hidden="true"
            />
        </div>

        {/* THANK YOU TEXT */}

        <div
            role="status"

            className="w-full min-w-0"
        >
            <p
                className="
                    font-mono text-[10px]

                    font-bold uppercase

                    tracking-wider

                    text-emerald-600

                    dark:text-emerald-400
                "
            >
                Feedback successfully submitted
            </p>

            <h3
                className="
                    mt-2

                    font-display

                    text-xl font-black

                    tracking-tight

                    text-slate-900

                    sm:text-2xl

                    dark:text-white
                "
            >
                Fikringiz uchun rahmat!
            </h3>

            <p
                className="
                    mx-auto mt-2

                    max-w-sm

                    text-xs font-medium

                    leading-relaxed

                    text-slate-600

                    sm:text-sm

                    dark:text-slate-400
                "
            >
                Feedbackingiz muvaffaqiyatli yuborildi.
                Jamoamiz uni ko‘rib chiqadi.
            </p>
        </div>

        {/* SUBMITTED FEEDBACK TITLE */}

        {success?.title && (
            <div
                className="
                    w-full min-w-0

                    rounded-xl

                    border border-slate-200

                    bg-slate-50

                    px-3 py-2.5

                    text-left

                    dark:border-white/[0.07]
                    dark:bg-white/[0.025]
                "
            >
                <p
                    className="
                        text-[10px] font-medium

                        text-slate-500

                        dark:text-slate-400
                    "
                >
                    Yuborilgan feedback
                </p>

                <p
                    className="
                        mt-1 break-words

                        [overflow-wrap:anywhere]

                        text-xs font-bold

                        text-slate-800

                        dark:text-slate-200
                    "
                >
                    {success.title}
                </p>
            </div>
        )}

        {/* POSSIBLE REWARD */}

        <SuccessRewardInfo
            reward={success?.reward}
        />

        {/* COMMUNITY THANKS */}

        <div
            className="
                flex w-full min-w-0

                flex-col items-center gap-1.5
            "
        >
            <HeartHandshake
                size={22}
                strokeWidth={1.8}
                aria-hidden="true"

                className="
                    text-indigo-600

                    dark:text-indigo-300
                "
            />

            <p
                className="
                    text-xs font-semibold

                    text-slate-700

                    dark:text-slate-300
                "
            >
                Siz bilan FSociety yanada yaxshilanadi.
            </p>

            <p
                className="
                    font-mono text-[10px]

                    font-bold

                    text-indigo-600

                    dark:text-cyan-300
                "
            >
                — FSociety Team
            </p>

            <p
                className="
                    mt-1

                    font-mono text-[9px]

                    font-bold uppercase

                    tracking-wider

                    text-slate-500

                    dark:text-slate-500
                "
            >
                Fix · Share · Build Together
            </p>
        </div>
    </motion.div>
));

FeedbackSuccessContent.displayName =
    "FeedbackSuccessContent";


// =========================================================
// FORM FOOTER
// =========================================================

const FormFooter = memo(({
    busy = false,
    canClose = false,
    canSubmit = false,
    onClose,
}) => (
    <footer
        className="
            shrink-0

            border-t border-slate-200

            bg-white

            px-4 py-3

            sm:px-5

            dark:border-white/[0.07]
            dark:bg-[#101827]
        "
    >
        <div
            className="
                flex min-w-0

                flex-wrap items-center

                justify-between gap-2.5
            "
        >
            <p
                className="
                    flex min-w-0

                    items-center gap-1.5

                    text-[10px] font-medium

                    text-slate-500

                    dark:text-slate-400
                "
            >
                <Sparkles
                    size={14}
                    aria-hidden="true"

                    className="
                        shrink-0 text-indigo-500
                    "
                />

                Fikringiz uchun oldindan rahmat!
            </p>

            <div
                className="
                    flex w-full min-w-0

                    flex-wrap gap-2

                    sm:ml-auto sm:w-auto
                "
            >
                <button
                    type="button"
                    onClick={onClose}
                    disabled={!canClose}

                    className={`
                        ${BUTTON_CLASS}
                        ${SECONDARY_BUTTON_CLASS}

                        flex-1 sm:flex-none
                    `}
                >
                    Bekor qilish
                </button>

                <button
                    type="submit"
                    disabled={!canSubmit}
                    aria-busy={busy}

                    className={`
                        ${BUTTON_CLASS}
                        ${PRIMARY_BUTTON_CLASS}

                        flex-[1.5] sm:flex-none
                    `}
                >
                    {busy ? (
                        <Loader2
                            size={15}
                            aria-hidden="true"

                            className="
                                shrink-0 animate-spin

                                motion-reduce:animate-none
                            "
                        />
                    ) : (
                        <Send
                            size={15}
                            aria-hidden="true"
                            className="shrink-0"
                        />
                    )}

                    {busy
                        ? "Yuborilmoqda..."
                        : "Feedback yuborish"}
                </button>
            </div>
        </div>
    </footer>
));

FormFooter.displayName = "FormFooter";


// =========================================================
// SUCCESS FOOTER
// =========================================================

const SuccessFooter = memo(({
    onClose,
    disabled = false,
}) => (
    <footer
        className="
            shrink-0

            border-t border-slate-200

            px-4 py-3

            sm:px-5

            dark:border-white/[0.07]
        "
    >
        <button
            type="button"
            onClick={onClose}
            disabled={disabled}

            className={`
                ${BUTTON_CLASS}
                ${PRIMARY_BUTTON_CLASS}

                w-full
            `}
        >
            Ajoyib!

            <Check
                size={17}
                strokeWidth={2.2}
                aria-hidden="true"
            />
        </button>
    </footer>
));

SuccessFooter.displayName = "SuccessFooter";


// =========================================================
// FSOCIETY — FEEDBACK CREATE MODAL SHELL
//
// Existing props preserved.
//
// New optional prop:
// - success
//
// No API requests.
// No form controller state.
// =========================================================

const FeedbackCreateModalShell = ({
    isOpen = false,

    onClose,
    onSubmit,

    isSubmitting = false,
    error = "",

    success = null,

    children,
}) => {
    const id = useId();

    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;
    const errorId = `${id}-error`;

    const reduceMotion = useReducedMotion();

    // =====================================================
    // REFS
    // =====================================================

    const dialogRef = useRef(null);
    const errorRef = useRef(null);
    const scrollRef = useRef(null);

    const closeRef = useRef(onClose);
    const submittingRef = useRef(isSubmitting);

    closeRef.current = onClose;
    submittingRef.current = Boolean(isSubmitting);

    // =====================================================
    // DERIVED STATE
    // =====================================================

    const open = Boolean(isOpen);
    const busy = Boolean(isSubmitting);

    const succeeded = Boolean(success);

    const canClose =
        !busy &&
        typeof onClose === "function";

    const canSubmit =
        !busy &&
        !succeeded &&
        typeof onSubmit === "function";

    // =====================================================
    // CLOSE AND SUBMIT
    // =====================================================

    const handleClose = () => {
        if (
            submittingRef.current ||
            typeof closeRef.current !== "function"
        ) {
            return;
        }

        closeRef.current();
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!canSubmit) {
            return;
        }

        onSubmit(event);
    };

    // =====================================================
    // BODY SCROLL LOCK AND FOCUS TRAP
    // =====================================================

    useEffect(() => {
        if (
            !open ||
            typeof document === "undefined"
        ) {
            return undefined;
        }

        const previousFocus =
            document.activeElement;

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        dialogRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();

                if (
                    !submittingRef.current &&
                    typeof closeRef.current === "function"
                ) {
                    closeRef.current();
                }

                return;
            }

            const dialog = dialogRef.current;

            if (
                event.key !== "Tab" ||
                !dialog
            ) {
                return;
            }

            const focusable =
                getFocusableElements(dialog);

            if (!focusable.length) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[
                focusable.length - 1
            ];

            const active =
                document.activeElement;

            if (
                !dialog.contains(active) ||
                active === dialog
            ) {
                event.preventDefault();

                if (event.shiftKey) {
                    last.focus();
                } else {
                    first.focus();
                }

                return;
            }

            if (
                event.shiftKey &&
                active === first
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                active === last
            ) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            document.body.style.overflow =
                previousOverflow;

            if (
                previousFocus &&
                typeof previousFocus.focus === "function" &&
                document.contains(previousFocus)
            ) {
                previousFocus.focus();
            }
        };
    }, [open]);

    // =====================================================
    // ERROR VISIBILITY
    // =====================================================

    useEffect(() => {
        if (
            open &&
            !succeeded &&
            error &&
            errorRef.current
        ) {
            errorRef.current.scrollIntoView({
                block: "nearest",
                behavior: "auto",
            });
        }
    }, [open, succeeded, error]);

    // =====================================================
    // SUCCESS FOCUS AND SCROLL RESET
    // =====================================================

    useEffect(() => {
        if (!open || !succeeded) {
            return;
        }

        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }

        dialogRef.current?.focus();
    }, [open, succeeded]);

    // =====================================================
    // SERVER RENDER GUARD
    // =====================================================

    if (typeof document === "undefined") {
        return null;
    }

    // =====================================================
    // RENDER
    // =====================================================

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    key="feedback-create-overlay"

                    initial={
                        reduceMotion
                            ? false
                            : { opacity: 0 }
                    }

                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}

                    transition={{
                        duration: reduceMotion
                            ? 0
                            : 0.18,
                    }}

                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            handleClose();
                        }
                    }}

                    className="
                        fixed inset-0 z-[1150]

                        flex items-center justify-center

                        overflow-hidden

                        bg-slate-950/75

                        p-3

                        font-sans

                        backdrop-blur-sm

                        sm:p-5

                        dark:bg-black/80
                    "
                >
                    <motion.div
                        ref={dialogRef}

                        role="dialog"
                        aria-modal="true"

                        aria-labelledby={titleId}

                        aria-describedby={
                            error && !succeeded
                                ? `${descriptionId} ${errorId}`
                                : descriptionId
                        }

                        aria-busy={busy}

                        tabIndex={-1}

                        initial={
                            reduceMotion
                                ? false
                                : {
                                    opacity: 0,
                                    y: 12,
                                    scale: 0.98,
                                }
                        }

                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}

                        exit={
                            reduceMotion
                                ? { opacity: 0 }
                                : {
                                    opacity: 0,
                                    y: 8,
                                    scale: 0.99,
                                }
                        }

                        transition={{
                            duration: reduceMotion
                                ? 0
                                : 0.2,

                            ease: "easeOut",
                        }}

                        className={`
                            relative isolate

                            flex w-full min-w-0 min-h-0

                            max-h-[calc(100dvh-24px)]

                            flex-col overflow-hidden

                            rounded-2xl

                            border border-slate-200

                            bg-white

                            shadow-[0_24px_80px_rgba(15,23,42,0.24)]

                            outline-none

                            sm:max-h-[calc(100dvh-40px)]

                            dark:border-white/[0.10]
                            dark:bg-[#0e1625]

                            dark:shadow-[0_30px_90px_rgba(0,0,0,0.5)]

                            ${
                                succeeded
                                    ? "max-w-md"
                                    : "max-w-3xl"
                            }
                        `}
                    >
                        {/* TOP ACCENT */}

                        <div
                            aria-hidden="true"

                            className={`
                                absolute inset-x-0 top-0 z-30

                                h-[2px]

                                bg-gradient-to-r

                                ${
                                    succeeded
                                        ? `
                                            from-emerald-500
                                            via-emerald-400
                                            to-cyan-400
                                        `
                                        : `
                                            from-violet-500
                                            via-indigo-500
                                            to-cyan-400
                                        `
                                }
                            `}
                        />

                        {/* HEADER */}

                        <ModalHeader
                            titleId={titleId}

                            descriptionId={descriptionId}

                            success={succeeded}

                            canClose={canClose}

                            onClose={handleClose}
                        />

                        {succeeded ? (
                            <>
                                {/* SUCCESS STATE */}

                                <div
                                    ref={scrollRef}

                                    className="
                                        min-h-0 min-w-0

                                        flex-1

                                        overflow-x-hidden
                                        overflow-y-auto

                                        overscroll-contain

                                        px-4 py-6

                                        sm:px-6
                                    "
                                >
                                    <FeedbackSuccessContent
                                        success={success}

                                        reduceMotion={
                                            Boolean(reduceMotion)
                                        }
                                    />
                                </div>

                                <SuccessFooter
                                    onClose={handleClose}

                                    disabled={!canClose}
                                />
                            </>
                        ) : (
                            <form
                                noValidate

                                onSubmit={handleSubmit}

                                className="
                                    flex min-h-0 min-w-0

                                    flex-1 flex-col
                                "
                            >
                                {/* SCROLLABLE FORM */}

                                <div
                                    ref={scrollRef}

                                    className="
                                        min-h-0 min-w-0

                                        flex-1

                                        overflow-x-hidden
                                        overflow-y-auto

                                        overscroll-contain

                                        px-4 py-4

                                        sm:px-5 sm:py-5
                                    "
                                >
                                    <div
                                        className="
                                            flex min-w-0

                                            flex-col gap-4
                                        "
                                    >
                                        {/* GLOBAL ERROR */}

                                        {error && (
                                            <div
                                                ref={errorRef}

                                                id={errorId}

                                                role="alert"

                                                className="
                                                    break-words

                                                    [overflow-wrap:anywhere]

                                                    rounded-xl

                                                    border border-rose-200

                                                    bg-rose-50

                                                    px-3 py-2.5

                                                    text-xs font-medium

                                                    leading-relaxed

                                                    text-rose-700

                                                    dark:border-rose-400/20

                                                    dark:bg-rose-400/[0.07]

                                                    dark:text-rose-300
                                                "
                                            >
                                                {error}
                                            </div>
                                        )}

                                        {/* EXISTING FORM FIELDS */}

                                        {children}
                                    </div>
                                </div>

                                {/* FIXED FORM FOOTER */}

                                <FormFooter
                                    busy={busy}

                                    canClose={canClose}

                                    canSubmit={canSubmit}

                                    onClose={handleClose}
                                />
                            </form>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,

        document.body
    );
};


// =========================================================
// EXPORT
// =========================================================

export default memo(FeedbackCreateModalShell);
