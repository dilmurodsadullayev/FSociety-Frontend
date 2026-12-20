import React from "react";

import {
    CheckCircle2,
    Clock,
    Pencil,
    Star,
    Trophy,
} from "lucide-react";


// =========================================================
// STUDENT DAILY PROGRESS
// =========================================================

export default function StudentDailyProgress({ plan }) {

    // =====================================================
    // REQUIRED TASKS
    // =====================================================

    const main = plan.items.filter(
        item => !item.is_bonus
    );


    // =====================================================
    // STATUS COUNTER
    // =====================================================

    const count = (...statuses) =>
        main.filter(
            item => statuses.includes(item.status)
        ).length;


    // =====================================================
    // STATISTICS CONFIGURATION
    // =====================================================

    const stats = [
        [
            "Qabul qilindi",
            plan.required_done,
            CheckCircle2,
            "text-emerald-700 dark:text-emerald-300",
        ],

        [
            "Tekshiruvda",
            count("submitted", "under_review"),
            Clock,
            "text-sky-700 dark:text-sky-300",
        ],

        [
            "Tuzatish kerak",
            count("changes_requested"),
            Pencil,
            "text-amber-800 dark:text-amber-300",
        ],
    ];


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label="Reja bo‘yicha natijalar"
            className="
                space-y-4
                rounded-2xl
                bg-slate-50
                p-4
                dark:bg-white/5
            "
        >

            {plan.required_total > 0 ? (
                <>

                    {/* PROGRESS HEADER */}

                    <div
                        className="
                            flex flex-wrap
                            items-center justify-between
                            gap-2
                        "
                    >
                        <h3 className="font-semibold">
                            Asosiy topshiriqlar ·{" "}
                            {plan.required_done}/{plan.required_total}
                        </h3>

                        <span
                            className="
                                text-xl font-bold
                                tabular-nums
                                text-teal-700
                                dark:text-teal-300
                            "
                        >
                            {plan.percent}%
                        </span>
                    </div>


                    {/* PROGRESS BAR */}

                    <div
                        role="progressbar"
                        aria-label={
                            plan.title +
                            " — asosiy topshiriqlar"
                        }
                        aria-valuenow={plan.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="
                            h-2.5
                            overflow-hidden
                            rounded-full
                            bg-slate-200
                            dark:bg-slate-700
                        "
                    >
                        <div
                            style={{
                                width: plan.percent + "%",
                            }}
                            className="
                                h-full
                                rounded-full
                                bg-gradient-to-r
                                from-teal-600
                                to-emerald-500
                                motion-safe:transition-[width]
                                motion-safe:duration-500
                            "
                        />
                    </div>


                    {/* STATISTICS CARDS */}

                    <dl
                        className="
                            grid gap-2
                            sm:grid-cols-3
                        "
                    >
                        {stats.map(([
                            label,
                            value,
                            Icon,
                            color,
                        ]) => (
                            <div
                                key={label}
                                className="
                                    flex
                                    items-center
                                    justify-between
                                    gap-2
                                    rounded-xl
                                    bg-white
                                    p-3
                                    dark:bg-slate-900
                                    sm:flex-col
                                    sm:items-start
                                "
                            >
                                <dt
                                    className={
                                        "flex items-center gap-2 text-sm font-medium " +
                                        color
                                    }
                                >
                                    <Icon
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    {label}
                                </dt>

                                <dd
                                    className="
                                        text-xl
                                        font-bold
                                        tabular-nums
                                    "
                                >
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>


                    {/* COMPLETED STATE */}

                    {plan.is_complete && (
                        <p
                            role="status"
                            className="
                                flex items-center gap-2
                                font-semibold
                                text-emerald-800
                                dark:text-emerald-300
                            "
                        >
                            <Trophy
                                size={20}
                                className="shrink-0"
                                aria-hidden="true"
                            />

                            Barakalla! Rejadagi barcha asosiy
                            topshiriqlar qabul qilindi.
                        </p>
                    )}

                </>
            ) : (

                // NO REQUIRED TASKS

                <p className="text-sm">
                    Hisobga olinadigan asosiy topshiriq yo‘q.
                </p>
            )}


            {/* BONUS PROGRESS */}

            {plan.bonus_total > 0 && (
                <p
                    className="
                        flex items-center gap-2
                        text-sm font-medium
                        text-amber-800
                        dark:text-amber-300
                    "
                >
                    <Star
                        size={16}
                        aria-hidden="true"
                    />

                    Bonus · {plan.bonus_done}/{plan.bonus_total}
                </p>
            )}

        </section>
    );
}