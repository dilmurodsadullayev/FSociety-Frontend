import DailyAssignmentPicker from "../../../components/dailyTasks/mentor/DailyAssignmentPicker";
import DailyPlanCreator from "../../../components/dailyTasks/mentor/DailyPlanCreator";
import React, {
    useEffect,
    useState,
} from "react";

import { Link } from "react-router-dom";

import {
    useDispatch,
    useSelector,
} from "react-redux";

import {
    ArrowLeft,
    CalendarDays,
    ChevronDown,
    Users,
} from "lucide-react";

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
        "text-slate-600 dark:text-slate-300",
    ],

    scheduled: [
        "Rejalashtirilgan",
        "text-indigo-700 dark:text-indigo-300",
    ],

    active: [
        "Faol",
        "text-emerald-700 dark:text-emerald-300",
    ],

    completed: [
        "Yakunlangan",
        "text-cyan-700 dark:text-cyan-300",
    ],

    cancelled: [
        "Bekor qilingan",
        "text-rose-700 dark:text-rose-300",
    ],
};


// =========================================================
// STYLES
// =========================================================

const button = `
    rounded-xl
    border
    border-slate-300
    px-4
    py-2
    text-sm
    font-semibold
    hover:border-cyan-500
    disabled:opacity-40
    dark:border-white/20
`;

const panel = `
    rounded-2xl
    border
    border-slate-200
    bg-white
    shadow-sm
    dark:border-white/10
    dark:bg-slate-900
`;


// =========================================================
// DATE FORMAT
// =========================================================

const dateFormat = new Intl.DateTimeFormat(
    "uz-UZ",
    {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }
);


// =========================================================
// ERROR STATE
// =========================================================

