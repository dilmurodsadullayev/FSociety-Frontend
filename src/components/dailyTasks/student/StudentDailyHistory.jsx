import React, {
    useEffect,
    useState,
} from "react";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import { Link } from "react-router-dom";

import {
    BarChart3,
    ChevronDown,
    GraduationCap,
    History,
    Loader2,
} from "lucide-react";

import {
    clearDailyPlan,
    fetchDailyHistory,
    fetchDailyPlan,
    selectDailyHistory,
    selectDailyPlan,
} from "../../../features/dailyTasks/studentDailyTasksSlice";

import StudentDailyProgress from "./StudentDailyProgress";

import StudentDailyTaskCard from "./StudentDailyTaskCard";

import {
    StudentDailyEmpty,
    StudentDailyError,
} from "./StudentDailyStates";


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
// SHARED BUTTON STYLES
// =========================================================

const button = `
    inline-flex
    min-h-11

    items-center
    justify-center
    gap-2

    rounded-xl

    border
    border-indigo-300/40

    bg-indigo-50

    px-3

    text-sm
    font-semibold

    text-indigo-800

    hover:border-indigo-400

    focus-visible:ring-2

    disabled:opacity-50

    dark:bg-indigo-400/10
    dark:text-indigo-200
`;


// =========================================================
// SHARED PANEL STYLES
// =========================================================

const panel = `
    rounded-2xl

    border
    border-slate-200

    bg-white

    p-4

    shadow-sm

    text-slate-900

    dark:border-white/10
    dark:bg-[#101b2d]
    dark:text-slate-100
`;


// =========================================================
// HISTORY SKELETON
// =========================================================

