import React, {
    useEffect,
    useState,
} from "react";

import {
    useSelector,
    useStore,
} from "react-redux";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CalendarPlus,
    CheckCheck,
    ChevronLeft,
    ChevronRight,
    Code2,
    RefreshCw,
    Snowflake,
    Timer,
} from "lucide-react";

import { useNewYear } from "../../../features/newYear/context/NewYearContext";

import {
    fetchDailyHome,
    selectDailyHome,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import mentorApi from "../../../services/dailyTasks/mentorDailyTasksApi";

import useDailyHomeClock, {
    taskTiming,
} from "../../../hooks/dailyTasks/useDailyHomeClock";

import HomeDailyTasksSkeleton from "./HomeDailyTasksSkeleton";


// =========================================================
// CONFIGURATION
// =========================================================

const mentorPath =
    "/assignments/mentor/daily-tasks";


const labels = {
    active: "Faol",
    draft: "Qoralama",
    scheduled: "Rejalashtirilgan",
    completed: "Yakunlangan",
    cancelled: "Bekor qilingan",
};


// =========================================================
// SHARED STYLES
// =========================================================

const muted = `
    text-xs
    text-slate-600
    dark:text-slate-300
`;


const focus = `
    focus-visible:outline
    focus-visible:outline-2
    focus-visible:outline-cyan-500
`;


const button = `
    mt-3

    flex
    min-h-11

    items-center
    justify-center
    gap-2

    rounded-xl

    bg-gradient-to-r
    from-indigo-700
    to-violet-700

    px-3

    text-sm
    font-bold
    text-white

    hover:brightness-110

    ${focus}
`;


// =========================================================
// ERROR / RETRY
// =========================================================

function Retry({ retry }) {
    return (
        <div className="mt-3">
            <p
                role="alert"
                className="
                    text-sm

                    text-rose-700
                    dark:text-rose-300
                "
            >
                Rejalarni yuklab bo‘lmadi.
            </p>

            <button
                onClick={retry}
                type="button"
                className={`
                    ${button}
                    w-full
                `}
            >
                <RefreshCw
                    size={16}
                    aria-hidden="true"
                />

                Qayta yuklash
            </button>
        </div>
    );
}


// =========================================================
// MENTOR DAILY TASKS
// =========================================================

function Mentor() {
    const [page, setPage] = useState(null);

    const [attempt, retry] = useState(0);


    // =====================================================
    // FETCH MENTOR PLANS
    // =====================================================

    useEffect(() => {
        const controller = new AbortController();

        const { signal } = controller;

        setPage(null);

        mentorApi
            .getPlans(
                {
                    page_size: 2,
                },
                {
                    signal,
                }
            )
            .then(data => {
                if (!signal.aborted) {
                    setPage(
                        Array.isArray(data?.results)
                            ? data
                            : false
                    );
                }
            })
            .catch(() => {
                if (!signal.aborted) {
                    setPage(false);
                }
            });

        return () => {
            controller.abort();
        };
    }, [attempt]);


    // =====================================================
    // MENTOR LOADING
    // =====================================================

    if (page === null) {
        return (
            <HomeDailyTasksSkeleton mentor />
        );
    }


    // =====================================================
    // MENTOR CONTENT
    // =====================================================

    return (
        <>
            {!page ? (
                <Retry
                    retry={() =>
                        retry(value => value + 1)
                    }
                />
            ) : page.results.length ? (
                <div className="mt-3 space-y-2">
                    {/* Total plans */}

                    <p className={muted}>
                        Jami rejalar · {page.count}
                    </p>


                    {/* Mentor plans */}

                    {page.results.map(plan => (
                        <div
                            key={plan.plan_id}
                            className="
                                rounded-xl

                                bg-slate-500/[0.08]

                                px-3
                                py-2
                            "
                        >
                            <p
                                className="
                                    text-sm
                                    font-bold

                                    [overflow-wrap:anywhere]
                                "
                            >
                                {plan.title}
                            </p>

                            <p className={muted}>
                                {plan.date
                                    ?.split("-")
                                    .reverse()
                                    .join(".") || "Sana yo‘q"}

                                {" · "}

                                {labels[plan.status] ||
                                    plan.status}
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="mt-4 text-sm">
                    Hali reja yaratmagansiz.
                </p>
            )}


            {/* Mentor actions */}

            <Link
                className={button}
                to={mentorPath}
            >
                <CalendarPlus size={17} />

                {page && !page.results.length
                    ? "Reja yaratish"
                    : "Rejalarni boshqarish"}
            </Link>
        </>
    );
}


// =========================================================
// STUDENT PLAN
// =========================================================

function Plan({
    plan,
    now,
    winter,
}) {
    const next = plan.next_item;

    const counts = plan.counts || {};


    // =====================================================
    // WAITING RESULTS
    // =====================================================

    const waiting =
        (counts.submitted || 0) +
        (counts.under_review || 0);


    // =====================================================
    // TIME INFORMATION
    // =====================================================

    const time = taskTiming(
        plan,
        now
    );


    // =====================================================
    // PROGRESS
    // =====================================================

    const percent = Math.min(
        100,
        Math.max(
            0,
            Number(plan.percent) || 0
        )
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
    // RENDER
    // =====================================================

    return (
        <>
            {/* ========================================= */}
            {/* PLAN SUMMARY                              */}
            {/* ========================================= */}

            <div
                className="
                    my-3

                    flex
                    items-center
                    gap-3
                "
            >
                {/* Plan information */}

                <div className="min-w-0 flex-1">
                    <h3
                        className="
                            text-lg
                            font-bold
                            leading-tight

                            [overflow-wrap:anywhere]
                        "
                    >
                        {plan.title}
                    </h3>


                    {/* Mentor */}

                    <p
                        className={`
                            ${muted}

                            mt-1
                            [overflow-wrap:anywhere]
                        `}
                    >
                        Mentor ·{" "}

                        {plan.mentor
                            ? "@" + plan.mentor
                            : "Ko‘rsatilmagan"}
                    </p>


                    {/* Required task count */}

                    {plan.required_total > 0 && (
                        <p
                            className="
                                mt-1

                                text-xs
                                font-semibold
                            "
                        >
                            Asosiy ·{" "}

                            {plan.required_done}
                            /
                            {plan.required_total}
                        </p>
                    )}
                </div>


                {/* ===================================== */}
                {/* CIRCULAR PROGRESS                     */}
                {/* ===================================== */}

                {plan.required_total > 0 && (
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
                            relative

                            grid

                            h-16
                            w-16

                            shrink-0
                            place-items-center
                        "
                    >
                        <svg
                            viewBox="0 0 64 64"
                            aria-hidden="true"
                            className="
                                absolute
                                inset-0

                                -rotate-90
                            "
                        >
                            {/* Progress track */}

                            <circle
                                cx="32"
                                cy="32"
                                r="27"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="5"
                                className="
                                    text-slate-200
                                    dark:text-slate-700
                                "
                            />


                            {/* Completed progress */}

                            <circle
                                cx="32"
                                cy="32"
                                r="27"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="5"
                                pathLength="100"
                                strokeDasharray="100"
                                strokeDashoffset={
                                    100 - percent
                                }
                                strokeLinecap={
                                    percent
                                        ? "round"
                                        : "butt"
                                }
                                className={
                                    winter
                                        ? `
                                            text-cyan-700
                                            dark:text-cyan-300
                                        `
                                        : `
                                            text-indigo-600
                                            dark:text-indigo-300
                                        `
                                }
                            />
                        </svg>


                        {/* Percentage */}

                        <b
                            className="
                                text-sm
                                tabular-nums
                            "
                        >
                            {percent}%
                        </b>
                    </div>
                )}
            </div>


            {/* ========================================= */}
            {/* TASK STATISTICS                           */}
            {/* ========================================= */}

            <div
                className="
                    flex
                    flex-wrap
                    gap-1.5

                    text-xs
                    font-semibold
                "
            >
                {/* Completed */}

                {plan.is_complete && (
                    <span
                        className="
                            text-emerald-700
                            dark:text-emerald-300
                        "
                    >
                        Asosiy reja bajarildi!
                    </span>
                )}


                {/* Waiting */}

                {waiting > 0 && (
                    <span
                        className="
                            text-sky-700
                            dark:text-sky-300
                        "
                    >
                        Tekshiruvda · {waiting}
                    </span>
                )}


                {/* Changes requested */}

                {counts.changes_requested > 0 && (
                    <span
                        className="
                            text-orange-700
                            dark:text-orange-300
                        "
                    >
                        Tuzatish kerak ·{" "}
                        {counts.changes_requested}
                    </span>
                )}


                {/* Bonus */}

                {plan.bonus_total > 0 && (
                    <span
                        className="
                            text-amber-800
                            dark:text-amber-300
                        "
                    >
                        Bonus ·{" "}

                        {plan.bonus_done}
                        /
                        {plan.bonus_total}
                    </span>
                )}
            </div>


            {/* ========================================= */}
            {/* NEXT TASK                                 */}
            {/* ========================================= */}

            {next?.can_work && (
                time.expired ? (
                    <p
                        role="status"
                        className="mt-2 text-sm"
                    >
                        Vaqt tugadi. Barcha rejalarni
                        tekshiring.
                    </p>
                ) : (
                    <div className="mt-3">
                        {/* Next task card */}

                        <div
                            className="
                                rounded-xl

                                border
                                border-indigo-200

                                bg-indigo-50

                                p-3

                                dark:border-indigo-400/20
                                dark:bg-indigo-400/10
                            "
                        >
                            <div
                                className="
                                    flex
                                    items-center
                                    gap-2
                                "
                            >
                                <Code2
                                    size={19}
                                    className="
                                        shrink-0

                                        text-sky-600
                                        dark:text-cyan-300
                                    "
                                />

                                <div className="min-w-0">
                                    <p className={muted}>
                                        {next.is_bonus
                                            ? "Keyingi bonus"
                                            : "Keyingi topshiriq"}
                                    </p>

                                    <p
                                        className="
                                            text-sm
                                            font-bold

                                            [overflow-wrap:anywhere]
                                        "
                                    >
                                        {next.title}
                                    </p>
                                </div>
                            </div>


                            {/* Countdown */}

                            {time.label && (
                                <p
                                    className={`
                                        mt-2

                                        flex
                                        items-center
                                        gap-1.5

                                        text-xs
                                        tabular-nums

                                        ${
                                            time.urgent
                                                ? `
                                                    text-orange-700
                                                    dark:text-orange-300
                                                `
                                                : muted
                                        }
                                    `}
                                >
                                    <Timer
                                        size={14}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />

                                    {time.label}
                                </p>
                            )}
                        </div>


                        {/* Assignment action */}

                        <Link
                            className={button}
                            aria-label={
                                action +
                                " — " +
                                next.title
                            }
                            to={
                                "/assignments/" +
                                encodeURIComponent(
                                    next.slug
                                ) +
                                "?daily_item_id=" +
                                encodeURIComponent(
                                    next.item_id
                                )
                            }
                        >
                            {action}

                            <ArrowRight size={16} />
                        </Link>
                    </div>
                )
            )}
        </>
    );
}


// =========================================================
// STUDENT DAILY TASKS
// =========================================================

function Student({
    owner,
    winter,
}) {
    const store = useStore();

    const {
        data,
        status,
    } = useSelector(selectDailyHome);

    const now = useDailyHomeClock(
        owner,
        data
    );

    const [selected, select] = useState(null);


    // =====================================================
    // FETCH STUDENT PLANS
    // =====================================================

    useEffect(() => {
        const current = selectDailyHome(
            store.getState()
        );

        if (current.status !== "loading") {
            store.dispatch(
                fetchDailyHome()
            );
        }
    }, [
        owner,
        store,
    ]);


    // =====================================================
    // LOADING STATE
    // =====================================================

    if (
        data == null &&
        ["idle", "loading"].includes(status)
    ) {
        return <HomeDailyTasksSkeleton />;
    }


    // =====================================================
    // ERROR STATE
    // =====================================================

    if (
        status === "failed" ||
        !Array.isArray(data)
    ) {
        return (
            <Retry
                retry={() =>
                    store.dispatch(
                        fetchDailyHome()
                    )
                }
            />
        );
    }


    // =====================================================
    // EMPTY STATE
    // =====================================================

    if (!data.length) {
        return (
            <>
                <div
                    className="
                        mt-4

                        flex
                        items-center
                        gap-3
                    "
                >
                    <CheckCheck
                        size={40}
                        className="
                            shrink-0

                            rounded-full

                            bg-teal-500/10

                            p-2

                            text-teal-600
                            dark:text-teal-300
                        "
                    />

                    <div>
                        <p
                            className="
                                text-sm
                                font-bold
                            "
                        >
                            Bugun topshiriq yo‘q
                        </p>

                        <p
                            className={`
                                ${muted}
                                mt-1
                            `}
                        >
                            Mentor reja e’lon qilsa,
                            shu yerda ko‘rinadi.
                        </p>
                    </div>
                </div>

                <Link
                    className={button}
                    to="/assignments"
                >
                    Mustaqil mashq tanlash

                    <ArrowRight size={16} />
                </Link>
            </>
        );
    }


    // =====================================================
    // SELECTED PLAN
    // =====================================================

    const index = Math.max(
        0,
        data.findIndex(
            plan => plan.plan_id === selected
        )
    );


    // =====================================================
    // PLAN NAVIGATION
    // =====================================================

    const step = delta => {
        const nextIndex =
            (
                index +
                delta +
                data.length
            ) % data.length;

        select(
            data[nextIndex].plan_id
        );
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <>
            {/* Multiple plans */}

            {data.length > 1 && (
                <div
                    className="
                        mt-2

                        flex
                        items-center
                        justify-between

                        rounded-xl

                        bg-slate-400/10
                    "
                >
                    <button
                        type="button"
                        aria-label="Oldingi reja"
                        onClick={() => step(-1)}
                        className={`
                            grid

                            h-11
                            w-11

                            place-items-center

                            ${focus}
                        `}
                    >
                        <ChevronLeft size={18} />
                    </button>


                    <span
                        className="
                            text-xs
                            font-bold
                        "
                    >
                        Reja {index + 1} / {data.length}
                    </span>


                    <button
                        type="button"
                        aria-label="Keyingi reja"
                        onClick={() => step(1)}
                        className={`
                            grid

                            h-11
                            w-11

                            place-items-center

                            ${focus}
                        `}
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>
            )}


            {/* Selected plan */}

            <Plan
                plan={data[index]}
                winter={winter}
                now={now}
            />
        </>
    );
}


// =========================================================
// HOME DAILY TASKS CARD
// =========================================================

export default function HomeDailyTasksCard() {
    const { settings } = useNewYear();

    const winter =
        settings?.winterBackgroundEnabled ?? true;


    // =====================================================
    // AUTHENTICATION
    // =====================================================

    const user = useSelector(
        state => state.auth.user
    );


    const owner = useSelector(
        ({ auth, studentDailyTasks }) =>
            auth.isLoggedIn === true &&
            auth.isLoading === false &&
            String(
                auth.user?.id ??
                auth.user?.pk
            ) === studentDailyTasks.ownerId
                ? studentDailyTasks.ownerId
                : null
    );


    // =====================================================
    // GUEST
    // =====================================================

    if (!owner) {
        return null;
    }


    // =====================================================
    // ROLE DETECTION
    // =====================================================

    const mentor =
        user.is_superuser === true &&
        user.is_active !== false;


    const Icon = mentor
        ? CalendarPlus
        : winter
            ? Snowflake
            : CalendarDays;


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section
            aria-label={
                mentor
                    ? "Mentor rejalari"
                    : "Bugungi topshiriqlar"
            }
            className="
                relative

                mt-4

                min-w-0
                overflow-hidden

                rounded-3xl

                border
                border-sky-500/20

                bg-white

                p-4

                text-slate-900
                shadow-sm

                dark:bg-[#101b2d]
                dark:text-slate-100
            "
        >
            {/* ========================================= */}
            {/* TOP GRADIENT LINE                         */}
            {/* ========================================= */}

            <div
                aria-hidden="true"
                className="
                    absolute

                    inset-x-0
                    top-0

                    h-0.5

                    bg-gradient-to-r

                    from-cyan-400
                    via-blue-500
                    to-violet-400
                "
            />


            {/* Background glow */}

            <div
                className="
                    pointer-events-none

                    absolute

                    -right-10
                    -top-16

                    h-32
                    w-44

                    rounded-full

                    bg-sky-400/10

                    blur-2xl
                "
            />


            {/* ========================================= */}
            {/* CARD HEADER                               */}
            {/* ========================================= */}

            <div
                className="
                    relative

                    flex
                    items-center
                    gap-2

                    border-b
                    border-slate-400/20

                    pb-3
                "
            >
                <Icon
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


                <h2
                    className="
                        min-w-0
                        flex-1

                        text-sm
                        font-bold

                        [overflow-wrap:anywhere]
                    "
                >
                    {mentor
                        ? "Mentor rejalari"
                        : "Bugungi topshiriqlar"}
                </h2>


                {/* All plans link */}

                {!mentor && (
                    <Link
                        to="/daily-tasks"
                        aria-label="Barcha rejalar"
                        title="Barcha rejalar"
                        className={`
                            grid

                            h-11
                            w-11

                            shrink-0
                            place-items-center

                            rounded-xl

                            bg-slate-400/10

                            hover:bg-sky-400/20

                            ${focus}
                        `}
                    >
                        <ArrowUpRight size={18} />
                    </Link>
                )}
            </div>


            {/* ========================================= */}
            {/* ROLE BASED CONTENT                        */}
            {/* ========================================= */}

            {mentor ? (
                <Mentor
                    key={owner}
                />
            ) : (
                <Student
                    key={owner}
                    owner={owner}
                    winter={winter}
                />
            )}
        </section>
    );
}