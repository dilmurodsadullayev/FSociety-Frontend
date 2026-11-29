
import React, {
    memo,
    useEffect,
    useId,
    useRef,
} from "react";

import { createPortal } from "react-dom";

import {
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    Gift,
    Info,
    LockKeyhole,
    Sparkles,
    X,
} from "lucide-react";

import { formatEventDate } from "../../utils/formatEventDate";
import EventCountdown from "./EventCountdown";

// =========================================================
// FSOCIETY — EVENT DETAILS DIALOG
// =========================================================

const STATUS_LABELS = {
    active: "Faol",
    scheduled: "Kutilmoqda",
    finished: "Yakunlangan",
    disabled: "O‘chirilgan",
    unknown: "Maxsus tadbir",
};

const GIFT_MODE_LABELS = {
    daily: "Kunlik sovg‘a",
    seasonal: "Bir martalik bayram sovg‘asi",
    both: "Kunlik va bir martalik sovg‘a",
};

// =========================================================
// INFORMATION ROW
// =========================================================

function InfoRow({ icon: Icon, label, value }) {
    return (
        <div
            className="
                min-w-0 rounded-2xl
                border border-slate-200
                bg-slate-50/80 p-4
                dark:border-white/10
                dark:bg-white/5
            "
        >
            <div
                className="
                    flex items-center gap-2
                    text-xs font-semibold
                    text-violet-600
                    dark:text-violet-300
                "
            >
                <Icon size={16} aria-hidden="true" />
                {label}
            </div>

            <p
                className="
                    mt-2 break-words text-sm
                    font-bold text-slate-900
                    dark:text-white
                "
            >
                {value || "—"}
            </p>
        </div>
    );
}

// =========================================================
// EVENT DETAILS MODAL
// =========================================================

