import React, {
    useEffect,
} from "react";

import {
    useSelector,
    useStore,
} from "react-redux";

import { Link } from "react-router-dom";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    ArrowRight,
    CalendarDays,
    Clock,
    Timer,
    Pencil,
    RefreshCw,
    Snowflake,
    Star,
    Trophy,
} from "lucide-react";

import {
    useNewYear,
} from "../../../features/newYear/context/NewYearContext";

import {
    fetchDailyHome,
    selectDailyHome,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import HomeDailyTasksSkeleton
    from "./HomeDailyTasksSkeleton";

import useDailyHomeClock, {
    taskTiming,
} from "../../../hooks/dailyTasks/useDailyHomeClock";


// =========================================================
// MOTIVATIONAL MESSAGE
// =========================================================

function message(plan, pending) {
    const next = plan.next_item;


    // Waiting for mentor

    if (!next?.can_work) {
        return pending
            ? "Mentor javobini shu yerda kuzating."
            : "";
    }


    // Changes requested

    if (next.status === "changes_requested") {
        return "Mentor izohini o‘qib, yechimni tuzating.";
    }


    // Optional bonus

    if (next.is_bonus) {
        return "Qo‘shimcha mashq ixtiyoriy.";
    }


    // Last required task

    if (
        plan.required_done > 0 &&
        plan.required_total - plan.required_done === 1
    ) {
        return "Yana bitta asosiy topshiriq qoldi!";
    }


    // Started or new task

    return next.status === "in_progress"
        ? "Boshlagan mashqingizni davom ettiring."
        : "Birinchi qadam — topshiriq shartini o‘qish.";
}


// =========================================================
// PLAN SUMMARY
// =========================================================

function PlanSummary({
    plan,
    winter,
    now,
}) {

    // =====================================================
    // NEXT TASK
    // =====================================================

    const next = plan.next_item;


    // =====================================================
    // TASK STATISTICS
    // =====================================================

    const counts = plan.counts || {};

    const pending =
        (counts.submitted || 0) +
        (counts.under_review || 0);


    // =====================================================
    // DEADLINE
    // =====================================================

    const timing = taskTiming(
        plan,
        now
    );


    // =====================================================
    // MOTIVATIONAL MESSAGE
    // =====================================================

    const hint = message(
        plan,
        pending
    );


    // =====================================================
    // ACTION LABEL
    // =====================================================

    const action =
        next?.status === "changes_requested"
            ? "Tuzatish"
            : next?.status === "in_progress"
                ? "Davom etish"
                : "Boshlash";


    // =====================================================
    // STATUS BADGES
    // =====================================================

    const badges = [

        [
            plan.is_complete,
            Trophy,
            "Asosiy reja bajarildi!",
            "text-emerald-800 dark:text-emerald-300",
        ],

        [
            pending > 0,
            Clock,
            "Tekshiruvda · " + pending,
            "text-sky-800 dark:text-sky-300",
        ],

        [
            counts.changes_requested > 0,
            Pencil,
            "Tuzatish kerak · " + counts.changes_requested,
            "text-orange-800 dark:text-orange-300",
        ],

        [
            plan.bonus_total > 0,
            Star,
            "Bonus · " +
                plan.bonus_done +
                "/" +
                plan.bonus_total,
            "text-amber-800 dark:text-amber-300",
        ],

    ].filter(([visible]) => visible);


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            className="
                space-y-3
                border-t
                border-slate-400/20
                pt-4
            "
        >

            {/* PLAN INFORMATION */}

            <div className="[overflow-wrap:anywhere]">

                <h3 className="font-bold">
                    {plan.title}
                </h3>

                <p
                    className="
                        text-xs
                        text-slate-600
                        dark:text-slate-400
                    "
                >
                    @{plan.mentor}
                </p>

            </div>


            {/* REQUIRED PROGRESS */}

            {plan.required_total > 0 && (
                <div className="space-y-2">

                    <div
                        className="
                            flex
                            justify-between
                            text-sm
                            font-semibold
                            tabular-nums
                        "
                    >

                        <span>
                            Asosiy · {plan.required_done}/
                            {plan.required_total}
                        </span>

                        <span>
                            {plan.percent}%
                        </span>

                    </div>


                    {/* ANIMATED PROGRESS BAR */}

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
                            h-2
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

                            className={
                                `h-full
                                rounded-full
                                bg-gradient-to-r
                                motion-safe:transition-[width]
                                motion-safe:duration-500 ` +
                                (
                                    winter
                                        ? "from-sky-500 to-indigo-500"
                                        : "from-teal-600 to-emerald-400"
                                )
                            }
                        />

                    </div>

                </div>
            )}


            {/* STATUS BADGES */}

            {badges.length > 0 && (
                <div className="flex flex-wrap gap-2">

                    {badges.map(([
                        ,
                        Icon,
                        label,
                        color,
                    ]) => (

                        <span
                            key={label}

                            className={
                                `inline-flex
                                items-center
                                gap-1
                                rounded-lg
                                bg-slate-400/10
                                px-2 py-1
                                text-xs
                                font-semibold ` +
                                color
                            }
                        >

                            <Icon
                                size={14}
                                aria-hidden="true"
                            />

                            {label}

                        </span>

                    ))}

                </div>
            )}


            {/* MOTIVATIONAL MESSAGE */}

            {next?.can_work && timing.expired ? (

                <p
                    role="status"
                    className="text-sm"
                >
                    Vaqt tugadi. Barcha rejalardan
                    holatni tekshiring.
                </p>

            ) : hint && (

                <p
                    className="
                        text-sm
                        font-medium
                        text-slate-700
                        dark:text-slate-200
                    "
                >
                    {hint}
                </p>

            )}


            {/* NEXT ASSIGNMENT */}

            {next?.can_work && !timing.expired && (
                <div className="space-y-2">

                    {/* NEXT TASK TITLE */}

                    <p
                        className="
                            text-sm
                            [overflow-wrap:anywhere]
                        "
                    >
                        {next.is_bonus
                            ? "Keyingi bonus"
                            : "Keyingi topshiriq"}

                        {" "}· {next.title}
                    </p>


                    {/* DEADLINE COUNTDOWN */}

                    {timing.label && (
                        <p
                            className={
                                `flex
                                items-center
                                gap-1.5
                                text-xs
                                font-semibold
                                tabular-nums ` +
                                (
                                    timing.urgent
                                        ? "text-orange-800 dark:text-orange-300"
                                        : "text-slate-600 dark:text-slate-300"
                                )
                            }
                        >

                            <Timer
                                size={15}
                                aria-hidden="true"
                            />

                            {timing.label}

                        </p>
                    )}


                    {/* ACTION BUTTON */}

                    <Link
                        to={
                            "/assignments/" +
                            encodeURIComponent(next.slug) +
                            "?daily_item_id=" +
                            encodeURIComponent(next.item_id)
                        }

                        aria-label={
                            action + " — " + next.title
                        }

                        className={
                            `flex
                            min-h-11
                            items-center
                            justify-center
                            gap-2
                            rounded-xl
                            text-sm
                            font-bold
                            text-white
                            focus-visible:ring-2
                            focus-visible:ring-cyan-500 ` +
                            (
                                winter
                                    ? "bg-sky-700 hover:bg-sky-800"
                                    : "bg-teal-700 hover:bg-teal-800"
                            )
                        }
                    >

                        {action}

                        <ArrowRight
                            size={16}
                            aria-hidden="true"
                        />

                    </Link>

                </div>
            )}

        </div>
    );
}


