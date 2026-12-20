import React from "react";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    CalendarDays,
    GraduationCap,
    ListChecks,
    Star,
} from "lucide-react";

import StudentDailyProgress from "./StudentDailyProgress";

import StudentDailyTaskCard from "./StudentDailyTaskCard";


// =========================================================
// DATE FORMATTER
// =========================================================

const dateFormat = new Intl.DateTimeFormat("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tashkent",
});


// =========================================================
// STUDENT DAILY PLAN
// =========================================================

export default function StudentDailyPlan({ plan }) {

    // =====================================================
    // REDUCED MOTION
    // =====================================================

    const reduced = useReducedMotion();


    // =====================================================
    // PLAN DATE
    // =====================================================

    const date = Date.parse(plan.date);


    // =====================================================
    // TASK GROUPS
    // =====================================================

    const groups = [
        [
            "Asosiy topshiriqlar",
            ListChecks,
            plan.items.filter(
                item => !item.is_bonus
            ),
        ],

        [
            "Bonus topshiriqlar",
            Star,
            plan.items.filter(
                item => item.is_bonus
            ),
        ],
    ];


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <motion.article
            id={"plan-" + plan.plan_id}

            initial={
                reduced
                    ? false
                    : {
                        opacity: 0,
                        y: 8,
                    }
            }

            animate={{
                opacity: 1,
                y: 0,
            }}

            transition={{
                duration: reduced ? 0 : 0.22,
            }}

            className="
                min-w-0
                space-y-5
                rounded-3xl
                border
                border-slate-200
                bg-white/95
                p-3
                shadow-sm
                backdrop-blur
                dark:border-white/10
                dark:bg-[#0d141e]/95
                sm:p-6
            "
        >

            {/* PLAN HEADER */}

            <header className="space-y-2">

                {/* PLAN TITLE */}

                <h2
                    className="
                        break-words
                        text-xl
                        font-bold
                        sm:text-2xl
                    "
                >
                    {plan.title}
                </h2>


                {/* PLAN INFORMATION */}

                <div
                    className="
                        flex flex-wrap
                        gap-x-5 gap-y-2
                        text-sm
                        text-slate-600
                        dark:text-slate-300
                    "
                >

                    {/* MENTOR */}

                    <span
                        className="
                            inline-flex
                            min-w-0
                            items-center
                            gap-2
                        "
                    >
                        <GraduationCap
                            size={17}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span className="break-all">
                            @{plan.mentor}
                        </span>
                    </span>


                    {/* PLAN DATE */}

                    {Number.isFinite(date) && (
                        <time
                            dateTime={plan.date}
                            className="
                                inline-flex
                                items-center
                                gap-2
                            "
                        >
                            <CalendarDays
                                size={16}
                                aria-hidden="true"
                            />

                            {dateFormat.format(date)}
                        </time>
                    )}

                </div>

            </header>


            {/* DAILY PROGRESS */}

            <StudentDailyProgress plan={plan} />


            {/* TASK GROUPS */}

            {groups.map(([
                title,
                Icon,
                items,
            ]) =>
                items.length > 0 && (
                    <section key={title}>

                        {/* GROUP HEADER */}

                        <h3
                            className="
                                mb-3
                                flex
                                items-center
                                gap-2
                                font-bold
                            "
                        >

                            {/* GROUP ICON */}

                            <Icon
                                size={18}
                                aria-hidden="true"
                                className={
                                    items[0].is_bonus
                                        ? "text-amber-600 dark:text-amber-300"
                                        : "text-teal-700 dark:text-teal-300"
                                }
                            />

                            {title}


                            {/* TASK COUNT */}

                            <span
                                className="
                                    ml-auto
                                    rounded-full
                                    bg-slate-100
                                    px-2 py-1
                                    text-xs
                                    dark:bg-slate-800
                                "
                            >
                                {items.length}
                            </span>

                        </h3>


                        {/* TASK LIST */}

                        <ol className="space-y-3">

                            {items.map(item => (
                                <StudentDailyTaskCard
                                    key={item.item_id}
                                    item={item}
                                    next={
                                        item.item_id ===
                                        plan.next_item?.item_id
                                    }
                                />
                            ))}

                        </ol>

                    </section>
                )
            )}

        </motion.article>
    );
}