function EventDetailsDialog({
    event,
    eventName,
    banner,
    status,
    giftMode,
    openingAt,
    timezoneName,
    canShowGift,
    activeTab,
    onChangeTab,
    onClose,
    children,
    dialogId,
}) {
    const titleId = useId();

    const dialogRef = useRef(null);
    const closeRef = useRef(null);

    const description =
        typeof event?.description === "string" &&
        event.description.trim()
            ? event.description.trim()
            : event?.short_description ||
              "Tadbir haqida qo‘shimcha tavsif mavjud emas.";

    const startsAt =
        event?.starts_at ??
        event?.start_at ??
        null;

    const endsAt =
        event?.ends_at ??
        event?.end_at ??
        null;

    // =====================================================
    // KEYBOARD / FOCUS / SCROLL
    // =====================================================

    useEffect(() => {
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        closeRef.current?.focus();

        const onKeyDown = (keyboardEvent) => {
            // Mukofot ochish modali o'z keyboard handleriga ega.
            if (
                document.querySelectorAll(
                    '[role="dialog"][aria-modal="true"]'
                ).length > 1
            ) {
                return;
            }

            if (keyboardEvent.key === "Escape") {
                keyboardEvent.preventDefault();
                onClose();
                return;
            }

            if (keyboardEvent.key !== "Tab") {
                return;
            }

            const controls = Array.from(
                dialogRef.current?.querySelectorAll(
                    'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
                ) ?? []
            ).filter(
                (element) =>
                    element.getClientRects().length > 0
            );

            if (!controls.length) {
                keyboardEvent.preventDefault();
                return;
            }

            const first = controls[0];
            const last = controls[controls.length - 1];

            if (
                keyboardEvent.shiftKey &&
                document.activeElement === first
            ) {
                keyboardEvent.preventDefault();
                last.focus();
            } else if (
                !keyboardEvent.shiftKey &&
                document.activeElement === last
            ) {
                keyboardEvent.preventDefault();
                first.focus();
            } else if (
                !dialogRef.current?.contains(
                    document.activeElement
                )
            ) {
                keyboardEvent.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener(
                "keydown",
                onKeyDown
            );

            document.body.style.overflow = previousOverflow;

            if (previousFocus?.isConnected) {
                previousFocus.focus?.();
            }
        };
    }, [onClose]);

    if (typeof document === "undefined") {
        return null;
    }

    // =====================================================
    // PORTAL
    // =====================================================

    return createPortal(
        <div
            className="
                fixed inset-0 z-[150]
                flex items-center justify-center
                overflow-y-auto
                bg-[#050814]/85 p-3
                backdrop-blur-lg
                sm:p-5
            "
            onMouseDown={(mouseEvent) => {
                if (
                    mouseEvent.target ===
                    mouseEvent.currentTarget
                ) {
                    onClose();
                }
            }}
        >
            <section
                id={dialogId}
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="
                    relative my-auto flex
                    max-h-[94dvh] w-full max-w-3xl
                    flex-col overflow-hidden
                    rounded-[26px]
                    border border-slate-200
                    bg-white text-slate-900
                    shadow-[0_25px_100px_rgba(0,0,0,.5)]
                    dark:border-white/15
                    dark:bg-[#10182d]
                    dark:text-white
                    sm:rounded-[30px]
                "
            >
                {/* =====================================
                    EVENT BANNER
                ===================================== */}

                <div
                    className="
                        relative h-36 shrink-0
                        overflow-hidden
                        bg-gradient-to-br
                        from-indigo-900 via-violet-900
                        to-cyan-950
                        sm:h-52
                    "
                >
                    {banner && (
                        <img
                            src={banner}
                            alt=""
                            className="
                                absolute inset-0
                                h-full w-full object-cover
                            "
                        />
                    )}

                    <div
                        className="
                            absolute inset-0
                            bg-gradient-to-t
                            from-[#10182d]
                            via-[#10182d]/35
                            to-transparent
                        "
                    />

                    <span
                        className="
                            absolute bottom-4 left-5
                            inline-flex items-center gap-2
                            rounded-full
                            border border-white/20
                            bg-slate-950/70
                            px-3 py-1.5
                            text-xs font-bold text-white
                            backdrop-blur-md
                            sm:left-7
                        "
                    >
                        <Sparkles size={14} />
                        {STATUS_LABELS[status] ||
                            STATUS_LABELS.unknown}
                    </span>

                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Tadbir oynasini yopish"
                        className="
                            absolute right-3 top-3
                            inline-flex h-11 w-11
                            items-center justify-center
                            rounded-xl
                            border border-white/20
                            bg-slate-950/70
                            text-white transition
                            hover:bg-slate-800
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-cyan-400
                        "
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* =====================================
                    HEADER
                ===================================== */}

                <div
                    className="
                        shrink-0 border-b
                        border-slate-200
                        px-5 pb-4 pt-4
                        dark:border-white/10
                        sm:px-7
                    "
                >
                    <p
                        className="
                            text-[11px] font-extrabold
                            uppercase tracking-[.18em]
                            text-violet-600
                            dark:text-cyan-300
                        "
                    >
                        FSOCIETY • EVENT CENTER
                    </p>

                    <h2
                        id={titleId}
                        className="
                            mt-1 break-words
                            text-xl font-black
                            sm:text-3xl
                        "
                    >
                        {eventName}
                    </h2>

                    {/* TABS */}

                    <div
                        className="mt-4 flex flex-wrap gap-2"
                        role="tablist"
                        aria-label="Tadbir bo‘limlari"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === "about"}
                            onClick={() =>
                                onChangeTab("about")
                            }
                            className={`
                                inline-flex min-h-11
                                items-center gap-2
                                rounded-xl px-4
                                text-sm font-bold
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-violet-400
                                ${
                                    activeTab === "about"
                                        ? "bg-violet-600 text-white"
                                        : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200"
                                }
                            `}
                        >
                            <Info size={17} />
                            Tadbir haqida
                        </button>

                        {canShowGift && (
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === "gift"}
                                onClick={() =>
                                    onChangeTab("gift")
                                }
                                className={`
                                    inline-flex min-h-11
                                    items-center gap-2
                                    rounded-xl px-4
                                    text-sm font-bold
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-violet-400
                                    ${
                                        activeTab === "gift"
                                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                                            : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200"
                                    }
                                `}
                            >
                                <Gift size={17} />
                                Sovg‘ani ko‘rish
                            </button>
                        )}
                    </div>
                </div>

                {/* =====================================
                    CONTENT
                ===================================== */}

                <div
                    className="
                        min-h-0 flex-1
                        overflow-y-auto
                        overscroll-contain
                        px-5 py-5
                        sm:px-7 sm:py-6
                    "
                >
                    {activeTab === "about" ? (
                        <div
                            role="tabpanel"
                            className="space-y-5"
                        >
                            <p
                                className="
                                    whitespace-pre-wrap
                                    break-words
                                    text-sm leading-7
                                    text-slate-600
                                    dark:text-slate-300
                                    sm:text-base
                                "
                            >
                                {description}
                            </p>

                            <div
                                className="
                                    grid gap-3
                                    sm:grid-cols-2
                                "
                            >
                                <InfoRow
                                    icon={CalendarDays}
                                    label="Boshlanish"
                                    value={formatEventDate(
                                        startsAt,
                                        timezoneName
                                    )}
                                />

                                <InfoRow
                                    icon={CalendarClock}
                                    label="Tugash"
                                    value={formatEventDate(
                                        endsAt,
                                        timezoneName
                                    )}
                                />

                                <InfoRow
                                    icon={Gift}
                                    label="Sovg‘a ochilishi"
                                    value={formatEventDate(
                                        openingAt,
                                        timezoneName
                                    )}
                                />

                                <InfoRow
                                    icon={CheckCircle2}
                                    label="Sovg‘a tartibi"
                                    value={
                                        GIFT_MODE_LABELS[giftMode] ||
                                        "Sozlanmagan"
                                    }
                                />
                            </div>

                            {openingAt && (
                                <div
                                    className="
                                        rounded-2xl border
                                        border-violet-200
                                        bg-violet-50/80 p-4
                                        dark:border-violet-400/20
                                        dark:bg-violet-500/10
                                    "
                                >
                                    <p
                                        className="
                                            mb-3 text-xs font-bold
                                            text-violet-700
                                            dark:text-violet-200
                                        "
                                    >
                                        Sovg‘a ochilishigacha
                                    </p>

                                    <EventCountdown
                                        targetTime={openingAt}
                                    />
                                </div>
                            )}

                            {!canShowGift && (
                                <p
                                    className="
                                        flex items-center gap-2
                                        text-sm text-slate-500
                                        dark:text-slate-400
                                    "
                                >
                                    <LockKeyhole size={17} />
                                    Ushbu tadbirda sovg‘a rejimi
                                    sozlanmagan.
                                </p>
                            )}
                        </div>
                    ) : (
                        <div
                            role="tabpanel"
                            className="space-y-3"
                        >
                            <p
                                className="
                                    text-sm leading-6
                                    text-slate-600
                                    dark:text-slate-300
                                "
                            >
                                Quyidagi sovg‘a faqat{" "}
                                <strong>{eventName}</strong>{" "}
                                tadbiriga tegishli. Sovg‘a olish
                                imkoniyatini server tekshiradi.
                            </p>

                            {children}
                        </div>
                    )}
                </div>
            </section>
        </div>,
        document.body
    );
}

export default memo(EventDetailsDialog);