// =========================================================
// HOME DAILY TASKS CARD
// =========================================================

export default function HomeDailyTasksCard() {

    // =====================================================
    // REDUX STORE
    // =====================================================

    const store = useStore();


    // =====================================================
    // REDUCED MOTION
    // =====================================================

    const reduced = useReducedMotion();


    // =====================================================
    // WINTER SETTINGS
    // =====================================================

    const { settings } = useNewYear();

    const winter =
        settings?.winterBackgroundEnabled ?? true;

    const Mark = winter
        ? Snowflake
        : CalendarDays;


    // =====================================================
    // CURRENT OWNER
    // =====================================================

    const owner = useSelector(
        ({ auth, studentDailyTasks }) =>

            auth.isLoggedIn === true &&

            auth.isLoading === false &&

            String(
                auth.user?.id ?? auth.user?.pk
            ) === studentDailyTasks.ownerId

                ? studentDailyTasks.ownerId
                : null
    );


    // =====================================================
    // REDUX STATE
    // =====================================================

    const {
        data,
        status,
    } = useSelector(selectDailyHome);


    // =====================================================
    // DAILY CLOCK
    // =====================================================

    const now = useDailyHomeClock(
        owner,
        data
    );


    // =====================================================
    // FETCH DAILY TASKS
    // =====================================================

    useEffect(() => {

        if (
            owner &&
            selectDailyHome(
                store.getState()
            ).status !== "loading"
        ) {
            store.dispatch(
                fetchDailyHome()
            );
        }

    }, [
        owner,
        store,
    ]);


    // =====================================================
    // GUEST USER
    // =====================================================

    if (!owner) {
        return null;
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (status === "failed") {
        return (
            <button
                type="button"

                onClick={() =>
                    store.dispatch(
                        fetchDailyHome()
                    )
                }

                className="
                    mt-3
                    flex
                    min-h-11
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-slate-400/50
                    text-sm
                    text-slate-800
                    dark:text-slate-100
                "
            >

                <RefreshCw
                    size={16}
                    aria-hidden="true"
                />

                Rejalarni qayta yuklash

            </button>
        );
    }


    // =====================================================
    // INITIAL LOADING
    // =====================================================

    if (
        data == null &&
        (
            status === "idle" ||
            status === "loading"
        )
    ) {
        return <HomeDailyTasksSkeleton />;
    }


    // =====================================================
    // EMPTY STATE
    // =====================================================

    if (
        !Array.isArray(data) ||
        !data.length
    ) {
        return null;
    }


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <motion.section

            aria-label="Bugungi topshiriqlar"

            aria-busy={status === "loading"}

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
                mt-3
                min-w-0
                space-y-4
                rounded-3xl
                border
                border-cyan-500/20
                bg-[#f9fbff]
                p-5
                text-slate-900
                shadow-sm
                dark:bg-[#0d1117]
                dark:text-slate-100
                sm:mt-4
            "
        >

            {/* HEADER */}

            <h2
                className="
                    flex
                    items-center
                    gap-2
                    font-bold
                "
            >

                <Mark
                    size={32}

                    aria-hidden="true"

                    className="
                        shrink-0
                        rounded-xl
                        bg-cyan-500/10
                        p-1.5
                        text-cyan-700
                        dark:text-cyan-300
                    "
                />

                Bugungi topshiriqlar

            </h2>


            {/* DAILY PLANS */}

            {data.map(plan => (
                <PlanSummary
                    key={plan.plan_id}
                    plan={plan}
                    winter={winter}
                    now={now}
                />
            ))}


            {/* ALL DAILY TASKS */}

            <Link
                to="/daily-tasks"

                className="
                    flex
                    min-h-11
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-cyan-500/10
                    text-sm
                    font-semibold
                    text-cyan-800
                    hover:bg-cyan-500/20
                    dark:text-cyan-300
                "
            >

                Barcha rejalar

                <ArrowRight
                    size={16}
                    aria-hidden="true"
                />

            </Link>

        </motion.section>
    );
}