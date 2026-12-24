import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    ArrowLeft,
    CalendarDays,
    CalendarPlus,
    ChevronDown,
    RefreshCw,
    Users,
} from "lucide-react";

import DailyPlanActions from "../../../components/dailyTasks/mentor/DailyPlanActions";

import DailyPlanItems from "../../../components/dailyTasks/mentor/DailyPlanItems";

import DailyAssignmentPicker from "../../../components/dailyTasks/mentor/DailyAssignmentPicker";

import DailyPlanCreator from "../../../components/dailyTasks/mentor/DailyPlanCreator";

import {
    fetchMentorPlans,
    fetchMentorPlan,
    clearMentorPlan,
    selectMentorPlans,
    selectMentorPlan,
} from "../../../features/dailyTasks/mentorDailyTasksSlice";


// =========================================================
// PLAN STATUS
// =========================================================

const labels = {
    draft: [
        "Qoralama",
        "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    ],

    scheduled: [
        "Rejalashtirilgan",
        "bg-indigo-50 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-200",
    ],

    active: [
        "Faol",
        "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300",
    ],

    completed: [
        "Yakunlangan",
        "bg-cyan-50 text-cyan-800 dark:bg-cyan-400/10 dark:text-cyan-300",
    ],

    cancelled: [
        "Bekor qilingan",
        "bg-rose-50 text-rose-800 dark:bg-rose-400/10 dark:text-rose-300",
    ],
};


// =========================================================
// MONTHS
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
// SHARED STYLES
// =========================================================

const panel = `
    rounded-2xl
    border
    border-slate-200
    bg-white
    shadow-sm

    dark:border-white/10
    dark:bg-[#101b2d]
`;

const button = `
    inline-flex
    min-h-11
    items-center
    justify-center
    gap-2

    rounded-xl
    border
    border-slate-300

    bg-white

    px-3
    text-sm
    font-semibold

    hover:border-indigo-500

    focus-visible:ring-2
    focus-visible:ring-indigo-500

    disabled:opacity-50

    dark:border-white/15
    dark:bg-slate-800
`;

const row = `
    grid
    w-full
    grid-cols-[auto_minmax(0,1fr)_auto]
    items-center

    gap-x-2
    gap-y-1.5

    p-3
    text-left

    sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]
    sm:gap-x-5
    sm:px-5
    sm:py-4
`;

const bone = `
    block
    rounded-lg
    bg-slate-200

    dark:bg-slate-700
`;

const arrow = `
    col-start-3
    row-start-1
    row-span-2

    grid
    h-8
    w-8
    place-items-center

    rounded-xl

    sm:col-start-4
    sm:row-span-1
`;


// =========================================================
// PLAN DATE
// =========================================================

function PlanDate({ date }) {
    const [year, month, day] = date.split("-");

    const name = months[Number(month) - 1];

    const label = `${Number(day)}-${name} ${year}`;

    return (
        <time
            dateTime={date}
            title={label}
            className="
                col-start-1
                row-span-2

                w-14
                overflow-hidden

                rounded-xl
                border
                border-indigo-200

                bg-indigo-50

                text-center
                text-indigo-900

                dark:border-indigo-400/25
                dark:bg-indigo-400/10
                dark:text-indigo-100

                sm:row-span-1
                sm:w-[68px]
            "
        >
            <span className="sr-only">
                {label}
            </span>

            <span
                aria-hidden="true"
                className="
                    block
                    bg-indigo-600
                    py-0.5

                    text-[11px]
                    font-bold
                    uppercase
                    tracking-wider
                    text-white
                "
            >
                {name.slice(0, 3)}
            </span>

            <span
                aria-hidden="true"
                className="
                    block
                    pt-1

                    text-xl
                    font-bold
                    leading-5
                "
            >
                {day}
            </span>

            <span
                aria-hidden="true"
                className="
                    block
                    pb-1

                    text-[11px]
                    font-medium
                "
            >
                {year}
            </span>
        </time>
    );
}


// =========================================================
// SKELETON LOADING
// =========================================================

function Skeleton({ detail = false }) {
    return (
        <div
            role="status"
            className="
                space-y-3
                motion-safe:animate-pulse
            "
        >
            <span className="sr-only">
                {detail
                    ? "Reja yuklanmoqda…"
                    : "Rejalar yuklanmoqda…"
                }
            </span>

            {detail ? (
                <div className="space-y-3">
                    <span
                        className={`${bone} h-4 w-2/5`}
                    />

                    <span
                        className={`${bone} h-12`}
                    />

                    <span
                        className={`${bone} h-12`}
                    />
                </div>
            ) : (
                [1, 2, 3, 4].map((n) => (
                    <div
                        key={n}
                        aria-hidden="true"
                        className={`${panel} ${row}`}
                    >
                        {/* DATE */}

                        <span
                            className={`
                                ${bone}

                                row-span-2
                                h-16
                                w-14

                                sm:row-span-1
                                sm:w-[68px]
                            `}
                        />

                        {/* TITLE AND AUDIENCE */}

                        <div className="space-y-2">
                            <span
                                className={`
                                    ${bone}

                                    ${
                                        n % 2
                                            ? "h-5 w-2/3 max-w-64"
                                            : "h-5 w-1/2 max-w-48"
                                    }
                                `}
                            />

                            <span
                                className={`
                                    ${bone}
                                    h-4
                                    w-4/5
                                    max-w-40
                                `}
                            />
                        </div>

                        {/* STATUS */}

                        <span
                            className={`
                                ${bone}

                                col-start-2
                                h-6
                                w-24
                                max-w-full

                                sm:col-start-3
                            `}
                        />

                        {/* EXPAND ICON */}

                        <span
                            className={`${bone} ${arrow}`}
                        />
                    </div>
                ))
            )}
        </div>
    );
}


// =========================================================
// ERROR STATE
// =========================================================

function Failure({ error, retry }) {
    return (
        <div
            role="alert"
            className="
                flex
                flex-wrap
                items-center
                justify-between
                gap-3
            "
        >
            <p
                className="
                    text-rose-700
                    dark:text-rose-300
                "
            >
                {error?.message ||
                    "Ma’lumotni yuklab bo‘lmadi."}
            </p>

            <button
                type="button"
                className={button}
                onClick={retry}
            >
                Qayta urinish
            </button>
        </div>
    );
}


// =========================================================
// PLAN DETAILS
// =========================================================

function Details({ detail, retry }) {
    if (detail.status === "failed") {
        return (
            <Failure
                error={detail.error}
                retry={retry}
            />
        );
    }

    const plan = detail.data;

    if (!plan) {
        return <Skeleton detail />;
    }

    return (
        <DailyPlanActions
            key={plan.plan_id}
            plan={plan}
        >
            {/* DESCRIPTION */}

            {plan.description && (
                <p className="whitespace-pre-wrap">
                    {plan.description}
                </p>
            )}

            {/* PLAN INFORMATION */}

            <p className="font-semibold">
                {plan.items.length
                    ? `${plan.items.length} ta topshiriq`
                    : "Hali topshiriq qo‘shilmagan"
                }

                {plan.audience === "selected" &&
                    ` · ${plan.selected_students.length} nafar o‘quvchi`
                }
            </p>

            {/* PLAN ITEMS */}

            <DailyPlanItems plan={plan} />

            {/* ASSIGNMENT PICKER */}

            {plan.status === "draft" && (
                <DailyAssignmentPicker plan={plan} />
            )}
        </DailyPlanActions>
    );
}


// =========================================================
// MENTOR DAILY TASKS PAGE
// =========================================================

export default function MentorDailyTasksPage() {
    const dispatch = useDispatch();

    // =====================================================
    // REDUX
    // =====================================================

    const list = useSelector(selectMentorPlans);

    const detail = useSelector(selectMentorPlan);

    const owner = useSelector(
        (state) => state.mentorDailyTasks.ownerId
    );

    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [page, setPage] = useState(1);

    // =====================================================
    // FETCH PLANS
    // =====================================================

    useEffect(() => {
        if (!owner) return;

        const job = dispatch(
            fetchMentorPlans({ page })
        );

        return () => {
            job.abort();

            dispatch(clearMentorPlan());
        };
    }, [dispatch, owner, page]);

    // =====================================================
    // DERIVED DATA
    // =====================================================

    const data =
        list.params?.page === page
            ? list.data
            : null;

    const loading =
        list.status === "loading" ||
        list.status === "idle";

    // =====================================================
    // REFRESH
    // =====================================================

    const refresh = () => {
        dispatch(
            fetchMentorPlans({ page })
        );
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            className="
                mx-auto
                w-full
                min-w-0
                max-w-6xl

                space-y-3

                px-3
                py-4

                text-slate-900

                [overflow-wrap:anywhere]

                dark:text-slate-100

                sm:px-6
                sm:py-6
            "
        >
            {/* ========================================= */}
            {/* PAGE HEADER                               */}
            {/* ========================================= */}

            <header
                className={`
                    ${panel}

                    flex
                    flex-col
                    gap-3

                    bg-gradient-to-r
                    from-indigo-50
                    via-white
                    to-cyan-50

                    p-4

                    dark:from-[#141c38]
                    dark:via-[#101b2d]
                    dark:to-[#102632]

                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                    sm:px-5
                `}
            >
                {/* HEADER INFORMATION */}

                <div
                    className="
                        flex
                        min-w-0
                        items-center
                        gap-3
                    "
                >
                    <CalendarDays
                        size={48}
                        aria-hidden="true"
                        className="
                            shrink-0
                            rounded-xl

                            bg-indigo-500/10
                            p-2.5

                            text-indigo-700
                            dark:text-indigo-300
                        "
                    />

                    <div className="min-w-0">
                        <Link
                            to="/assignments/mentor"
                            className="
                                inline-flex
                                items-center
                                gap-1

                                text-sm
                                font-medium
                                text-cyan-800

                                hover:underline

                                dark:text-cyan-300
                            "
                        >
                            <ArrowLeft size={15} />

                            Mentor paneli
                        </Link>

                        <h1
                            className="
                                flex
                                flex-wrap
                                items-center
                                gap-2

                                text-xl
                                font-bold

                                sm:text-2xl
                            "
                        >
                            Kunlik rejalar

                            {data && (
                                <span
                                    className="
                                        rounded-lg
                                        bg-cyan-500/10

                                        px-2
                                        py-1

                                        text-xs
                                        text-cyan-900

                                        dark:text-cyan-200
                                    "
                                >
                                    {data.count} ta
                                </span>
                            )}
                        </h1>
                    </div>
                </div>

                {/* HEADER ACTIONS */}

                <div
                    className="
                        flex
                        min-w-0
                        flex-wrap
                        items-start
                        gap-2

                        [&>div]:min-w-0
                        [&>div]:flex-1

                        sm:[&>div]:flex-none

                        [&_p]:text-amber-900
                        dark:[&_p]:text-amber-300
                    "
                >
                    {/* REFRESH */}

                    <button
                        type="button"
                        className={`
                            ${button}

                            shadow-sm

                            hover:text-indigo-700
                            dark:hover:text-cyan-200
                        `}
                        disabled={loading || !owner}
                        onClick={refresh}
                        title="Yangilash"
                        aria-label="Yangilash"
                    >
                        <RefreshCw
                            size={17}
                            className={
                                loading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        <span className="hidden lg:inline">
                            Yangilash
                        </span>
                    </button>

                    {/* CREATE PLAN */}

                    {owner && (
                        <DailyPlanCreator key={owner} />
                    )}
                </div>
            </header>

            {/* ========================================= */}
            {/* LOADING                                   */}
            {/* ========================================= */}

            {loading && !data && <Skeleton />}

            {/* ========================================= */}
            {/* ERROR                                     */}
            {/* ========================================= */}

            {list.status === "failed" && (
                <div className={`${panel} p-4`}>
                    <Failure
                        error={list.error}
                        retry={refresh}
                    />
                </div>
            )}

            {/* ========================================= */}
            {/* EMPTY STATE                               */}
            {/* ========================================= */}

            {data?.count === 0 && (
                <div
                    className={`
                        ${panel}
                        p-6
                        text-center
                    `}
                >
                    <CalendarPlus
                        className="
                            mx-auto
                            mb-2

                            text-indigo-600
                            dark:text-indigo-300
                        "
                    />

                    <h2 className="font-bold">
                        Hali kunlik reja yo‘q
                    </h2>

                    <p className="mt-1 text-sm">
                        Birinchi qoralamani yaratish uchun
                        «Yangi reja»ni bosing.
                    </p>
                </div>
            )}

            {/* ========================================= */}
            {/* PLAN CARDS                                */}
            {/* ========================================= */}

            {data?.results.map((plan) => {
                const id = plan.plan_id;

                const open =
                    detail.planId === String(id);

                const [label, color] =
                    labels[plan.status] || [
                        plan.status,
                        "",
                    ];

                const read = () => {
                    dispatch(fetchMentorPlan(id));
                };

                return (
                    <article
                        key={id}
                        className={`
                            ${panel}

                            ${
                                open
                                    ? "ring-2 ring-indigo-400"
                                    : "hover:border-indigo-400 dark:hover:border-indigo-400/60"
                            }
                        `}
                    >
                        {/* PLAN SUMMARY */}

                        <button
                            type="button"
                            className={`
                                ${row}

                                group
                                rounded-2xl

                                hover:bg-indigo-500/5

                                focus-visible:ring-2
                                focus-visible:ring-indigo-500
                            `}
                            aria-expanded={open}
                            aria-controls={`plan-${id}`}
                            onClick={() => {
                                if (open) {
                                    dispatch(
                                        clearMentorPlan()
                                    );

                                    return;
                                }

                                read();
                            }}
                        >
                            {/* DATE */}

                            <PlanDate date={plan.date} />

                            {/* TITLE AND AUDIENCE */}

                            <span
                                className="
                                    col-start-2
                                    row-start-1
                                    min-w-0
                                "
                            >
                                <strong
                                    className="
                                        block
                                        text-base

                                        sm:text-lg
                                    "
                                >
                                    {plan.title}
                                </strong>

                                <span
                                    className="
                                        mt-1
                                        flex
                                        items-center
                                        gap-1.5

                                        text-sm
                                        text-slate-600

                                        dark:text-slate-300
                                    "
                                >
                                    <Users
                                        size={15}
                                        className="shrink-0"
                                    />

                                    {plan.audience === "all"
                                        ? "Barcha o‘quvchilar"
                                        : "Tanlangan o‘quvchilar"
                                    }
                                </span>
                            </span>

                            {/* STATUS */}

                            <span
                                className={`
                                    col-start-2
                                    row-start-2

                                    inline-flex
                                    min-w-0
                                    max-w-full
                                    items-center
                                    gap-1.5

                                    justify-self-start

                                    rounded-full
                                    px-2
                                    py-1

                                    text-xs
                                    font-semibold

                                    sm:col-start-3
                                    sm:row-start-1

                                    ${color}
                                `}
                            >
                                <span
                                    className="
                                        h-1.5
                                        w-1.5
                                        shrink-0

                                        rounded-full
                                        bg-current
                                    "
                                />

                                {label}
                            </span>

                            {/* EXPAND BUTTON */}

                            <span
                                className={`
                                    ${arrow}

                                    bg-indigo-500/10
                                    text-indigo-700

                                    group-hover:bg-indigo-500/20

                                    dark:text-indigo-200
                                `}
                            >
                                <ChevronDown
                                    size={18}
                                    className={`
                                        motion-safe:transition-transform

                                        ${
                                            open
                                                ? "rotate-180"
                                                : ""
                                        }
                                    `}
                                />
                            </span>
                        </button>

                        {/* PLAN DETAILS */}

                        <div
                            id={`plan-${id}`}
                            hidden={!open}
                            className="
                                rounded-b-2xl

                                border-t
                                border-slate-200

                                bg-slate-50

                                p-3
                                text-sm

                                dark:border-white/10
                                dark:bg-[#0c1526]

                                sm:p-5
                            "
                        >
                            {open && (
                                <Details
                                    detail={detail}
                                    retry={read}
                                />
                            )}
                        </div>
                    </article>
                );
            })}

            {/* ========================================= */}
            {/* PAGINATION                                */}
            {/* ========================================= */}

            {(page > 1 || data?.next) && (
                <nav
                    aria-label="Rejalar sahifalari"
                    className={`
                        ${panel}

                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-1

                        p-3
                    `}
                >
                    <button
                        type="button"
                        className={button}
                        disabled={loading || page === 1}
                        onClick={() => setPage(page - 1)}
                    >
                        Oldingi
                    </button>

                    <span>{page}</span>

                    <button
                        type="button"
                        className={button}
                        disabled={loading || !data?.next}
                        onClick={() => setPage(page + 1)}
                    >
                        Keyingi
                    </button>
                </nav>
            )}
        </main>
    );
}