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
    // PROGRESS PERCENTAGE
    // =====================================================

    const percent = Math.min(
        100,
        Math.max(
            0,
            Number(plan.percent) || 0
        )
    );


    // =====================================================
    // REQUIRED TASKS
    // =====================================================

    const main = plan.items.filter(
        item => !item.is_bonus
    );


    // =====================================================
    // COUNT TASK STATES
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
            count(
                "submitted",
                "under_review"
            ),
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
                space-y-2

                rounded-2xl

                bg-slate-100
                p-3

                dark:bg-white/5
            "
        >
            {plan.required_total > 0 ? (
                <>
                    {/* ================================= */}
                    {/* PROGRESS HEADER                   */}
                    {/* ================================= */}

                    <div
                        className="
                            flex
                            flex-wrap
                            items-center
                            justify-between
                            gap-2
                        "
                    >
                        <h3
                            className="
                                text-sm
                                font-semibold
                            "
                        >
                            Asosiy topshiriqlar ·{" "}
                            {plan.required_done}
                            /
                            {plan.required_total}
                        </h3>


                        {/* Percentage */}

                        <span
                            className="
                                text-xl
                                font-bold
                                tabular-nums

                                text-cyan-800

                                dark:text-cyan-300
                            "
                        >
                            {percent}%
                        </span>
                    </div>


                    {/* ================================= */}
                    {/* PROGRESS BAR                      */}
                    {/* ================================= */}

                    <div
                        role="progressbar"
                        aria-label={
                            plan.title +
                            " — asosiy topshiriqlar"
                        }
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="
                            h-2.5

                            overflow-hidden
                            rounded-full

                            bg-slate-300

                            dark:bg-slate-700
                        "
                    >
                        <div
                            style={{
                                width: percent + "%",
                            }}
                            className="
                                h-full
                                rounded-full

                                bg-gradient-to-r
                                from-indigo-600
                                to-cyan-600

                                dark:from-indigo-400
                                dark:to-cyan-300

                                motion-safe:transition-[width]
                                motion-safe:duration-500
                            "
                        />
                    </div>


                    {/* ================================= */}
                    {/* TASK STATISTICS                   */}
                    {/* ================================= */}

                    <dl
                        className="
                            grid
                            gap-1

                            sm:grid-cols-3

                            lg:grid-cols-1
                        "
                    >
                        {stats.map(
                            ([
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

                                        px-2
                                        py-1.5

                                        dark:bg-slate-900

                                        sm:flex-col
                                        sm:items-start

                                        lg:flex-row
                                        lg:items-center
                                    "
                                >
                                    {/* Statistic label */}

                                    <dt
                                        className={`
                                            flex
                                            items-center
                                            gap-2

                                            text-sm
                                            font-medium

                                            ${color}
                                        `}
                                    >
                                        <Icon
                                            size={16}
                                            className="shrink-0"
                                            aria-hidden="true"
                                        />

                                        {label}
                                    </dt>


                                    {/* Statistic value */}

                                    <dd
                                        className="
                                            text-base
                                            font-bold
                                            tabular-nums
                                        "
                                    >
                                        {value}
                                    </dd>
                                </div>
                            )
                        )}
                    </dl>


                    {/* ================================= */}
                    {/* COMPLETED PLAN                    */}
                    {/* ================================= */}

                    {plan.is_complete && (
                        <p
                            role="status"
                            className="
                                flex
                                items-center
                                gap-2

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

                            Barakalla! Rejadagi barcha
                            asosiy topshiriqlar qabul qilindi.
                        </p>
                    )}
                </>
            ) : (
                /* ===================================== */
                /* NO REQUIRED TASKS                     */
                /* ===================================== */

                <p className="text-sm">
                    Hisobga olinadigan asosiy topshiriq yo‘q.
                </p>
            )}


            {/* ========================================= */}
            {/* BONUS PROGRESS                            */}
            {/* ========================================= */}

            {plan.bonus_total > 0 && (
                <p
                    className="
                        flex
                        items-center
                        gap-2

                        text-sm
                        font-medium

                        text-amber-800

                        dark:text-amber-300
                    "
                >
                    <Star
                        size={16}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    Bonus · {plan.bonus_done}/{plan.bonus_total}
                </p>
            )}
        </section>
    );
}