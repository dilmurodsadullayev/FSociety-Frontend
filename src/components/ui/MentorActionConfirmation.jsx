import React, {
    useEffect,
    useId,
    useRef,
} from "react";

import {
    AlertCircle,
    ClipboardList,
    Loader2,
    X,
} from "lucide-react";


// =========================================================
// SHARED BUTTON STYLE
// =========================================================

const button = `
    inline-flex
    min-h-11
    min-w-0

    items-center
    justify-center
    gap-2

    rounded-lg

    px-3
    py-2

    text-xs
    font-semibold

    [&_svg]:shrink-0

    focus-visible:ring-2
    focus-visible:ring-cyan-500

    disabled:cursor-not-allowed
    disabled:opacity-50
`;


// =========================================================
// UNIVERSAL MENTOR ACTION CONFIRMATION
// =========================================================

export default function MentorActionConfirmation({
    config,
    itemTitle,
    details,
    error,

    pending = false,
    disabled = false,

    onConfirm,
    onCancel,
}) {
    // =====================================================
    // REFS
    // =====================================================

    const dialog = useRef(null);

    const back = useRef(null);

    // =====================================================
    // ACCESSIBILITY
    // =====================================================

    const titleId = useId();

    const descriptionId = useId();

    // =====================================================
    // MODAL STATE
    // =====================================================

    const open = Boolean(config);

    // =====================================================
    // OPEN / CLOSE / SCROLL LOCK / FOCUS RESTORE
    // =====================================================

    useEffect(() => {
        const el = dialog.current;

        if (!open || !el) return;

        const previous = document.activeElement;

        const overflow = document.body.style.overflow;

        if (!el.open) {
            el.showModal();
        }

        document.body.style.overflow = "hidden";

        back.current?.focus({
            preventScroll: true,
        });

        return () => {
            if (el.open) {
                el.close();
            }

            document.body.style.overflow = overflow;

            if (previous?.isConnected) {
                previous.focus({
                    preventScroll: true,
                });
            }
        };
    }, [open]);

    // =====================================================
    // HIDDEN STATE
    // =====================================================

    if (!config) return null;

    const Icon = config.icon;

    // =====================================================
    // CANCEL HANDLER
    // =====================================================

    const cancel = () => {
        if (!pending) {
            onCancel();
        }
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialog}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={pending}
            onCancel={(event) => {
                event.preventDefault();

                cancel();
            }}
            className="
                fixed
                inset-0

                m-auto

                w-[calc(100%_-_1.5rem)]
                max-w-[460px]

                max-h-[92vh]
                supports-[height:100dvh]:max-h-[92dvh]

                overflow-y-auto
                overscroll-contain

                rounded-2xl

                border
                border-slate-200

                bg-white
                p-0

                text-slate-900
                shadow-2xl

                [overflow-wrap:anywhere]

                backdrop:bg-slate-950/70
                backdrop:backdrop-blur-sm

                dark:border-white/10
                dark:bg-[#141c28]
                dark:text-slate-100
            "
        >
            {/* ========================================= */}
            {/* MODAL CONTAINER                           */}
            {/* ========================================= */}

            <div
                className="
                    flex
                    max-h-[inherit]
                    flex-col
                "
            >
                {/* ===================================== */}
                {/* TOP ACCENT                            */}
                {/* ===================================== */}

                <div
                    className={`
                        h-[3px]
                        shrink-0

                        ${config.accentClass}
                    `}
                />

                {/* ===================================== */}
                {/* SCROLLABLE CONTENT                    */}
                {/* ===================================== */}

                <div
                    className="
                        min-h-16

                        overflow-y-auto
                        overscroll-contain
                    "
                >
                    {/* ================================= */}
                    {/* HEADER                            */}
                    {/* ================================= */}

                    <header
                        className="
                            flex
                            items-start
                            gap-2

                            border-b
                            border-slate-200

                            p-3

                            dark:border-white/10

                            sm:gap-3
                            sm:p-4
                        "
                    >
                        {/* ACTION ICON */}

                        <div
                            className={`
                                grid
                                h-9
                                w-9
                                shrink-0
                                place-items-center

                                rounded-xl

                                sm:h-11
                                sm:w-11

                                ${config.iconClass}
                            `}
                        >
                            <Icon
                                size={23}
                                aria-hidden="true"
                            />
                        </div>

                        {/* MODAL TITLE */}

                        <div className="min-w-0 flex-1">
                            <p
                                className="
                                    font-mono
                                    text-[10px]
                                    tracking-wider
                                    text-slate-500

                                    dark:text-slate-400
                                "
                            >
                                {config.caption ||
                                    "FSOCIETY / ASSIGNMENT ACTION"}
                            </p>

                            <h2
                                id={titleId}
                                className="
                                    mt-1
                                    text-base
                                    font-bold
                                "
                            >
                                {config.confirmTitle}
                            </h2>
                        </div>

                        {/* CLOSE BUTTON */}

                        <button
                            type="button"
                            aria-label="Oynani yopish"
                            disabled={pending}
                            onClick={cancel}
                            className="
                                grid
                                h-11
                                w-11
                                shrink-0

                                place-items-center

                                rounded-lg

                                hover:bg-slate-400/10
                            "
                        >
                            <X size={18} />
                        </button>
                    </header>

                    {/* ================================= */}
                    {/* MODAL BODY                        */}
                    {/* ================================= */}

                    <div
                        className="
                            space-y-3

                            p-3
                            sm:p-4
                        "
                    >
                        {/* ============================= */}
                        {/* ITEM INFORMATION              */}
                        {/* ============================= */}

                        <div
                            className="
                                flex
                                gap-3

                                rounded-xl

                                border
                                border-slate-400/20

                                bg-slate-50
                                p-3

                                dark:bg-[#0e1520]
                            "
                        >
                            <ClipboardList
                                size={18}
                                className="
                                    shrink-0
                                    text-cyan-600

                                    dark:text-cyan-400
                                "
                            />

                            <div className="min-w-0">
                                <p
                                    className="
                                        text-[10px]
                                        font-medium
                                        text-slate-500

                                        dark:text-slate-400
                                    "
                                >
                                    {config.itemLabel ||
                                        "TOPSHIRIQ"}
                                </p>

                                <strong className="text-sm">
                                    {itemTitle}
                                </strong>

                                {/* CUSTOM DETAILS */}

                                {details}
                            </div>
                        </div>

                        {/* ============================= */}
                        {/* CONFIRMATION DESCRIPTION      */}
                        {/* ============================= */}

                        <div
                            className="
                                flex
                                items-start
                                gap-2

                                rounded-xl

                                border
                                border-slate-400/20

                                bg-slate-400/5
                                p-3
                            "
                        >
                            <AlertCircle
                                size={16}
                                className="
                                    shrink-0
                                    text-slate-500

                                    dark:text-slate-400
                                "
                            />

                            <p
                                id={descriptionId}
                                className="
                                    text-xs
                                    leading-5
                                    text-slate-700

                                    dark:text-slate-300
                                "
                            >
                                {config.description}
                            </p>
                        </div>

                        {/* ============================= */}
                        {/* API ERROR                     */}
                        {/* ============================= */}

                        {error && (
                            <p
                                role="alert"
                                className="
                                    text-sm
                                    text-rose-700

                                    dark:text-rose-300
                                "
                            >
                                {error}
                            </p>
                        )}

                        {/* ============================= */}
                        {/* REQUEST STATUS                */}
                        {/* ============================= */}

                        {pending && (
                            <p
                                role="status"
                                className="
                                    text-xs
                                    text-cyan-800

                                    dark:text-cyan-300
                                "
                            >
                                Server javobi kutilmoqda…
                            </p>
                        )}
                    </div>
                </div>

                {/* ===================================== */}
                {/* FOOTER                                */}
                {/* ===================================== */}

                <footer
                    className="
                        grid
                        grid-cols-1
                        shrink-0
                        gap-2

                        border-t
                        border-slate-400/20

                        bg-slate-50
                        p-3

                        dark:bg-[#101720]

                        min-[380px]:grid-cols-2
                    "
                >
                    {/* CANCEL BUTTON */}

                    <button
                        ref={back}
                        type="button"
                        disabled={pending}
                        onClick={cancel}
                        className={`
                            ${button}

                            border
                            border-slate-400/30

                            hover:bg-slate-400/10
                        `}
                    >
                        {config.cancelLabel ||
                            "Bekor qilish"}
                    </button>

                    {/* CONFIRM BUTTON */}

                    <button
                        type="button"
                        disabled={pending || disabled}
                        onClick={onConfirm}
                        className={`
                            ${button}

                            ${config.buttonClass}
                        `}
                    >
                        {pending ? (
                            <Loader2
                                size={16}
                                className="
                                    motion-safe:animate-spin
                                "
                            />
                        ) : (
                            <Icon
                                size={16}
                                aria-hidden="true"
                            />
                        )}

                        <span className="min-w-0">
                            {pending
                                ? "Bajarilmoqda…"
                                : config.buttonLabel
                            }
                        </span>
                    </button>
                </footer>
            </div>
        </dialog>
    );
}