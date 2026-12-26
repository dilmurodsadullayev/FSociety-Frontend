// src/features/newYear/components/SnowCleanerControl.jsx

import React, {
    createContext,
    memo,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Truck,
    Snowflake,
    Clock3,
    CheckCircle2,
    AlertTriangle,
    LoaderCircle,
    X,
} from "lucide-react";

import { useNewYear } from "../context/NewYearContext";

import SnowCap from "./SnowCap";

// =========================================================
// CONFIGURATION
// =========================================================

const MOTION_QUERY =
    "(prefers-reduced-motion: reduce)";

const SnowCleanerContext =
    createContext(null);

// =========================================================
// 1. REDUCED MOTION
// =========================================================

const readReducedMotion = () => {
    if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
    ) {
        return false;
    }

    return window.matchMedia(
        MOTION_QUERY
    ).matches;
};

const useReducedMotion = () => {
    const [
        reducedMotion,
        setReducedMotion,
    ] = useState(readReducedMotion);

    useEffect(() => {
        if (
            typeof window.matchMedia !== "function"
        ) {
            return undefined;
        }

        const media =
            window.matchMedia(MOTION_QUERY);

        const handleChange = (event) => {
            setReducedMotion(event.matches);
        };

        setReducedMotion(media.matches);

        if (media.addEventListener) {
            media.addEventListener(
                "change",
                handleChange
            );

            return () => {
                media.removeEventListener(
                    "change",
                    handleChange
                );
            };
        }

        media.addListener(handleChange);

        return () => {
            media.removeListener(handleChange);
        };
    }, []);

    return reducedMotion;
};

// =========================================================
// 2. PROVIDER
// =========================================================

export const SnowCleanerProvider = ({
    children,
}) => {
    const { settings } = useNewYear();

    const reducedMotion =
        useReducedMotion();

    const [requested, setRequested] =
        useState(false);

    const [status, setStatus] =
        useState(null);

    const available =
        Boolean(settings?.snowfallEnabled) &&
        !reducedMotion;

    // =====================================================
    // DISABLED STATE
    // =====================================================

    useEffect(() => {
        if (!available) {
            setStatus(null);
            setRequested(false);
        }
    }, [available]);

    // =====================================================
    // STATUS HANDLER
    // =====================================================

    const handleStatus = useCallback(
        (nextStatus) => {
            setStatus(nextStatus);

            // Mashina buyruqni qabul qildi.
            // Takroriy avtomatik chaqiruvni o'chiramiz.

            if (nextStatus?.requestHandled) {
                setRequested(false);
            }
        },
        []
    );

    // =====================================================
    // REQUEST CLEANING
    // =====================================================

    const requestCleaning = useCallback(
        () => {
            if (
                !available ||
                requested ||
                !status?.canClean ||
                status?.phase === "cleaning"
            ) {
                return;
            }

            setRequested(true);
        },

        [
            available,
            requested,
            status,
        ]
    );

    // =====================================================
    // CONTEXT VALUE
    // =====================================================

    const value = useMemo(
        () => ({
            available,

            requested,

            status,

            requestCleaning,
        }),

        [
            available,
            requested,
            status,
            requestCleaning,
        ]
    );

    return (
        <SnowCleanerContext.Provider
            value={value}
        >
            <div className="relative">
                <SnowCap
                    inset={0}

                    robotEnabled={!reducedMotion}

                    autoClean={requested}

                    onCleanerStatus={handleStatus}
                />

                {children}
            </div>
        </SnowCleanerContext.Provider>
    );
};

// =========================================================
// 3. CONTEXT HOOK
// =========================================================

export const useSnowCleaner = () => {
    return useContext(
        SnowCleanerContext
    );
};

// =========================================================
// 4. MAIN CONTROL PANEL
// =========================================================

