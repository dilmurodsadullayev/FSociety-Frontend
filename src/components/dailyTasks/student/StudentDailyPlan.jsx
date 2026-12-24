import React from "react";
import { Link } from "react-router-dom";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    ArrowUpRight,
    CalendarDays,
    GraduationCap,
    ListChecks,
    Star,
} from "lucide-react";

import StudentDailyProgress from "./StudentDailyProgress";
import StudentDailyTaskCard from "./StudentDailyTaskCard";


// =========================================================
// UZBEK MONTHS
// =========================================================

const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
];


// =========================================================
// SHARED PANEL STYLES
// =========================================================

const panel = `
    min-w-0

    rounded-3xl
    border
    border-slate-200

    bg-white
    px-4

    text-slate-900
    shadow-sm

    dark:border-white/10
    dark:bg-[#101b2d]
    dark:text-slate-100

    sm:px-5
`;


// =========================================================
// STUDENT DAILY PLAN
// =========================================================

export default function StudentDailyPlan({ plan }) {
    const reduced = useReducedMotion();

    const date = new Date(
        plan.date || NaN
    );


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
                        y: 6,
                    }
            }
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{
                duration: reduced ? 0 : 0.2,
            }}
            className="
                grid
                min-w-0
                items-start
                gap-4

                lg:grid-cols-[340px_minmax(0,1fr)]
            "
        >
            {/* ========================================= */}
            {/* LEFT SIDEBAR                              */}
            {/* ========================================= */}

            <section
                className={`${panel} py-4`}
            >
                {/* Plan title */}

                <h2
                    className="
                        text-xl
                        font-bold
                        tracking-tight

                        [overflow-wrap:anywhere]
                    "
                >
                    {plan.title}
                </h2>


                {/* ===================================== */}
                {/* PLAN INFORMATION                      */}
                {/* ===================================== */}

                <div
                    className="
                        my-3

                        grid
                        gap-3

                        text-sm

                        min-[375px]:grid-cols-2
                    "
                >
                    {/* ================================= */}
                    {/* MENTOR INFORMATION                */}
                    {/* ================================= */}

                    <div
                        className="
                            flex
                            min-w-0
                            items-center
                            gap-3
                        "
                    >
                        <GraduationCap
                            aria-hidden="true"
                            size={36}
                            className="
                                shrink-0
                                rounded-xl

                                bg-cyan-50
                                p-2

                                text-cyan-800

                                dark:bg-cyan-400/10
                                dark:text-cyan-300

                                min-[375px]:hidden
                            "
                        />

                        <div className="min-w-0">
                            <p
                                className="
                                    text-xs
                                    text-slate-600

                                    dark:text-slate-300
                                "
                            >
                                Rejani tuzgan mentor
                            </p>


                            {/* Mentor profile link */}

                            {plan.mentor ? (
                                <Link
                                    to={
                                        "/" +
                                        encodeURIComponent(
                                            plan.mentor
                                        ) +
                                        "/profile"
                                    }
                                    title="Mentor profilini ochish"
                                    className="
                                        inline-flex
                                        max-w-full
                                        items-center
                                        gap-1

                                        rounded

                                        font-bold
                                        text-cyan-800

                                        hover:underline

                                        focus-visible:ring-2

                                        dark:text-cyan-300
                                    "
                                >
                                    <span
                                        className="
                                            min-w-0
                                            [overflow-wrap:anywhere]
                                        "
                                    >
                                        @{plan.mentor}
                                    </span>

                                    <ArrowUpRight
                                        size={15}
                                        aria-hidden="true"
                                        className="shrink-0"
                                    />
                                </Link>
                            ) : (
                                "Ko‘rsatilmagan"
                            )}
                        </div>
                    </div>


                    {/* ================================= */}
                    {/* PLAN DATE                         */}
                    {/* ================================= */}

                    {Number.isFinite(date.getTime()) && (
                        <div
                            className="
                                flex
                                items-center
                                gap-3
                            "
                        >
                            <CalendarDays
                                aria-hidden="true"
                                size={36}
                                className="
                                    shrink-0
                                    rounded-xl

                                    bg-indigo-50
                                    p-2

                                    text-indigo-700

                                    dark:bg-indigo-400/10
                                    dark:text-indigo-300

                                    min-[375px]:hidden
                                "
                            />

                            <div>
                                <p
                                    className="
                                        text-xs
                                        text-slate-600

                                        dark:text-slate-300
                                    "
                                >
                                    Reja sanasi
                                </p>

                                <time
                                    dateTime={plan.date}
                                    className="font-semibold"
                                >
                                    {date.getUTCDate()}-
                                    {months[date.getUTCMonth()]}
                                    {" "}
                                    {date.getUTCFullYear()}
                                </time>
                            </div>
                        </div>
                    )}
                </div>


                {/* ===================================== */}
                {/* STUDENT PROGRESS                      */}
                {/* ===================================== */}

                <StudentDailyProgress
                    plan={plan}
                />
            </section>


            {/* ========================================= */}
            {/* RIGHT SIDE — TASK GROUPS                  */}
            {/* ========================================= */}

            <div className="min-w-0 space-y-4">
                {groups.map(
                    ([title, Icon, items]) =>
                        items.length > 0 && (
                            <section
                                key={title}
                                className={`
                                    ${panel}
                                    py-4
                                    sm:py-5
                                `}
                            >
                                {/* ===================== */}
                                {/* GROUP HEADER          */}
                                {/* ===================== */}

                                <h3
                                    className="
                                        mb-4

                                        flex
                                        items-center
                                        gap-2

                                        font-bold
                                    "
                                >
                                    <Icon
                                        size={19}
                                        aria-hidden="true"
                                        className={
                                            items[0].is_bonus
                                                ? `
                                                    text-amber-700
                                                    dark:text-amber-300
                                                `
                                                : `
                                                    text-teal-700
                                                    dark:text-teal-300
                                                `
                                        }
                                    />

                                    {title}


                                    {/* Task count */}

                                    <span
                                        className="
                                            ml-auto

                                            rounded-full

                                            bg-slate-100

                                            px-2.5
                                            py-1

                                            text-xs

                                            dark:bg-slate-800
                                        "
                                    >
                                        {items.length} ta
                                    </span>
                                </h3>


                                {/* ===================== */}
                                {/* TASK LIST             */}
                                {/* ===================== */}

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


                {/* ===================================== */}
                {/* EMPTY PLAN                            */}
                {/* ===================================== */}

                {!plan.items.length && (
                    <p
                        className={`
                            ${panel}
                            py-4
                            sm:py-5
                        `}
                    >
                        Bu rejada topshiriq yo‘q.
                    </p>
                )}
            </div>
        </motion.article>
    );
}