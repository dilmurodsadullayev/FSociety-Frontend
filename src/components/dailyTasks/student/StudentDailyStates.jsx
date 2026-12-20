import React from "react";

import { Link } from "react-router-dom";

import {
    AlertCircle,
    CalendarDays,
    RefreshCw,
} from "lucide-react";


// =========================================================
// SHARED STYLES
// =========================================================

const panel = `
    rounded-2xl
    border
    border-slate-200
    bg-white
    p-4
    shadow-sm
    dark:border-white/10
    dark:bg-slate-900
    sm:p-6
`;

const action = `
    inline-flex
    min-h-11
    items-center
    justify-center
    gap-2
    rounded-xl
    bg-teal-700
    px-4
    text-sm
    font-semibold
    text-white
    hover:bg-teal-800
    focus-visible:ring-2
    focus-visible:ring-teal-500
`;


// =========================================================
// SKELETON BLOCK
// =========================================================

function Block({ size }) {
    return (
        <div
            className={
                "rounded-lg bg-slate-200 dark:bg-slate-700 " +
                size
            }
        />
    );
}


// =========================================================
// STUDENT DAILY SKELETON
// =========================================================

export function StudentDailySkeleton() {
    return (
        <div
            role="status"
            className={panel}
        >
            <span className="sr-only">
                Bugungi topshiriqlar yuklanmoqda…
            </span>

            <div
                aria-hidden="true"
                className="
                    space-y-5
                    motion-safe:animate-pulse
                "
            >

                {/* PLAN HEADER SKELETON */}

                <div className="space-y-2">

                    <Block size="h-6 w-2/3" />

                    <Block size="h-4 w-1/3" />

                </div>


                {/* PROGRESS SKELETON */}

                <div
                    className="
                        space-y-4
                        rounded-2xl
                        bg-slate-50
                        p-4
                        dark:bg-white/5
                    "
                >

                    {/* PROGRESS TITLE */}

                    <div className="flex justify-between">

                        <Block size="h-6 w-1/2" />

                        <Block size="h-6 w-12" />

                    </div>


                    {/* PROGRESS BAR */}

                    <Block size="h-2.5 w-full" />


                    {/* STATISTICS CARDS */}

                    <div
                        className="
                            grid gap-2
                            sm:grid-cols-3
                        "
                    >
                        {[1, 2, 3].map(id => (
                            <Block
                                key={id}
                                size="h-12 sm:h-20"
                            />
                        ))}
                    </div>

                </div>


                {/* TASK CARDS SKELETON */}

                <div className="space-y-3">

                    <Block size="h-5 w-44 max-w-full" />

                    {[1, 2, 3].map(id => (
                        <div
                            key={id}
                            className="
                                flex flex-col gap-4
                                rounded-2xl
                                border
                                border-slate-200
                                p-4
                                dark:border-white/10
                                sm:flex-row
                                sm:items-center
                            "
                        >

                            {/* TASK INFORMATION */}

                            <div className="flex-1 space-y-2">

                                <Block size="h-5 w-2/3" />

                                <Block size="h-5 w-1/2" />

                            </div>


                            {/* ACTION BUTTON */}

                            <Block size="h-11 w-full sm:w-28" />

                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}


// =========================================================
// STUDENT DAILY EMPTY STATE
// =========================================================

export function StudentDailyEmpty() {
    return (
        <section
            className={
                panel + " space-y-3 text-center"
            }
        >

            {/* EMPTY ICON */}

            <CalendarDays
                className="
                    mx-auto
                    text-teal-700
                    dark:text-teal-300
                "
                size={32}
                aria-hidden="true"
            />


            {/* TITLE */}

            <h2 className="text-lg font-bold">
                Bugun sizga reja biriktirilmagan
            </h2>


            {/* DESCRIPTION */}

            <p
                className="
                    text-sm
                    text-slate-600
                    dark:text-slate-300
                "
            >
                O‘tgan mavzuni takrorlash uchun katalogdan
                mashq tanlashingiz mumkin.
            </p>


            {/* ASSIGNMENTS BUTTON */}

            <Link
                to="/assignments"
                className={action}
            >
                Mustaqil mashq tanlash
            </Link>

        </section>
    );
}


// =========================================================
// STUDENT DAILY ERROR STATE
// =========================================================

export function StudentDailyError({
    error,
    onRetry,
}) {
    const message =
        typeof error?.message === "string"
            ? error.message.trim()
            : "";

    return (
        <section
            className={
                panel + " space-y-3 text-center"
            }
        >

            {/* ERROR ICON */}

            <AlertCircle
                className="
                    mx-auto
                    text-rose-600
                    dark:text-rose-400
                "
                size={32}
                aria-hidden="true"
            />


            {/* ERROR MESSAGE */}

            <div
                role="alert"
                className="space-y-2"
            >
                <h2 className="text-lg font-bold">
                    Bugungi rejalarni yuklab bo‘lmadi
                </h2>

                {message && (
                    <p className="break-words text-sm">
                        {message}
                    </p>
                )}
            </div>


            {/* RETRY BUTTON */}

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

        </section>
    );
}