const SnowCleanerControl = ({
    onClose,
}) => {
    const cleaner =
        useSnowCleaner();

    if (!cleaner?.available) {
        return null;
    }

    const {
        requested,

        status,

        requestCleaning,
    } = cleaner;

    const cleaning =
        status?.phase === "cleaning";

    const percent = Math.max(
        0,

        Math.min(
            100,

            status?.percent ?? 0
        )
    );

    const warning =
        percent >= (status?.threshold ?? 82);

    const canClean =
        Boolean(status?.canClean) &&
        !cleaning &&
        !requested;

    const seconds =
        status?.seconds ?? 0;

    const progressColor =
        cleaning
            ? "bg-emerald-500"
            : warning
                ? "bg-amber-400"
                : "bg-sky-500";

    // =====================================================
    // STATUS TEXT
    // =====================================================

    let statusText =
        "Mashina tayyor";

    if (!status) {
        statusText =
            "Qor miqdori aniqlanmoqda";
    } else if (requested) {
        statusText =
            "Mashina chaqirilmoqda";
    } else if (cleaning) {
        statusText =
            "Qor tozalanmoqda";
    } else if (!status.canClean) {
        statusText =
            "Qor tozalangan";
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            className="
                w-full

                overflow-hidden

                rounded-xl

                border
                border-slate-200

                bg-white

                p-3.5

                text-slate-800

                dark:border-white/[0.09]

                dark:bg-[#0b1220]

                dark:text-slate-100
            "
        >
            {/* ==============================
                HEADER
            ============================== */}

            <div
                className="
                    flex
                    items-center

                    gap-2.5
                "
            >
                <div
                    className={`
                        grid

                        h-10 w-10

                        shrink-0

                        place-items-center

                        rounded-xl

                        border

                        ${
                            cleaning
                                ? `
                                    border-emerald-500/20

                                    bg-emerald-500/10

                                    text-emerald-500
                                `
                                : `
                                    border-sky-500/20

                                    bg-sky-500/10

                                    text-sky-500

                                    dark:text-cyan-300
                                `
                        }
                    `}
                >
                    <Truck
                        size={21}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <h3
                        className="
                            text-[13px]

                            font-bold

                            leading-tight
                        "
                    >
                        Snow Cleaner
                    </h3>

                    <p
                        className="
                            mt-1

                            text-[10px]

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        {statusText}
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"

                        onClick={onClose}

                        aria-label="Oynani yopish"

                        className="
                            grid

                            h-7 w-7

                            shrink-0

                            cursor-pointer

                            place-items-center

                            rounded-lg

                            text-slate-400

                            hover:bg-slate-100

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-sky-500

                            dark:hover:bg-white/[0.07]
                        "
                    >
                        <X
                            size={16}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>

            {/* ==============================
                SNOW AMOUNT
            ============================== */}

            <div className="mt-4">
                <div
                    className="
                        mb-2

                        flex

                        items-center
                        justify-between

                        gap-2
                    "
                >
                    <span
                        className="
                            inline-flex

                            items-center

                            gap-1.5

                            text-[11px]

                            text-slate-500

                            dark:text-slate-400
                        "
                    >
                        <Snowflake
                            size={13}
                            aria-hidden="true"
                        />

                        Qor miqdori
                    </span>

                    <span
                        className={`
                            font-mono

                            text-[19px]

                            font-bold

                            ${
                                warning && !cleaning
                                    ? `
                                        text-amber-600
                                        dark:text-amber-400
                                    `
                                    : `
                                        text-slate-800
                                        dark:text-slate-100
                                    `
                            }
                        `}
                    >
                        {
                            status
                                ? `${percent}%`
                                : "—"
                        }
                    </span>
                </div>

                <div
                    role="progressbar"

                    aria-label="Qor miqdori"

                    aria-valuemin={0}

                    aria-valuemax={100}

                    aria-valuenow={
                        status
                            ? percent
                            : undefined
                    }

                    className="
                        h-1.5

                        overflow-hidden

                        rounded-full

                        bg-slate-100

                        dark:bg-white/[0.07]
                    "
                >
                    <div
                        className={`
                            h-full

                            rounded-full

                            transition-[width]

                            duration-300

                            motion-reduce:transition-none

                            ${progressColor}
                        `}

                        style={{
                            width: `${percent}%`,
                        }}
                    />
                </div>
            </div>

            {/* ==============================
                LIVE STATUS
            ============================== */}

            <div
                className={`
                    mt-3

                    flex

                    items-center

                    gap-1.5

                    text-[11px]

                    ${
                        cleaning
                            ? `
                                text-emerald-600

                                dark:text-emerald-400
                            `
                            : warning
                                ? `
                                    text-amber-600

                                    dark:text-amber-400
                                `
                                : `
                                    text-slate-500

                                    dark:text-slate-400
                                `
                    }
                `}
            >
                {cleaning ? (
                    <>
                        <Clock3
                            size={13}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            Tozalash: {seconds} soniya qoldi
                        </span>
                    </>
                ) : warning ? (
                    <>
                        <AlertTriangle
                            size={13}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            Qor ancha qalinlashdi!
                        </span>
                    </>
                ) : status && !status.canClean ? (
                    <>
                        <CheckCircle2
                            size={13}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            Hozircha toza
                        </span>
                    </>
                ) : (
                    <>
                        <Snowflake
                            size={13}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            Qor yig‘ilmoqda
                        </span>
                    </>
                )}
            </div>

            {/* ==============================
                REQUEST CLEANING BUTTON
            ============================== */}

            <button
                type="button"

                disabled={!canClean}

                onClick={requestCleaning}

                className="
                    mt-4

                    flex

                    h-10

                    w-full

                    cursor-pointer

                    items-center
                    justify-center

                    gap-2

                    rounded-lg

                    bg-sky-600

                    px-3

                    text-[12px]

                    font-bold

                    text-white

                    transition-colors

                    hover:bg-sky-500

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-sky-400

                    disabled:cursor-not-allowed

                    disabled:bg-slate-200

                    disabled:text-slate-400

                    motion-reduce:transition-none

                    dark:bg-cyan-600

                    dark:hover:bg-cyan-500

                    dark:disabled:bg-white/[0.06]

                    dark:disabled:text-slate-500
                "
            >
                {requested || cleaning ? (
                    <LoaderCircle
                        size={15}
                        className="
                            animate-spin
                            motion-reduce:animate-none
                        "
                        aria-hidden="true"
                    />
                ) : (
                    <Truck
                        size={15}
                        aria-hidden="true"
                    />
                )}

                {
                    requested
                        ? "Mashina chaqirilmoqda..."
                        : cleaning
                            ? "Tozalanmoqda..."
                            : "Mashinani chaqirish"
                }
            </button>
        </section>
    );
};

export default memo(SnowCleanerControl);