function Failure({
    error,
    retry,
}) {

    return (
        <div
            role="alert"
            className="space-y-3 p-5"
        >
            <p>
                {error?.message ||
                    "Ma’lumotni yuklab bo‘lmadi."}
            </p>

            <button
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

function Details({
    detail,
    retry,
}) {

    if (detail.status === "failed") {
        return (
            <Failure
                error={detail.error}
                retry={retry}
            />
        );
    }

    if (!detail.data) {
        return (
            <p
                role="status"
                className="p-5"
            >
                Reja yuklanmoqda…
            </p>
        );
    }

    const {
        items,
        description,
    } = detail.data;

    return (
        <div
            className="
                space-y-3
                border-t
                border-slate-200
                p-5
                dark:border-white/10
            "
        >

            {/* DESCRIPTION */}

            {description && (
                <p
                    className="
                        whitespace-pre-wrap
                        break-words
                    "
                >
                    {description}
                </p>
            )}


            {/* EMPTY ITEMS */}

            {!items.length && (
                <p>
                    Rejaga hali topshiriq qo‘shilmagan.
                </p>
            )}


            {/* ASSIGNMENT ITEMS */}

            <ol className="space-y-2">

                {items.map(item => (

                    <li
                        key={item.item_id}
                        className="
                            flex
                            items-center
                            gap-3
                            rounded-xl
                            bg-slate-100
                            p-3
                            dark:bg-white/5
                        "
                    >

                        <span className="font-mono">
                            {item.position}.
                        </span>

                        <span
                            className="
                                min-w-0
                                flex-1
                                break-words
                            "
                        >
                            {item.title}
                        </span>

                        <span
                            className={
                                item.is_bonus
                                    ? "text-amber-700 dark:text-amber-300"
                                    : "text-cyan-700 dark:text-cyan-300"
                            }
                        >
                            {item.is_bonus
                                ? "Bonus"
                                : "Asosiy"}
                        </span>

                    </li>

                ))}

            </ol>

            {detail.data.status === "draft" && (

                <DailyAssignmentPicker
                    key={detail.data.plan_id}
                    plan={detail.data}
                />

            )}

        </div>
    );
}


// =========================================================
// MENTOR DAILY TASKS PAGE
// =========================================================

export default function MentorDailyTasksPage() {

    const dispatch = useDispatch();

    const list = useSelector(
        selectMentorPlans
    );

    const detail = useSelector(
        selectMentorPlan
    );

    const owner = useSelector(
        state => state.mentorDailyTasks.ownerId
    );

    const [page, setPage] = useState(1);


    // =====================================================
    // FETCH DAILY PLANS
    // =====================================================

    useEffect(() => {

        if (!owner) return;

        const job = dispatch(
            fetchMentorPlans({
                page,
            })
        );

        return () => {

            job.abort();

            dispatch(
                clearMentorPlan()
            );
        };

    }, [
        dispatch,
        owner,
        page,
    ]);


    // =====================================================
    // CURRENT PAGE DATA
    // =====================================================

    const data =
        list.params?.page === page
            ? list.data
            : null;

    const loading =
        list.status === "loading" ||
        list.status === "idle";


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <main
            className="
                mx-auto
                max-w-5xl
                space-y-4
                px-4
                py-6
                text-slate-900
                dark:text-slate-100
            "
        >

            {/* ========================================= */}
            {/* PAGE HEADER                              */}
            {/* ========================================= */}

            <header
                className="
                    rounded-3xl
                    bg-gradient-to-br
                    from-slate-950
                    via-slate-900
                    to-indigo-950
                    p-6
                    text-white
                    sm:p-8
                "
            >

                <Link
                    to="/assignments/mentor"
                    className="
                        inline-flex
                        items-center
                        gap-2
                        text-sm
                        text-cyan-300
                    "
                >
                    <ArrowLeft size={16} />

                    Mentor paneli
                </Link>

                <div
                    className="
                        mt-6
                        flex
                        items-center
                        gap-3
                    "
                >
                    <CalendarDays
                        className="
                            shrink-0
                            text-cyan-300
                        "
                        size={30}
                    />

                    <h1
                        className="
                            text-2xl
                            font-bold
                            sm:text-3xl
                        "
                    >
                        Kunlik rejalar
                    </h1>
                </div>

                <p
                    className="
                        mt-2
                        text-sm
                        text-slate-300
                    "
                >
                    Topshiriqlarni ko‘rish uchun rejani oching.
                </p>

            </header>

            {owner && <DailyPlanCreator key={owner} />}


            {/* ========================================= */}
            {/* TOOLBAR                                  */}
            {/* ========================================= */}

            <section
                className={
                    panel +
                    " flex items-center justify-between gap-2 p-4"
                }
            >

                <h2 className="font-semibold">

                    Rejalar{" "}

                    {data && `(${data.count})`}

                </h2>

                <button
                    className={button}
                    disabled={loading}
                    onClick={() =>
                        dispatch(
                            fetchMentorPlans({
                                page,
                            })
                        )
                    }
                >
                    Yangilash
                </button>

            </section>


            {/* ========================================= */}
            {/* LOADING SKELETON                         */}
            {/* ========================================= */}

            {loading && (

                <div
                    role="status"
                    className="space-y-3"
                >

                    <span className="sr-only">
                        Rejalar yuklanmoqda…
                    </span>

                    {[1, 2, 3].map(n => (

                        <div
                            key={n}
                            className={
                                panel +
                                " h-28 motion-safe:animate-pulse"
                            }
                        />

                    ))}

                </div>

            )}


            {/* ========================================= */}
            {/* ERROR STATE                              */}
            {/* ========================================= */}

            {list.status === "failed" && (

                <div className={panel}>

                    <Failure
                        error={list.error}
                        retry={() =>
                            dispatch(
                                fetchMentorPlans({
                                    page,
                                })
                            )
                        }
                    />

                </div>

            )}


            {/* ========================================= */}
            {/* EMPTY STATE                              */}
            {/* ========================================= */}

            {data?.count === 0 && (

                <p
                    className={
                        panel +
                        " p-8 text-center"
                    }
                >
                    Hali kunlik reja yaratilmagan.
                </p>

            )}


            {/* ========================================= */}
            {/* DAILY PLAN CARDS                         */}
            {/* ========================================= */}

            {data?.results.map(plan => {

                const id = plan.plan_id;

                const open =
                    detail.planId === String(id);

                const [label, color] =
                    labels[plan.status] ||
                    [plan.status, ""];

                const read = () =>
                    dispatch(
                        fetchMentorPlan(id)
                    );

                return (

                    <article
                        key={id}
                        className={panel}
                    >

                        <button
                            className="
                                flex
                                w-full
                                items-center
                                gap-3
                                rounded-2xl
                                p-5
                                text-left
                                hover:bg-cyan-500/5
                            "
                            aria-expanded={open}
                            aria-controls={`plan-${id}`}
                            onClick={() =>
                                open
                                    ? dispatch(clearMentorPlan())
                                    : read()
                            }
                        >

                            <span
                                className="
                                    min-w-0
                                    flex-1
                                "
                            >

                                {/* DATE AND STATUS */}

                                <span
                                    className="
                                        flex
                                        flex-wrap
                                        gap-3
                                        text-sm
                                    "
                                >

                                    <time dateTime={plan.date}>
                                        {dateFormat.format(
                                            new Date(plan.date)
                                        )}
                                    </time>

                                    <span className={color}>
                                        {label}
                                    </span>

                                </span>


                                {/* TITLE */}

                                <strong
                                    className="
                                        my-2
                                        block
                                        break-words
                                        text-lg
                                    "
                                >
                                    {plan.title}
                                </strong>


                                {/* AUDIENCE */}

                                <span
                                    className="
                                        flex
                                        items-center
                                        gap-2
                                        text-sm
                                    "
                                >

                                    <Users size={15} />

                                    {plan.audience === "all"
                                        ? "Barcha o‘quvchilar"
                                        : "Tanlangan o‘quvchilar"}

                                </span>

                            </span>


                            {/* EXPAND ICON */}

                            <ChevronDown
                                className={
                                    open
                                        ? "rotate-180"
                                        : ""
                                }
                            />

                        </button>


                        {/* PLAN DETAILS */}

                        <div
                            id={`plan-${id}`}
                            hidden={!open}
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
            {/* PAGINATION                               */}
            {/* ========================================= */}

            {page > 1 || data?.next ? (

                <nav
                    aria-label="Rejalar sahifalari"
                    className={
                        panel +
                        " flex items-center justify-between p-3"
                    }
                >

                    <button
                        className={button}
                        disabled={loading || page === 1}
                        onClick={() =>
                            setPage(page - 1)
                        }
                    >
                        Oldingi
                    </button>

                    <span>
                        {page}
                    </span>

                    <button
                        className={button}
                        disabled={loading || !data?.next}
                        onClick={() =>
                            setPage(page + 1)
                        }
                    >
                        Keyingi
                    </button>

                </nav>

            ) : null}

        </main>
    );
}