import React from "react";
import { Link } from "react-router-dom";

import {
    AlertCircle,
    ArrowRight,
    CalendarDays,
    History,
    RefreshCw,
} from "lucide-react";


// =========================================================
// SHARED STYLES
// =========================================================

const panel = `
    min-w-0

    rounded-2xl
    border
    border-slate-200

    bg-white
    p-4

    text-slate-900
    shadow-sm

    dark:border-white/10
    dark:bg-[#101b2d]
    dark:text-slate-100

    sm:p-5
`;


const action = `
    inline-flex
    min-h-11

    items-center
    justify-center
    gap-2

    rounded-xl

    bg-gradient-to-r
    from-indigo-700
    to-violet-700

    px-4

    text-sm
    font-semibold
    text-white

    hover:brightness-110

    focus-visible:ring-2
    focus-visible:ring-cyan-500
`;


// =========================================================
// SKELETON BLOCK
// =========================================================

function Block({ size }) {
    return (
        <div
            className={`
                rounded-lg

                bg-slate-200
                dark:bg-white/10

                ${size}
            `}
        />
    );
}


// =========================================================
// STUDENT DAILY SKELETON
// =========================================================

export function StudentDailySkeleton({
    history = false,
    label,
}) {
    return (
        <div
            role="status"
            className="motion-safe:animate-pulse"
        >
            <span className="sr-only">
                {label ||
                    (
                        history
                            ? "Rejalar tarixi yuklanmoqda…"
                            : "Bugungi topshiriqlar yuklanmoqda…"
                    )}
            </span>


            {/* ========================================= */}
            {/* HISTORY SKELETON                          */}
            {/* ========================================= */}

            {history ? (
                <div
                    aria-hidden="true"
                    className="space-y-3"
                >
                    {[1, 2, 3].map(id => (
                        <div
                            key={id}
                            className={`
                                ${panel}

                                flex
                                items-center
                                gap-4
                            `}
                        >
                            <Block
                                size="h-11 w-11 shrink-0"
                            />

                            <div className="flex-1 space-y-2">
                                <Block size="h-5 w-2/3" />

                                <Block size="h-4 w-1/2" />
                            </div>

                            <Block
                                size="hidden h-11 w-40 sm:block"
                            />
                        </div>
                    ))}
                </div>
            ) : (
                /* ===================================== */
                /* TODAY SKELETON                        */
                /* ===================================== */

                <div
                    aria-hidden="true"
                    className="
                        grid
                        items-start
                        gap-4

                        lg:grid-cols-[340px_minmax(0,1fr)]
                    "
                >
                    {/* ================================= */}
                    {/* LEFT SIDEBAR SKELETON             */}
                    {/* ================================= */}

                    <div
                        className={`
                            ${panel}
                            space-y-4
                        `}
                    >
                        {/* Plan title */}

                        <Block size="h-7 w-2/3" />


                        {/* Mentor and date */}

                        <div
                            className="
                                grid
                                grid-cols-2
                                gap-3
                            "
                        >
                            <Block size="h-9" />

                            <Block size="h-9" />
                        </div>


                        {/* Progress skeleton */}

                        <div
                            className="
                                space-y-2

                                rounded-2xl

                                bg-slate-50
                                p-3

                                dark:bg-slate-950/30
                            "
                        >
                            <Block size="h-6 w-3/4" />

                            <Block size="h-2" />

                            {[1, 2, 3].map(id => (
                                <Block
                                    key={id}
                                    size="h-9"
                                />
                            ))}
                        </div>
                    </div>


                    {/* ================================= */}
                    {/* RIGHT TASKS SKELETON              */}
                    {/* ================================= */}

                    <div
                        className={`
                            ${panel}
                            space-y-3
                        `}
                    >
                        <Block size="h-6 w-1/2" />

                        {[1, 2].map(id => (
                            <div
                                key={id}
                                className="
                                    flex
                                    flex-col
                                    gap-3

                                    rounded-2xl
                                    border
                                    border-slate-200

                                    p-4

                                    dark:border-white/10

                                    sm:min-h-[108px]
                                    sm:flex-row
                                    sm:items-center
                                "
                            >
                                <div
                                    className="
                                        flex-1
                                        space-y-3
                                    "
                                >
                                    <Block
                                        size="h-5 w-1/2"
                                    />

                                    <Block
                                        size="h-5 w-4/5"
                                    />
                                </div>

                                <Block
                                    size="h-11 sm:w-32"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}


// =========================================================
// EMPTY STATE
// =========================================================

export function StudentDailyEmpty({
    history = false,
}) {
    const Icon = history
        ? History
        : CalendarDays;

    return (
        <section
            className={`
                ${panel}

                flex
                flex-col
                items-center
                gap-3

                text-center
            `}
        >
            {/* Empty state icon */}

            <Icon
                size={48}
                aria-hidden="true"
                className="
                    rounded-2xl

                    bg-indigo-500/10

                    p-3

                    text-indigo-700

                    dark:text-indigo-300
                "
            />


            {/* Empty state title */}

            <h2
                className="
                    text-xl
                    font-bold
                "
            >
                {history
                    ? "Hozircha rejalar yo‘q."
                    : "Bugun sizga topshiriq berilmagan"}
            </h2>


            {/* Empty state description */}

            <p
                className="
                    text-sm
                    text-slate-600

                    dark:text-slate-300
                "
            >
                {history
                    ? "O‘tgan kunlardagi rejalaringiz shu yerda ko‘rinadi."
                    : "O‘tgan mavzuni takrorlash uchun katalogdan mashq tanlashingiz mumkin."}
            </p>


            {/* Assignments catalog */}

            {!history && (
                <Link
                    to="/assignments"
                    className={action}
                >
                    Mustaqil mashq tanlash

                    <ArrowRight
                        size={16}
                        aria-hidden="true"
                    />
                </Link>
            )}
        </section>
    );
}


// =========================================================
// ERROR STATE
// =========================================================

export function StudentDailyError({
    error,
    onRetry,
    title = "Bugungi rejalarni yuklab bo‘lmadi",
    children,
}) {
    const message =
        typeof error?.message === "string"
            ? error.message.trim()
            : "";

    return (
        <section
            className={`
                ${panel}

                space-y-3
                text-center
            `}
        >
            {/* Error icon */}

            <AlertCircle
                size={32}
                aria-hidden="true"
                className="
                    mx-auto

                    text-rose-600

                    dark:text-rose-300
                "
            />


            {/* Error message */}

            <div
                role="alert"
                className="space-y-2"
            >
                <h2
                    className="
                        text-lg
                        font-bold
                    "
                >
                    {title}
                </h2>

                {message && (
                    <p
                        className="
                            text-sm
                            [overflow-wrap:anywhere]
                        "
                    >
                        {message}
                    </p>
                )}
            </div>


            {/* Error actions */}

            <div
                className="
                    flex
                    flex-wrap
                    justify-center
                    gap-2
                "
            >
                <button
                    type="button"
                    className={action}
                    onClick={onRetry}
                >
                    <RefreshCw
                        size={16}
                        aria-hidden="true"
                    />

                    Qayta urinish
                </button>

                {children}
            </div>
        </section>
    );
}