function HistorySkeleton() {
    const block = `
        rounded-lg

        bg-slate-200

        dark:bg-white/10
    `;

    return (
        <div role="status">
            <span className="sr-only">
                Rejalar tarixi yuklanmoqda…
            </span>

            <div
                aria-hidden="true"
                className="
                    space-y-3

                    motion-safe:animate-pulse
                "
            >
                {/* ===================================== */}
                {/* HISTORY HEADER SKELETON               */}
                {/* ===================================== */}

                <div className={panel}>
                    <div
                        className={`
                            ${block}

                            h-6
                            w-36
                        `}
                    />
                </div>


                {/* ===================================== */}
                {/* HISTORY CARDS SKELETON                */}
                {/* ===================================== */}

                {[1, 2, 3].map(id => (
                    <div
                        key={id}
                        className={`
                            ${panel}

                            grid
                            grid-cols-[auto_minmax(0,1fr)]

                            items-center
                            gap-3

                            sm:grid-cols-[auto_minmax(0,1fr)_auto]
                        `}
                    >
                        {/* Calendar skeleton */}

                        <div
                            className={`
                                ${block}

                                h-[70px]
                                w-16
                            `}
                        />


                        {/* Title and mentor skeleton */}

                        <div className="space-y-2">
                            <div
                                className={`
                                    ${block}

                                    h-5

                                    w-3/4
                                    max-w-xs
                                `}
                            />

                            <div
                                className={`
                                    ${block}

                                    h-4

                                    w-1/2
                                    max-w-40
                                `}
                            />
                        </div>


                        {/* Results button skeleton */}

                        <div
                            className={`
                                ${block}

                                col-span-2

                                h-11

                                sm:col-span-1
                                sm:w-56
                            `}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}


// =========================================================
// PLAN DETAIL
// =========================================================

function PlanDetail({ id }) {
    const dispatch = useDispatch();

    const {
        status,
        data,
        planId,
    } = useSelector(selectDailyPlan);

    const [retry, setRetry] = useState(0);


    // =====================================================
    // FETCH SELECTED PLAN
    // =====================================================

    useEffect(() => {
        const job = dispatch(
            fetchDailyPlan(id)
        );

        return () => {
            job.abort();

            dispatch(
                clearDailyPlan()
            );
        };
    }, [
        dispatch,
        id,
        retry,
    ]);


    // =====================================================
    // PLAN DETAIL LOADING
    // =====================================================

    if (
        planId !== String(id) ||
        status === "loading" ||
        status === "idle"
    ) {
        return (
            <p
                role="status"
                className="
                    flex
                    items-center
                    justify-center
                    gap-2

                    py-6

                    text-sm
                "
            >
                <Loader2
                    size={18}
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                />

                Reja yuklanmoqda…
            </p>
        );
    }


    // =====================================================
    // PLAN DETAIL ERROR
    // =====================================================

    if (
        status === "failed" ||
        String(data?.plan_id) !== String(id) ||
        !Array.isArray(data?.items)
    ) {
        return (
            <StudentDailyError
                title="Rejani ochib bo‘lmadi."
                onRetry={() =>
                    setRetry(value => value + 1)
                }
            />
        );
    }


    // =====================================================
    // PLAN RESULTS
    // =====================================================

    return (
        <div
            className="
                grid
                min-w-0

                items-start
                gap-4

                lg:grid-cols-[18rem_minmax(0,1fr)]
            "
        >
            {/* ========================================= */}
            {/* LEFT SIDE — PROGRESS                      */}
            {/* ========================================= */}

            <StudentDailyProgress
                plan={data}
            />


            {/* ========================================= */}
            {/* RIGHT SIDE — TASKS                        */}
            {/* ========================================= */}

            <div className="min-w-0 space-y-4">
                {!data.items.length && (
                    <p>
                        Bu rejada topshiriq yo‘q.
                    </p>
                )}


                {[false, true].map(bonus => {
                    const items = data.items.filter(
                        item =>
                            Boolean(item.is_bonus) === bonus
                    );

                    if (!items.length) {
                        return null;
                    }

                    return (
                        <section key={String(bonus)}>
                            {/* Group title */}

                            <h4
                                className="
                                    mb-2

                                    text-sm
                                    font-bold
                                "
                            >
                                {bonus
                                    ? "Bonus topshiriqlar"
                                    : "Asosiy topshiriqlar"}

                                {" · "}

                                {items.length} ta
                            </h4>


                            {/* Task cards */}

                            <ol className="space-y-2">
                                {items.map(item => (
                                    <StudentDailyTaskCard
                                        key={item.item_id}
                                        item={item}
                                        next={
                                            item.item_id ===
                                            data.next_item?.item_id
                                        }
                                    />
                                ))}
                            </ol>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}


// =========================================================
// STUDENT DAILY HISTORY
// =========================================================

export default function StudentDailyHistory({
    switching = false,
}) {
    const dispatch = useDispatch();

    const {
        status,
        data,
        page: loadedPage,
    } = useSelector(selectDailyHistory);


    // =====================================================
    // LOCAL STATE
    // =====================================================

    const [page, setPage] = useState(1);

    const [open, setOpen] = useState(null);

    const [retry, setRetry] = useState(0);


    // =====================================================
    // FETCH HISTORY
    // =====================================================

    useEffect(() => {
        const job = dispatch(
            fetchDailyHistory({
                page,
                page_size: 6,
            })
        );

        return () => {
            job.abort();
        };
    }, [
        dispatch,
        page,
        retry,
    ]);


    // =====================================================
    // PAGINATION
    // =====================================================

    function go(number) {
        setOpen(null);

        setPage(number);
    }


    // =====================================================
    // HISTORY SKELETON LOADING
    // =====================================================

    if (
        switching ||
        page !== loadedPage ||
        status === "idle" ||
        status === "loading"
    ) {
        return <HistorySkeleton />;
    }


    // =====================================================
    // HISTORY ERROR
    // =====================================================

    if (
        status === "failed" ||
        !Array.isArray(data?.results)
    ) {
        return (
            <StudentDailyError
                title="Rejalar tarixini yuklab bo‘lmadi."
                onRetry={() =>
                    setRetry(value => value + 1)
                }
            >
                {page > 1 && (
                    <button
                        type="button"
                        className={button}
                        onClick={() => go(1)}
                    >
                        Birinchi sahifa
                    </button>
                )}
            </StudentDailyError>
        );
    }


    // =====================================================
    // HISTORY CONTENT
    // =====================================================

    return (
        <section
            className="space-y-3"
            aria-label="Rejalar tarixi"
        >
            {/* ========================================= */}
            {/* HISTORY HEADER                            */}
            {/* ========================================= */}

            <h2
                className={`
                    ${panel}

                    flex
                    items-center
                    gap-2

                    font-bold
                `}
            >
                <History
                    size={19}
                    aria-hidden="true"
                    className="
                        text-indigo-600
                        dark:text-indigo-300
                    "
                />

                Jami rejalar

                <span
                    className="
                        rounded-lg

                        bg-cyan-500/10

                        px-2

                        text-sm
                        text-cyan-800

                        dark:text-cyan-300
                    "
                >
                    {data.count}
                </span>
            </h2>


            {/* ========================================= */}
            {/* EMPTY HISTORY                             */}
            {/* ========================================= */}

            {!data.results.length && (
                <StudentDailyEmpty history />
            )}


            {/* ========================================= */}
            {/* HISTORY CARDS                             */}
            {/* ========================================= */}

            {data.results.map(
                ({
                    plan_id: id,
                    title,
                    date,
                    mentor,
                }) => {
                    const expanded = open === id;

                    const day = new Date(
                        date || NaN
                    );

                    const valid = Number.isFinite(
                        day.getTime()
                    );

                    const detailId =
                        "daily-detail-" + id;


                    return (
                        <div
                            key={id}
                            className={`
                                ${panel}

                                ${
                                    expanded
                                        ? `
                                            ring-2
                                            ring-indigo-400/60
                                        `
                                        : "hover:shadow-md"
                                }
                            `}
                        >
                            {/* ========================= */}
                            {/* CARD HEADER               */}
                            {/* ========================= */}

                            <div
                                className="
                                    grid
                                    grid-cols-[auto_minmax(0,1fr)]

                                    items-center
                                    gap-3

                                    sm:grid-cols-[auto_minmax(0,1fr)_auto]
                                "
                            >
                                {/* Calendar date */}

                                <time
                                    dateTime={
                                        valid
                                            ? date
                                            : undefined
                                    }
                                    className="
                                        grid
                                        w-16
                                        place-items-center

                                        rounded-xl

                                        border
                                        border-indigo-400/30

                                        bg-indigo-500/10

                                        py-1

                                        text-indigo-800

                                        dark:text-indigo-200
                                    "
                                >
                                    <span
                                        className="
                                            text-xl
                                            font-bold
                                        "
                                    >
                                        {valid
                                            ? day.getUTCDate()
                                            : "—"}
                                    </span>

                                    <span
                                        className="
                                            text-xs
                                            font-medium
                                        "
                                    >
                                        {valid
                                            ? months[
                                                day.getUTCMonth()
                                            ]
                                            : ""}
                                    </span>

                                    <span className="text-xs">
                                        {valid
                                            ? day.getUTCFullYear()
                                            : ""}
                                    </span>
                                </time>


                                {/* ===================== */}
                                {/* PLAN INFORMATION      */}
                                {/* ===================== */}

                                <div
                                    className="
                                        min-w-0
                                        space-y-1
                                    "
                                >
                                    <h3
                                        id={
                                            detailId + "-title"
                                        }
                                        className="
                                            font-bold

                                            [overflow-wrap:anywhere]

                                            sm:text-lg
                                        "
                                    >
                                        {title}
                                    </h3>


                                    {/* Mentor */}

                                    <div
                                        className="
                                            flex
                                            flex-wrap
                                            items-center

                                            gap-x-1.5

                                            text-sm
                                            text-slate-600

                                            dark:text-slate-300
                                        "
                                    >
                                        <GraduationCap
                                            size={16}
                                            aria-hidden="true"
                                        />

                                        Mentor

                                        {mentor ? (
                                            <Link
                                                to={
                                                    "/" +
                                                    encodeURIComponent(
                                                        mentor
                                                    ) +
                                                    "/profile"
                                                }
                                                className="
                                                    min-w-0

                                                    font-semibold

                                                    text-cyan-800

                                                    hover:underline

                                                    dark:text-cyan-300

                                                    [overflow-wrap:anywhere]
                                                "
                                            >
                                                @{mentor}
                                            </Link>
                                        ) : (
                                            "Ko‘rsatilmagan"
                                        )}
                                    </div>
                                </div>


                                {/* ===================== */}
                                {/* RESULTS BUTTON        */}
                                {/* ===================== */}

                                <button
                                    type="button"
                                    aria-expanded={expanded}
                                    aria-controls={detailId}
                                    onClick={() =>
                                        setOpen(
                                            expanded
                                                ? null
                                                : id
                                        )
                                    }
                                    className={`
                                        col-span-2

                                        inline-flex
                                        min-h-11

                                        items-center
                                        justify-center
                                        gap-2

                                        rounded-xl

                                        px-3

                                        text-sm
                                        font-semibold

                                        focus-visible:ring-2
                                        focus-visible:ring-cyan-500

                                        sm:col-span-1
                                        sm:w-56

                                        ${
                                            expanded
                                                ? `
                                                    bg-indigo-500/10

                                                    text-indigo-800

                                                    hover:bg-indigo-500/20

                                                    dark:text-indigo-200
                                                `
                                                : `
                                                    bg-gradient-to-r

                                                    from-indigo-700
                                                    to-violet-700

                                                    text-white

                                                    hover:brightness-110
                                                `
                                        }
                                    `}
                                >
                                    <BarChart3
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    {expanded
                                        ? "Natijalarni yopish"
                                        : "Natijalarni ko‘rish"}

                                    <span className="sr-only">
                                        {" — "}
                                        {title} rejasi
                                    </span>

                                    <ChevronDown
                                        size={16}
                                        aria-hidden="true"
                                        className={`
                                            motion-safe:transition-transform

                                            ${
                                                expanded
                                                    ? "rotate-180"
                                                    : ""
                                            }
                                        `}
                                    />
                                </button>
                            </div>


                            {/* ========================= */}
                            {/* EXPANDED RESULTS          */}
                            {/* ========================= */}

                            <div
                                id={detailId}
                                role="region"
                                aria-labelledby={
                                    detailId + "-title"
                                }
                                hidden={!expanded}
                                className="
                                    mt-4

                                    border-t
                                    border-slate-300/50

                                    pt-4

                                    dark:border-white/10
                                "
                            >
                                {expanded && (
                                    <PlanDetail id={id} />
                                )}
                            </div>
                        </div>
                    );
                }
            )}


            {/* ========================================= */}
            {/* PAGINATION                                */}
            {/* ========================================= */}

            {(page > 1 || data.next) && (
                <nav
                    aria-label="Tarix sahifalari"
                    className={`
                        ${panel}

                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-2

                        text-sm
                    `}
                >
                    <button
                        type="button"
                        className={button}
                        disabled={page === 1}
                        onClick={() => go(page - 1)}
                    >
                        Oldingi
                    </button>

                    <span>
                        {page}-sahifa
                    </span>

                    <button
                        type="button"
                        className={button}
                        disabled={!data.next}
                        onClick={() => go(page + 1)}
                    >
                        Keyingi
                    </button>
                </nav>
            )}
        </section>
    );
}